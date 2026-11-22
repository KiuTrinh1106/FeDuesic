import axiosClient from '../../services/axiosClient';
import seedPartners from '../../mocks/partners';

const STORAGE_KEY = 'due-htqt:mock-partners';
const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';
let memoryItems = seedPartners;

function readMockItems() {
  if (typeof window === 'undefined') return memoryItems;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedPartners));
  } catch (_) { /* Dùng bộ nhớ phiên hiện tại nếu trình duyệt chặn localStorage. */ }
  return memoryItems;
}

function writeMockItems(items) {
  memoryItems = items;
  try { if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (_) { /* Không ảnh hưởng thao tác xem trước. */ }
}

function mockError(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { message } };
  return error;
}

function mockCreate(payload) {
  const items = readMockItems();
  const name = payload.partnerName || payload.name;
  if (items.some((item) => item.partnerName.toLocaleLowerCase('vi') === name.trim().toLocaleLowerCase('vi'))) {
    throw mockError('Tên đối tác đã tồn tại.', 409);
  }
  const item = { ...payload, id: Math.max(0, ...items.map((row) => Number(row.id) || 0)) + 1, partnerName: name.trim() };
  writeMockItems([item, ...items]);
  return item;
}

function mockUpdate(id, payload) {
  const items = readMockItems();
  const name = payload.partnerName || payload.name;
  if (items.some((item) => String(item.id) !== String(id) && item.partnerName.toLocaleLowerCase('vi') === name.trim().toLocaleLowerCase('vi'))) {
    throw mockError('Tên đối tác đã tồn tại.', 409);
  }
  const updated = items.map((item) => String(item.id) === String(id) ? { ...item, ...payload, partnerName: name.trim() } : item);
  if (!updated.some((item) => String(item.id) === String(id))) throw mockError('Không tìm thấy hồ sơ đối tác.', 404);
  writeMockItems(updated);
  return updated.find((item) => String(item.id) === String(id));
}

const partnersApi = {
  // BE API: GET /partners; bỏ mock adapter khi backend sẵn sàng.
  list: async (params) => useMocks ? readMockItems() : (await axiosClient.get('/partners', { params })).data,
  // BE API: GET /partners/{id}.
  get: async (id) => {
    if (!useMocks) return (await axiosClient.get(`/partners/${id}`)).data;
    const item = readMockItems().find((row) => String(row.id) === String(id));
    if (!item) throw mockError('Không tìm thấy hồ sơ đối tác.', 404);
    return item;
  },
  // BE API: POST /partners; nên trả 409 và message cho trường hợp partner_name bị trùng.
  create: async (payload) => useMocks ? mockCreate(payload) : (await axiosClient.post('/partners', payload)).data,
  // BE API: PUT /partners/{id}; giữ payload tương thích cột partners trong ERD.
  update: async (id, payload) => useMocks ? mockUpdate(id, payload) : (await axiosClient.put(`/partners/${id}`, payload)).data,
  // BE API: DELETE /partners/{id}; backend cần trả message rõ nếu bị FK RESTRICT.
  remove: async (id) => {
    if (!useMocks) return (await axiosClient.delete(`/partners/${id}`)).data;
    const items = readMockItems();
    const item = items.find((row) => String(row.id) === String(id));
    if (!item) throw mockError('Không tìm thấy hồ sơ đối tác.', 404);
    if (item.relatedRecordCount) throw mockError(`Không thể xóa vì hồ sơ đang có ${item.relatedRecordCount} dữ liệu liên quan. Hãy lưu trữ hoặc chuyển trạng thái đối tác.`);
    writeMockItems(items.filter((row) => String(row.id) !== String(id)));
    return { success: true };
  },
  // Chỉ dùng ở chế độ mock để khôi phục dữ liệu demo ban đầu.
  resetMocks: () => writeMockItems(seedPartners),
};

export default partnersApi;
