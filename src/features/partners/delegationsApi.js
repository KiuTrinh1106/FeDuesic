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
    fullName: member.fullName || member.full_name || '',
    dateOfBirth: member.dateOfBirth || member.date_of_birth || member.dob || '',
    gender: member.gender || '',
    nationalityCode: nationalityCode(member.nationalityCode || member.nationality_code || member.nationality || member.nationalityName || member.nationality_name),
    passportNumber: member.passportNumber || member.passport_number || '',
    ordinalNumber: member.ordinalNumber ?? member.ordinal_number ?? member.sortOrder ?? member.sort_order,
    isRepresentative: Boolean(member.isRepresentative ?? member.is_representative),
  };
}

function isDeletedValue(value) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

function normalizeDelegation(item = {}) {
  const rest = { ...item };
  [
    'inChargeUserId', 'in_charge_user_id', 'location', 'status', 'notes',
    'attachments', 'guestCount', 'guest_count', 'delegation_code',
    'delegation_name', 'delegation_type', 'external_reference', 'partnerId', 'partner_id',
    'partner_ids', 'delegationPartners', 'delegation_partners', 'start_date',
    'end_date', 'outgoing_document_id', 'delegationMembers', 'delegation_members',
    'is_deleted', 'deleted_at',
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
    isDeleted: isDeletedValue(item.isDeleted ?? item.is_deleted),
    deletedAt: item.deletedAt ?? item.deleted_at ?? null,
    members: (item.members || item.delegationMembers || item.delegation_members || []).map((member, index) => ({
      ...normalizeMember(member),
      id: member.id || `${item.id}-M${index + 1}`,
      ordinalNumber: member.ordinalNumber ?? member.ordinal_number ?? member.sortOrder ?? member.sort_order ?? index + 1,
    })),
  };
}

function normalizeRows(result) {
  const visibleRows = (rows) => rows.map(normalizeDelegation).filter((row) => !row.isDeleted);
  if (Array.isArray(result)) return visibleRows(result);
  if (Array.isArray(result?.items)) return { ...result, items: visibleRows(result.items) };
  if (Array.isArray(result?.content)) return { ...result, content: visibleRows(result.content) };
  return result;
}

function read() {
  if (typeof window === 'undefined') return memory;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      let rows = Array.isArray(parsed) && parsed.length ? parsed.map(normalizeDelegation) : memory;
      if (USE_MOCKS) {
        rows = rows.map((row) => {
          const seed = seedDelegations.find((item) => String(item.id) === String(row.id));
          if (!seed) return row;
          const seedMembers = seed.members || [];
          return {
            ...row,
            members: (row.members || []).map((member, index) => {
              const seedMember = seedMembers[index];
              if (!seedMember) return member;
              return {
                ...seedMember,
                ...member,
                fullName: member.fullName || seedMember.fullName,
                dateOfBirth: member.dateOfBirth || seedMember.dateOfBirth,
                gender: member.gender || seedMember.gender,
                nationalityCode: member.nationalityCode || seedMember.nationalityCode,
                passportNumber: member.passportNumber || seedMember.passportNumber,
                position: member.position || seedMember.position,
                organization: member.organization || seedMember.organization,
              };
            }),
          };
        });
      }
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
      return normalizeRows(result);
    }
    return read().filter((row) => !row.isDeleted);
  },
  listForPartner: async (partnerId) => {
    if (!USE_MOCKS) {
      const result = (await axiosClient.get(`/partners/${partnerId}/delegations`)).data;
      return normalizeRows(result);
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
  // Backend DELETE must set is_deleted/deleted_at; list endpoints should exclude deleted rows.
  remove: async (id) => {
    if (!USE_MOCKS) return (await axiosClient.delete(`/delegations/${id}`)).data;
    const rows = read();
    if (!rows.some((row) => String(row.id) === String(id) && !row.isDeleted)) mockError('Không tìm thấy thông tin đoàn khách.', 404);
    const now = new Date().toISOString();
    write(rows.map((row) => String(row.id) === String(id) ? { ...row, isDeleted: true, deletedAt: now, updatedAt: now } : row));
    return { success: true };
  },
  resetMocks: () => write(seedDelegations),
};

export default delegationsApi;
