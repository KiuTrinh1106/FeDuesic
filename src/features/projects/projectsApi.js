import axiosClient from '../../services/axiosClient';

const STORAGE_KEY = 'due-htqt:mock-projects';
const USE_MOCKS = process.env.REACT_APP_USE_MOCKS !== 'false';
const seed = [
  { id: 1, projectCode: 'HTQT-2025-001', projectName: 'Chương trình trao đổi nghiên cứu Việt Nam – Nhật Bản', sponsor: 'Japan Foundation', managingUnit: 'Phòng Hợp tác quốc tế', projectLeaderUserId: 2, totalBudget: 1850000000, counterpartFund: 250000000, currency: 'VND', startDate: '2025-03-01', endDate: '2027-02-28', status: 'IN_PROGRESS', partnerIds: [1, 4], partnerRoles: { 1: 'Đối tác tài trợ', 4: 'Đơn vị phối hợp' }, createdAt: '2025-02-12' },
  { id: 2, projectCode: 'HTQT-2025-002', projectName: 'Nâng cao năng lực quản trị đại học ASEAN', sponsor: 'ASEAN University Network', managingUnit: 'Khoa Quản trị kinh doanh', projectLeaderUserId: 3, totalBudget: 920000000, counterpartFund: 0, currency: 'VND', startDate: '2025-06-15', endDate: '2026-12-31', status: 'APPROVED', partnerIds: [3, 8], partnerRoles: { 3: 'Chủ trì', 8: 'Đối tác triển khai' }, createdAt: '2025-05-20' },
  { id: 3, projectCode: 'HTQT-2024-008', projectName: 'Học bổng trao đổi sinh viên quốc tế', sponsor: 'Erasmus+', managingUnit: 'Phòng Công tác sinh viên', projectLeaderUserId: 4, totalBudget: 640000000, counterpartFund: 40000000, currency: 'VND', startDate: '2024-09-01', endDate: '2025-08-31', status: 'COMPLETED', partnerIds: [2, 6], partnerRoles: { 2: 'Đối tác học thuật', 6: 'Đối tác tiếp nhận' }, createdAt: '2024-07-14' },
];
let memory = seed;
function normalizeProject(project) {
  if (!project) return project;
  return {
    ...project,
    projectCode: project.projectCode ?? project.project_code,
    projectName: project.projectName ?? project.project_name,
    managingUnit: project.managingUnit ?? project.managing_unit,
    projectLeaderUserId: project.projectLeaderUserId ?? project.project_leader_user_id ?? project.projectLeader?.id ?? project.project_leader?.id,
    currency: project.currency || 'VND',
    totalBudget: project.totalBudget === undefined ? project.total_budget : project.totalBudget,
    counterpartFund: project.counterpartFund === undefined ? project.counterpart_fund : project.counterpartFund,
    startDate: project.startDate ?? project.start_date,
    endDate: project.endDate ?? project.end_date,
    isDeleted: project.isDeleted ?? project.is_deleted,
    deletedAt: project.deletedAt ?? project.deleted_at,
    createdAt: project.createdAt ?? project.created_at,
    updatedAt: project.updatedAt ?? project.updated_at,
    partnerIds: project.partnerIds ?? project.partner_ids,
    partnerRoles: project.partnerRoles ?? project.partner_roles,
  };
}
function normalizeProjects(result) {
  if (Array.isArray(result)) return result.map(normalizeProject);
  if (Array.isArray(result?.items)) return { ...result, items: result.items.map(normalizeProject) };
  if (Array.isArray(result?.content)) return { ...result, content: result.content.map(normalizeProject) };
  return result;
}
function read() { try { const value = localStorage.getItem(STORAGE_KEY); if (value) return JSON.parse(value); localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)); } catch (_) { /* localStorage có thể bị tắt */ } return memory; }
function write(items) { memory = items; try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (_) { /* Dữ liệu vẫn dùng được trong phiên hiện tại */ } }
function fail(message, status = 400) { const error = new Error(message); error.response = { status, data: { message } }; throw error; }
function mockList(params = {}) { let items = read().filter((item) => !item.isDeleted); if (params.status) items = items.filter((item) => item.status === params.status); return items; }
function mockCreate(payload) { const items = read(); if (items.some((item) => item.projectCode.toLowerCase() === payload.projectCode.trim().toLowerCase() && !item.isDeleted)) fail('Mã dự án đã tồn tại.', 409); const item = { ...payload, id: Math.max(0, ...items.map((row) => Number(row.id) || 0)) + 1, createdAt: new Date().toISOString().slice(0, 10) }; write([item, ...items]); return item; }
function mockUpdate(id, payload) { const items = read(); if (items.some((item) => String(item.id) !== String(id) && item.projectCode.toLowerCase() === payload.projectCode.trim().toLowerCase() && !item.isDeleted)) fail('Mã dự án đã tồn tại.', 409); if (!items.some((item) => String(item.id) === String(id) && !item.isDeleted)) fail('Không tìm thấy dự án.', 404); const updated = items.map((item) => String(item.id) === String(id) ? { ...item, ...payload } : item); write(updated); return updated.find((item) => String(item.id) === String(id)); }
const projectsApi = {
  list: async (params) => normalizeProjects(USE_MOCKS ? mockList(params) : (await axiosClient.get('/projects', { params })).data),
  get: async (id) => { if (!USE_MOCKS) return normalizeProject((await axiosClient.get(`/projects/${id}`)).data); const item = read().find((row) => String(row.id) === String(id) && !row.isDeleted); if (!item) fail('Không tìm thấy dự án.', 404); return normalizeProject(item); },
  create: async (payload) => normalizeProject(USE_MOCKS ? mockCreate(payload) : (await axiosClient.post('/projects', payload)).data),
  update: async (id, payload) => normalizeProject(USE_MOCKS ? mockUpdate(id, payload) : (await axiosClient.put(`/projects/${id}`, payload)).data),
  remove: async (id) => { if (!USE_MOCKS) return (await axiosClient.delete(`/projects/${id}`)).data; const items = read(); if (!items.some((row) => String(row.id) === String(id) && !row.isDeleted)) fail('Không tìm thấy dự án.', 404); write(items.map((row) => String(row.id) === String(id) ? { ...row, isDeleted: true, deletedAt: new Date().toISOString() } : row)); return { success: true }; },
  changeStatus: async (id, status) => { if (!USE_MOCKS) return normalizeProject((await axiosClient.patch(`/projects/${id}/status`, { status })).data); return normalizeProject(mockUpdate(id, { ...read().find((row) => String(row.id) === String(id)), status })); },
  resetMocks: () => write(seed),
};
export default projectsApi;
