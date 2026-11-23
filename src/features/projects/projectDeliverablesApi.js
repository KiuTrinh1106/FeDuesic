import axiosClient from '../../services/axiosClient';

const STORAGE_KEY = 'due-htqt:mock-project-deliverables';
const USE_MOCKS = process.env.REACT_APP_USE_MOCKS !== 'false';
const seed = [
  { id: 1, projectId: 1, deliverableType: 'Báo cáo', name: 'Báo cáo tiến độ năm thứ nhất', deadline: '2026-03-31', submissionDate: null, status: 'Chưa nộp', documentId: null },
  { id: 2, projectId: 1, deliverableType: 'Mốc bàn giao', name: 'Biên bản tổng kết trao đổi nghiên cứu', deadline: '2027-02-28', submissionDate: null, status: 'Chưa nộp', documentId: null },
  { id: 3, projectId: 2, deliverableType: 'Báo cáo', name: 'Báo cáo tổng kết chương trình', deadline: '2026-12-31', submissionDate: null, status: 'Chưa nộp', documentId: null },
];
let memory = seed;

export function normalizeProjectDeliverable(item = {}) {
  return {
    ...item,
    projectId: item.projectId ?? item.project_id,
    deliverableType: item.deliverableType ?? item.deliverable_type ?? '',
    name: item.name || '',
    deadline: item.deadline || '',
    submissionDate: item.submissionDate ?? item.submission_date ?? '',
    status: item.status || '',
    documentId: item.documentId ?? item.document_id ?? '',
  };
}

function normalizeRows(result) {
  if (Array.isArray(result)) return result.map(normalizeProjectDeliverable);
  if (Array.isArray(result?.items)) return { ...result, items: result.items.map(normalizeProjectDeliverable) };
  if (Array.isArray(result?.content)) return { ...result, content: result.content.map(normalizeProjectDeliverable) };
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

const projectDeliverablesApi = {
  list: async (projectId) => {
    if (!USE_MOCKS) return normalizeRows((await axiosClient.get(`/projects/${projectId}/deliverables`)).data);
    return read().filter((item) => String(item.projectId) === String(projectId));
  },
  create: async (projectId, payload) => {
    if (!USE_MOCKS) return normalizeProjectDeliverable((await axiosClient.post(`/projects/${projectId}/deliverables`, payload)).data);
    const items = read();
    const item = normalizeProjectDeliverable({ ...payload, projectId: Number(projectId), id: Math.max(0, ...items.map((row) => Number(row.id) || 0)) + 1 });
    write([item, ...items]);
    return item;
  },
  update: async (projectId, id, payload) => {
    if (!USE_MOCKS) return normalizeProjectDeliverable((await axiosClient.put(`/projects/${projectId}/deliverables/${id}`, payload)).data);
    const items = read();
    if (!items.some((item) => String(item.projectId) === String(projectId) && String(item.id) === String(id))) fail('Không tìm thấy mốc bàn giao.', 404);
    const updated = items.map((item) => String(item.projectId) === String(projectId) && String(item.id) === String(id) ? normalizeProjectDeliverable({ ...item, ...payload }) : item);
    write(updated);
    return updated.find((item) => String(item.projectId) === String(projectId) && String(item.id) === String(id));
  },
  remove: async (projectId, id) => {
    if (!USE_MOCKS) return (await axiosClient.delete(`/projects/${projectId}/deliverables/${id}`)).data;
    const items = read();
    if (!items.some((item) => String(item.projectId) === String(projectId) && String(item.id) === String(id))) fail('Không tìm thấy mốc bàn giao.', 404);
    write(items.filter((item) => !(String(item.projectId) === String(projectId) && String(item.id) === String(id))));
    return { success: true };
  },
  resetMocks: () => write(seed),
};

export default projectDeliverablesApi;
