import axiosClient from '../../services/axiosClient';
import seedDocuments from '../../mocks/documents';

const STORAGE_KEY = 'due-htqt:mock-documents';
const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';
let memoryItems = seedDocuments;

function readItems() {
  if (typeof window === 'undefined') return memoryItems;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedDocuments));
  } catch (_) { /* Dùng bộ nhớ phiên hiện tại nếu trình duyệt chặn localStorage. */ }
  return memoryItems;
}
function writeItems(items) {
  memoryItems = items;
  try { if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (_) { /* Không ảnh hưởng thao tác xem trước. */ }
}
function mockError(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { message } };
  return error;
}
function prepareMockPayload(payload) {
  const { uploadedFile, ...fields } = payload;
  if (!uploadedFile) return fields;
  return { ...fields, fileName: uploadedFile.name, fileSize: uploadedFile.size, fileUrl: `mock-upload://${encodeURIComponent(uploadedFile.name)}` };
}
function assertUniqueReference(items, payload, id) {
  const reference = (payload.referenceNumber || '').trim().toLocaleLowerCase('vi');
  if (reference && items.some((item) => String(item.id) !== String(id ?? '') && (item.referenceNumber || '').trim().toLocaleLowerCase('vi') === reference)) {
    throw mockError('Số hiệu tài liệu đã tồn tại.', 409);
  }
}
function toFormData(payload) {
  const { uploadedFile, ...fields } = payload;
  const body = new FormData();
  Object.entries(fields).forEach(([key, value]) => body.append(key, value == null ? '' : value));
  if (uploadedFile) body.append('file', uploadedFile);
  return body;
}

const documentsApi = {
  // BE API: GET /documents; gửi status=ACTIVE|ARCHIVED để lọc phía máy chủ khi cần.
  list: async (params = {}) => {
    if (!useMocks) return (await axiosClient.get('/documents', { params })).data;
    const items = readItems();
    return params.status ? items.filter((item) => item.status === params.status) : items;
  },
  // BE API: GET /documents/{id}.
  get: async (id) => {
    if (!useMocks) return (await axiosClient.get(`/documents/${id}`)).data;
    const item = readItems().find((row) => String(row.id) === String(id));
    if (!item) throw mockError('Không tìm thấy tài liệu.', 404);
    return item;
  },
  // BE API: GET /system/modules/DOCUMENT_MGMT/config; expected max_file_size_mb, allowed_file_types.
  getConfig: async () => {
    if (!useMocks) {
      const result = (await axiosClient.get('/system/modules/DOCUMENT_MGMT/config')).data;
      const config = result?.configJson ?? result?.config_json ?? result?.config ?? result;
      return typeof config === 'string' ? JSON.parse(config) : config;
    }
    return { maxFileSizeMb: 20, allowedFileTypes: null };
  },
  // BE API: POST /documents (multipart/form-data khi gửi file); trả 409 nếu reference_number trùng.
  create: async (payload) => {
    if (!useMocks) return (await axiosClient.post('/documents', toFormData(payload))).data;
    const items = readItems();
    assertUniqueReference(items, payload);
    const item = { ...prepareMockPayload(payload), id: Math.max(0, ...items.map((row) => Number(row.id) || 0)) + 1, status: payload.status || 'ACTIVE' };
    writeItems([item, ...items]);
    return item;
  },
  // BE API: PUT /documents/{id}; thay tệp phải tạo bản final mới theo chính sách lưu trữ của backend.
  update: async (id, payload) => {
    if (!useMocks) return (await axiosClient.put(`/documents/${id}`, toFormData(payload))).data;
    const items = readItems();
    assertUniqueReference(items, payload, id);
    if (!items.some((item) => String(item.id) === String(id))) throw mockError('Không tìm thấy tài liệu.', 404);
    const updated = items.map((item) => String(item.id) === String(id) ? { ...item, ...prepareMockPayload(payload) } : item);
    writeItems(updated);
    return updated.find((item) => String(item.id) === String(id));
  },
  // BE API: PATCH /documents/{id}/archive (or PUT status=ARCHIVED); keep document links intact.
  setStatus: async (id, status) => {
    if (!useMocks) return (await axiosClient.patch(`/documents/${id}/status`, { status })).data;
    const items = readItems();
    if (!items.some((item) => String(item.id) === String(id))) throw mockError('Không tìm thấy tài liệu.', 404);
    const updated = items.map((item) => String(item.id) === String(id) ? { ...item, status } : item);
    writeItems(updated);
    return updated.find((item) => String(item.id) === String(id));
  },
  // Chỉ dùng ở chế độ xem trước để khôi phục bộ dữ liệu ban đầu.
  resetMocks: () => writeItems(seedDocuments),
};

export default documentsApi;
