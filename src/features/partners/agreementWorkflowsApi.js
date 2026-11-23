import axiosClient from '../../services/axiosClient';

const STORAGE_KEY = 'due-htqt:mock-agreement-workflows';
const USE_MOCKS = process.env.REACT_APP_USE_MOCKS !== 'false';
const seed = [
  { id: 1, agreementId: 1, stageName: 'Soạn thảo dự thảo', status: 'Hoàn tất', note: 'Đã thống nhất nội dung với đơn vị đối tác.', updatedAt: '2023-10-12T08:00:00.000Z' },
  { id: 2, agreementId: 1, stageName: 'Rà soát pháp chế', status: 'Hoàn tất', note: '', updatedAt: '2023-11-02T08:00:00.000Z' },
  { id: 3, agreementId: 2, stageName: 'Trình ký', status: 'Đang xử lý', note: 'Chờ đại diện hai bên ký bản chính.', updatedAt: '2025-03-20T08:00:00.000Z' },
];
let memory = seed;

export function normalizeAgreementWorkflow(item = {}) {
  return {
    ...item,
    agreementId: item.agreementId ?? item.agreement_id,
    stageName: item.stageName ?? item.stage_name ?? '',
    status: item.status || '',
    note: item.note || '',
    updatedBy: item.updatedBy ?? item.updated_by,
    updatedAt: item.updatedAt ?? item.updated_at ?? '',
  };
}

function normalizeRows(result) {
  if (Array.isArray(result)) return result.map(normalizeAgreementWorkflow);
  if (Array.isArray(result?.items)) return { ...result, items: result.items.map(normalizeAgreementWorkflow) };
  if (Array.isArray(result?.content)) return { ...result, content: result.content.map(normalizeAgreementWorkflow) };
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

const agreementWorkflowsApi = {
  list: async (agreementId) => {
    if (!USE_MOCKS) return normalizeRows((await axiosClient.get(`/agreements/${agreementId}/workflows`)).data);
    return read().filter((item) => String(item.agreementId) === String(agreementId));
  },
  create: async (agreementId, payload) => {
    if (!USE_MOCKS) return normalizeAgreementWorkflow((await axiosClient.post(`/agreements/${agreementId}/workflows`, payload)).data);
    const items = read();
    const item = normalizeAgreementWorkflow({ ...payload, agreementId: Number(agreementId), id: Math.max(0, ...items.map((row) => Number(row.id) || 0)) + 1, updatedAt: new Date().toISOString() });
    write([item, ...items]);
    return item;
  },
  update: async (agreementId, id, payload) => {
    if (!USE_MOCKS) return normalizeAgreementWorkflow((await axiosClient.put(`/agreements/${agreementId}/workflows/${id}`, payload)).data);
    const items = read();
    if (!items.some((item) => String(item.agreementId) === String(agreementId) && String(item.id) === String(id))) fail('Không tìm thấy bước xử lý.', 404);
    const updated = items.map((item) => String(item.agreementId) === String(agreementId) && String(item.id) === String(id) ? normalizeAgreementWorkflow({ ...item, ...payload, updatedAt: new Date().toISOString() }) : item);
    write(updated);
    return updated.find((item) => String(item.agreementId) === String(agreementId) && String(item.id) === String(id));
  },
  remove: async (agreementId, id) => {
    if (!USE_MOCKS) return (await axiosClient.delete(`/agreements/${agreementId}/workflows/${id}`)).data;
    const items = read();
    if (!items.some((item) => String(item.agreementId) === String(agreementId) && String(item.id) === String(id))) fail('Không tìm thấy bước xử lý.', 404);
    write(items.filter((item) => !(String(item.agreementId) === String(agreementId) && String(item.id) === String(id))));
    return { success: true };
  },
  resetMocks: () => write(seed),
};

export default agreementWorkflowsApi;
