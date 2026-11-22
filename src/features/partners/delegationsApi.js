import axiosClient from '../../services/axiosClient';

const STORAGE_KEY = 'due-htqt:mock-delegations';
const USE_MOCKS = process.env.REACT_APP_USE_MOCKS !== 'false';
let memory = [];

function read() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value) return JSON.parse(value);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch (_) { /* Tiếp tục bằng bộ nhớ phiên nếu trình duyệt không cho dùng localStorage. */ }
  return memory;
}

function write(items) {
  memory = items;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (_) { /* Không ảnh hưởng phiên trình diễn. */ }
}

function mockError(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { message } };
  throw error;
}

const delegationsApi = {
  listForPartner: async (partnerId) => {
    if (!USE_MOCKS) return (await axiosClient.get(`/partners/${partnerId}/delegations`)).data;
    return read().filter((row) => !row.isDeleted && (row.partnerIds || [row.partnerId]).some((id) => String(id) === String(partnerId)));
  },
  createForPartner: async (partnerId, payload) => {
    if (!USE_MOCKS) return (await axiosClient.post(`/partners/${partnerId}/delegations`, payload)).data;
    const rows = read();
    const item = { ...payload, id: Math.max(0, ...rows.map((row) => Number(row.id) || 0)) + 1, partnerId: Number(partnerId), partnerIds: [Number(partnerId)], guestCount: payload.members?.length || 0, createdAt: new Date().toISOString() };
    write([item, ...rows]);
    return item;
  },
  update: async (id, payload) => {
    if (!USE_MOCKS) return (await axiosClient.put(`/delegations/${id}`, payload)).data;
    const rows = read();
    if (!rows.some((row) => String(row.id) === String(id) && !row.isDeleted)) mockError('Không tìm thấy thông tin đoàn khách.', 404);
    const updated = rows.map((row) => String(row.id) === String(id) ? { ...row, ...payload, guestCount: payload.members?.length || 0, updatedAt: new Date().toISOString() } : row);
    write(updated);
    return updated.find((row) => String(row.id) === String(id));
  },
  remove: async (id) => {
    if (!USE_MOCKS) return (await axiosClient.delete(`/delegations/${id}`)).data;
    const rows = read();
    if (!rows.some((row) => String(row.id) === String(id) && !row.isDeleted)) mockError('Không tìm thấy thông tin đoàn khách.', 404);
    write(rows.filter((row) => String(row.id) !== String(id)));
    return { success: true };
  },
};

export default delegationsApi;
