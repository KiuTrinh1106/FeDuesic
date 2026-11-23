import axiosClient from '../../services/axiosClient';
import seedDelegations from '../../mocks/delegations';
import { nationalityCode } from './delegationUtils';

const STORAGE_KEY = 'due-htqt:mock-delegations';
const USE_MOCKS = process.env.REACT_APP_USE_MOCKS !== 'false';
let memory = seedDelegations.map(normalizeDelegation);
let createSequence = 0;

function normalizeMember(member = {}) {
  const rest = { ...member };
  [
    'nationality', 'nationality_code', 'nationality_name', 'nationalityName',
    'date_of_birth', 'dob', 'passport_number', 'passport_encrypted',
    'passport_hash', 'passportHash', 'dob_encrypted', 'ordinal_number',
    'sortOrder', 'sort_order', 'is_representative', 'full_name',
  ].forEach((field) => delete rest[field]);
  return {
    ...rest,
    dateOfBirth: member.dateOfBirth || member.date_of_birth || member.dob || '',
    gender: member.gender || '',
    nationalityCode: nationalityCode(member.nationalityCode || member.nationality_code || member.nationality || member.nationalityName || member.nationality_name),
    passportNumber: member.passportNumber || member.passport_number || '',
    ordinalNumber: member.ordinalNumber ?? member.ordinal_number ?? member.sortOrder ?? member.sort_order,
    isRepresentative: Boolean(member.isRepresentative ?? member.is_representative),
  };
}

function normalizeDelegation(item = {}) {
  const rest = { ...item };
  [
    'inChargeUserId', 'in_charge_user_id', 'location', 'status', 'notes',
    'attachments', 'guestCount', 'guest_count', 'delegation_code',
    'delegation_name', 'delegation_type', 'external_reference', 'partnerId', 'partner_id',
    'partner_ids', 'delegationPartners', 'delegation_partners', 'start_date',
    'end_date', 'outgoing_document_id', 'delegationMembers', 'delegation_members',
  ].forEach((field) => delete rest[field]);
  const relatedPartners = item.partners || item.delegationPartners || item.delegation_partners || [];
  const listedPartnerIds = item.partnerIds || item.partner_ids;
  const partnerIds = (listedPartnerIds?.length ? listedPartnerIds : relatedPartners
    .map((row) => row.partnerId ?? row.partner_id ?? row.partner?.id ?? row.id)
    .filter((id) => id != null));
  if (!partnerIds.length && (item.partnerId ?? item.partner_id) != null) partnerIds.push(item.partnerId ?? item.partner_id);
  const externalReference = item.externalReference || item.external_reference || item.delegationCode || item.delegation_code || '';
  return {
    ...rest,
    delegationCode: externalReference,
    externalReference,
    delegationName: item.delegationName || item.delegation_name || '',
    delegationType: item.delegationType || item.delegation_type || 'INCOMING',
    partnerIds: partnerIds.map(Number),
    startDate: item.startDate || item.start_date || '',
    endDate: item.endDate || item.end_date || '',
    purpose: item.purpose || '',
    outgoingDocumentId: item.outgoingDocumentId ?? item.outgoing_document_id ?? '',
    members: (item.members || item.delegationMembers || item.delegation_members || []).map((member, index) => ({
      ...normalizeMember(member),
      id: member.id || `${item.id}-M${index + 1}`,
      ordinalNumber: member.ordinalNumber ?? member.ordinal_number ?? member.sortOrder ?? member.sort_order ?? index + 1,
    })),
  };
}

function read() {
  if (typeof window === 'undefined') return memory;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const rows = Array.isArray(parsed) && parsed.length ? parsed.map(normalizeDelegation) : memory;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
      memory = rows;
      return rows;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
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
    return read().filter((row) => !row.isDeleted && row.partnerIds.some((id) => String(id) === String(partnerId)));
  },
  get: async (id) => {
    if (!USE_MOCKS) return normalizeDelegation((await axiosClient.get(`/delegations/${id}`)).data);
    const item = read().find((row) => String(row.id) === String(id) && !row.isDeleted);
    if (!item) mockError('Không tìm thấy thông tin đoàn khách.', 404);
    return item;
  },
  create: async (payload) => {
    if (!USE_MOCKS) return normalizeDelegation((await axiosClient.post('/delegations', payload)).data);
    const rows = read();
    const now = new Date().toISOString();
    const item = normalizeDelegation({
      ...payload,
      id: `DEL-MOCK-${Date.now()}-${++createSequence}`,
      createdAt: now,
      updatedAt: now,
    });
    write([item, ...rows]);
    return item;
  },
  update: async (id, payload) => {
    if (!USE_MOCKS) return normalizeDelegation((await axiosClient.put(`/delegations/${id}`, payload)).data);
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
