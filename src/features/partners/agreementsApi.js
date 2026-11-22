import axiosClient from '../../services/axiosClient';
import seedAgreements from '../../mocks/agreements';
import seedPartners from '../../mocks/partners';

const STORAGE_KEY = 'due-htqt:mock-agreements';
const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';
let memoryItems = seedAgreements;

function readItems() {
  if (typeof window === 'undefined') return memoryItems;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedAgreements));
  } catch (_) { /* Dùng bộ nhớ phiên hiện tại nếu localStorage không khả dụng. */ }
  return memoryItems;
}

function writeItems(items) {
  memoryItems = items;
  try { if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (_) { /* Không ảnh hưởng bản trình diễn. */ }
}

function mockError(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { message } };
  return error;
}

function assertUniqueReference(items, payload, id) {
  const reference = (payload.referenceNumber || payload.reference_number || '').trim().toLocaleLowerCase('vi');
  if (items.some((item) => !item.isDeleted && String(item.id) !== String(id ?? '') && (item.referenceNumber || item.reference_number || '').trim().toLocaleLowerCase('vi') === reference)) {
    throw mockError('Số hiệu thỏa thuận đã được sử dụng.', 409);
  }
}

function withPartnerNames(payload) {
  const partnerIds = payload.partnerIds || payload.partner_ids || ((payload.partnerId ?? payload.partner_id) ? [payload.partnerId ?? payload.partner_id] : []);
  const partners = partnerIds.map((partnerId) => seedPartners.find((item) => String(item.id) === String(partnerId))).filter(Boolean);
  const partnerNames = payload.partnerNames || partners.map((partner) => partner.partnerName || partner.name || '');
  return { ...payload, partnerIds: partnerIds.map(Number), partnerId: Number(partnerIds[0] || 0) || '', partnerNames, partnerName: payload.partnerName || partnerNames.join(', ') };
}
const apiPayload = ({ partnerNames, partnerName, ...payload }) => payload;

const agreementsApi = {
  // GET /agreements?partnerId=...; response may be an array or {items, total}.
  list: async (params = {}) => {
    if (!useMocks) return (await axiosClient.get('/agreements', { params })).data;
    return readItems().filter((item) => !item.isDeleted && (!params.partnerId || (item.partnerIds || [item.partnerId]).some((partnerId) => String(partnerId) === String(params.partnerId))));
  },
  get: async (id) => {
    if (!useMocks) return (await axiosClient.get(`/agreements/${id}`)).data;
    const item = readItems().find((row) => String(row.id) === String(id) && !row.isDeleted);
    if (!item) throw mockError('Không tìm thấy thỏa thuận.', 404);
    return item;
  },
  create: async (payload) => {
    if (!useMocks) return (await axiosClient.post('/agreements', apiPayload(payload))).data;
    const items = readItems();
    assertUniqueReference(items, payload);
    const item = withPartnerNames(payload);
    const saved = { ...item, id: Math.max(0, ...items.map((row) => Number(row.id) || 0)) + 1, status: item.status || 'ACTIVE', isDeleted: false, createdAt: new Date().toISOString() };
    writeItems([saved, ...items]);
    return saved;
  },
  update: async (id, payload) => {
    if (!useMocks) return (await axiosClient.put(`/agreements/${id}`, apiPayload(payload))).data;
    const items = readItems();
    assertUniqueReference(items, payload, id);
    if (!items.some((row) => String(row.id) === String(id) && !row.isDeleted)) throw mockError('Không tìm thấy thỏa thuận.', 404);
    const changed = withPartnerNames(payload);
    const updated = items.map((row) => String(row.id) === String(id) ? { ...row, ...changed, id: row.id } : row);
    writeItems(updated);
    return updated.find((row) => String(row.id) === String(id));
  },
  // Backend DELETE should implement the soft-delete behavior defined by QT-09.
  remove: async (id) => {
    if (!useMocks) return (await axiosClient.delete(`/agreements/${id}`)).data;
    const items = readItems();
    if (!items.some((row) => String(row.id) === String(id) && !row.isDeleted)) throw mockError('Không tìm thấy thỏa thuận.', 404);
    const updated = items.map((row) => String(row.id) === String(id) ? { ...row, isDeleted: true, deletedAt: new Date().toISOString() } : row);
    writeItems(updated);
    return { success: true };
  },
  resetMocks: () => writeItems(seedAgreements),
};

export default agreementsApi;
