import axiosClient from '../../services/axiosClient';
import seedDelegations from '../../mocks/delegations';
import countryName from '../../utils/countryName';

const STORAGE_KEY = 'due-htqt:mock-delegations';
const USE_MOCKS = process.env.REACT_APP_USE_MOCKS !== 'false';
let memory = seedDelegations;
let createSequence = 0;

function normalizeMember(member = {}) {
  const { nationalityCode, nationality_code, nationalityName, nationality_name, ...rest } = member;
  const rawNationality = member.nationality || nationalityCode || nationality_code || nationalityName || nationality_name;
  return { ...rest, nationality: rawNationality ? countryName(rawNationality) : '' };
}

function normalizeDelegation(item = {}) {
  return {
    ...item,
    delegationCode: item.delegationCode || item.delegation_code || item.externalReference || item.external_reference || '',
    partnerId: item.partnerId ?? item.partner_id,
    inChargeUserId: item.inChargeUserId ?? item.in_charge_user_id,
    members: (item.members || []).map((member, index) => ({
      ...normalizeMember(member),
      id: member.id || `${item.id}-M${index + 1}`,
      sortOrder: member.sortOrder ?? member.sort_order ?? index + 1,
    })),
    attachments: Array.isArray(item.attachments) ? item.attachments : [],
  };
}

function read() {
  if (typeof window === 'undefined') return memory;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const rows = Array.isArray(parsed) && parsed.length ? parsed.map(normalizeDelegation) : seedDelegations;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
      memory = rows;
      return rows;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedDelegations));
    memory = seedDelegations;
  } catch (_) { /* Dùng bộ nhớ phiên hiện tại nếu trình duyệt chặn localStorage. */ }
  return memory;
}

function write(items) {
  memory = items.map(normalizeDelegation);
  try { if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory)); } catch (_) { /* Không ảnh hưởng phiên trình diễn. */ }
}

function mockError(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { message } };
  throw error;
}

const delegationsApi = {
  list: async () => {
    if (!USE_MOCKS) {
      const result = (await axiosClient.get('/delegations')).data;
      return Array.isArray(result) ? result.map(normalizeDelegation) : { ...result, items: (result?.items || result?.content || []).map(normalizeDelegation) };
    }
    return read().filter((row) => !row.isDeleted);
  },
  listForPartner: async (partnerId) => {
    if (!USE_MOCKS) {
      const result = (await axiosClient.get(`/partners/${partnerId}/delegations`)).data;
      return Array.isArray(result) ? result.map(normalizeDelegation) : { ...result, items: (result?.items || result?.content || []).map(normalizeDelegation) };
    }
    return read().filter((row) => !row.isDeleted && (row.partnerIds || [row.partnerId]).some((id) => String(id) === String(partnerId)));
  },
  get: async (id) => {
    if (!USE_MOCKS) return normalizeDelegation((await axiosClient.get(`/delegations/${id}`)).data);
    const item = read().find((row) => String(row.id) === String(id) && !row.isDeleted);
    if (!item) mockError('Không tìm thấy thông tin đoàn khách.', 404);
    return item;
  },
  createForPartner: async (partnerId, payload) => {
    if (!USE_MOCKS) return normalizeDelegation((await axiosClient.post(`/partners/${partnerId}/delegations`, normalizeDelegation(payload))).data);
    const rows = read();
    const now = new Date().toISOString();
    const item = normalizeDelegation({
      ...payload,
      id: `DEL-MOCK-${Date.now()}-${++createSequence}`,
      partnerId,
      createdAt: now,
      updatedAt: now,
    });
    write([item, ...rows]);
    return item;
  },
  update: async (id, payload) => {
    if (!USE_MOCKS) return normalizeDelegation((await axiosClient.put(`/delegations/${id}`, normalizeDelegation(payload))).data);
    const rows = read();
    if (!rows.some((row) => String(row.id) === String(id) && !row.isDeleted)) mockError('Không tìm thấy thông tin đoàn khách.', 404);
    const updated = rows.map((row) => String(row.id) === String(id) ? normalizeDelegation({ ...row, ...payload, updatedAt: new Date().toISOString() }) : row);
    write(updated);
    return updated.find((row) => String(row.id) === String(id));
  },
  remove: async (id) => {
    if (!USE_MOCKS) return (await axiosClient.delete(`/delegations/${id}`)).data;
    const rows = read();
    if (!rows.some((row) => String(row.id) === String(id) && !row.isDeleted)) mockError('Không tìm thấy thông tin đoàn khách.', 404);
    write(rows.map((row) => String(row.id) === String(id) ? { ...row, isDeleted: true, updatedAt: new Date().toISOString() } : row));
    return { success: true };
  },
  resetMocks: () => write(seedDelegations),
};

export default delegationsApi;
