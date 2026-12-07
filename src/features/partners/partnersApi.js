import axiosClient from '../../services/axiosClient';
import seedPartners from '../../mocks/partners';
import countryName from '../../utils/countryName';

// Đổi phiên bản khóa để bỏ bộ mock cũ đã được lưu trong localStorage của trình duyệt.
const STORAGE_KEY = 'due-htqt:mock-partners:v2';
const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';
let memoryItems = seedPartners;

function normalizePartner(item = {}) {
  const { countryCode, country_code, countryName: countryNameField, country_name, ...rest } = item;
  const rawCountry = item.country || countryNameField || country_name || countryCode || country_code;
  return { ...rest, country: rawCountry ? countryName(rawCountry) : '' };
}

function readMockItems() {
  if (typeof window === 'undefined') return memoryItems;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const items = JSON.parse(saved).map(normalizePartner);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      memoryItems = items;
      return items;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedPartners));
  } catch (_) { /* Dùng bộ nhớ phiên hiện tại nếu trình duyệt chặn localStorage. */ }
  return memoryItems;
}

function writeMockItems(items) {
  memoryItems = items.map(normalizePartner);
  try { if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryItems)); } catch (_) { /* Không ảnh hưởng thao tác xem trước. */ }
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
  const item = normalizePartner({ ...payload, id: Math.max(0, ...items.map((row) => Number(row.id) || 0)) + 1, partnerName: name.trim() });
  writeMockItems([item, ...items]);
  return item;
}

function mockUpdate(id, payload) {
  const items = readMockItems();
  const name = payload.partnerName || payload.name;
  if (items.some((item) => String(item.id) !== String(id) && item.partnerName.toLocaleLowerCase('vi') === name.trim().toLocaleLowerCase('vi'))) {
    throw mockError('Tên đối tác đã tồn tại.', 409);
  }
  const updated = items.map((item) => String(item.id) === String(id) ? normalizePartner({ ...item, ...payload, partnerName: name.trim() }) : item);
  if (!updated.some((item) => String(item.id) === String(id))) throw mockError('Không tìm thấy hồ sơ đối tác.', 404);
  writeMockItems(updated);
  return updated.find((item) => String(item.id) === String(id));
}

const partnersApi = {
  // BE API: GET /partners; bỏ mock adapter khi backend sẵn sàng.
  list: async (params) => { if (useMocks) return readMockItems(); const result = (await axiosClient.get('/partners', { params })).data; return Array.isArray(result) ? result.map(normalizePartner) : { ...result, items: (result?.items || result?.content || []).map(normalizePartner) }; },
  // BE API: GET /partners/{id}.
  get: async (id) => {
    if (!useMocks) return normalizePartner((await axiosClient.get(`/partners/${id}`)).data);
    const item = readMockItems().find((row) => String(row.id) === String(id));
    if (!item) throw mockError('Không tìm thấy hồ sơ đối tác.', 404);
    return item;
  },
  // BE API cần nhận/trả tên quốc gia ở trường country; không dùng mã ISO trong luồng FE.
  create: async (payload) => useMocks ? mockCreate(payload) : normalizePartner((await axiosClient.post('/partners', normalizePartner(payload))).data),
  // BE API: PUT /partners/{id}; giữ payload tương thích cột partners trong ERD.
  update: async (id, payload) => useMocks ? mockUpdate(id, payload) : normalizePartner((await axiosClient.put(`/partners/${id}`, normalizePartner(payload))).data),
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
