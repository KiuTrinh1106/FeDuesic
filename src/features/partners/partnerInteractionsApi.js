import axiosClient from '../../services/axiosClient';

const STORAGE_KEY = 'due-htqt:mock-partner-interactions';
const USE_MOCKS = process.env.REACT_APP_USE_MOCKS !== 'false';
const seed = [
  { id: 1, partnerId: 1, meetingDate: '2025-09-10', location: 'Đà Nẵng', chairperson: 'Nguyễn Minh Anh', attendees: 'Yuki Tanaka; Nguyễn Minh Anh', summaryContent: 'Thống nhất kế hoạch trao đổi nghiên cứu trong năm học.', documentId: 4, createdAt: '2025-09-10T08:00:00.000Z' },
  { id: 2, partnerId: 3, meetingDate: '2025-06-18', location: 'Trực tuyến', chairperson: 'Trần Quốc Bảo', attendees: 'Kim Min-seo; Trần Quốc Bảo', summaryContent: 'Trao đổi đề xuất tổ chức hội thảo công nghệ chung.', documentId: null, createdAt: '2025-06-18T08:00:00.000Z' },
];
let memory = seed;

export function normalizePartnerInteraction(item = {}) {
  return {
    ...item,
    partnerId: item.partnerId ?? item.partner_id,
    meetingDate: item.meetingDate || item.meeting_date || '',
    location: item.location || '',
    chairperson: item.chairperson || '',
    attendees: item.attendees || '',
    summaryContent: item.summaryContent || item.summary_content || '',
    documentId: item.documentId ?? item.document_id ?? '',
    createdBy: item.createdBy ?? item.created_by,
    createdAt: item.createdAt || item.created_at || '',
    isDeleted: item.isDeleted ?? item.is_deleted ?? false,
    deletedAt: item.deletedAt ?? item.deleted_at ?? '',
  };
}

function activeRows(result) {
  if (Array.isArray(result)) return result.map(normalizePartnerInteraction).filter((item) => !item.isDeleted);
  if (Array.isArray(result?.items)) return { ...result, items: result.items.map(normalizePartnerInteraction).filter((item) => !item.isDeleted) };
  if (Array.isArray(result?.content)) return { ...result, content: result.content.map(normalizePartnerInteraction).filter((item) => !item.isDeleted) };
  return result;
}

function read() {
  if (typeof window === 'undefined') return memory;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      memory = JSON.parse(saved);
      return memory;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch (_) { /* Dùng dữ liệu bộ nhớ khi localStorage không khả dụng. */ }
  return memory;
}

function write(items) {
  memory = items;
  try { if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (_) { /* Dữ liệu vẫn dùng được trong phiên hiện tại. */ }
}

function fail(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { message } };
  throw error;
}

const partnerInteractionsApi = {
  list: async (partnerId) => {
    if (!USE_MOCKS) return activeRows((await axiosClient.get(`/partners/${partnerId}/interactions`)).data);
    return read().filter((item) => String(item.partnerId) === String(partnerId) && !item.isDeleted);
  },
  create: async (partnerId, payload) => {
    if (!USE_MOCKS) return normalizePartnerInteraction((await axiosClient.post(`/partners/${partnerId}/interactions`, payload)).data);
    const items = read();
    const item = normalizePartnerInteraction({ ...payload, partnerId: Number(partnerId), id: Math.max(0, ...items.map((row) => Number(row.id) || 0)) + 1, createdAt: new Date().toISOString(), isDeleted: false });
    write([item, ...items]);
    return item;
  },
  update: async (partnerId, id, payload) => {
    if (!USE_MOCKS) return normalizePartnerInteraction((await axiosClient.put(`/partners/${partnerId}/interactions/${id}`, payload)).data);
    const items = read();
    if (!items.some((item) => String(item.partnerId) === String(partnerId) && String(item.id) === String(id) && !item.isDeleted)) fail('Không tìm thấy buổi làm việc.', 404);
    const updated = items.map((item) => String(item.partnerId) === String(partnerId) && String(item.id) === String(id) ? normalizePartnerInteraction({ ...item, ...payload }) : item);
    write(updated);
    return updated.find((item) => String(item.id) === String(id));
  },
  remove: async (partnerId, id) => {
    if (!USE_MOCKS) return (await axiosClient.delete(`/partners/${partnerId}/interactions/${id}`)).data;
    const items = read();
    if (!items.some((item) => String(item.partnerId) === String(partnerId) && String(item.id) === String(id) && !item.isDeleted)) fail('Không tìm thấy buổi làm việc.', 404);
    write(items.map((item) => String(item.id) === String(id) ? { ...item, isDeleted: true, deletedAt: new Date().toISOString() } : item));
    return { success: true };
  },
  resetMocks: () => write(seed),
};

export default partnerInteractionsApi;
