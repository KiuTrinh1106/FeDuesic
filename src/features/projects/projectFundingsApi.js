import axiosClient from '../../services/axiosClient';

const USE_MOCKS = process.env.REACT_APP_USE_MOCKS !== 'false';
const STORAGE_KEY = 'due-htqt:mock-project-fundings';
const seed = [
  { id: 1, projectId: 1, phaseNumber: 1, phaseName: 'Đợt 1 – Khởi động và chuẩn bị', allocationPct: 40, expectedAmount: 740000000, actualAmount: 740000000, status: 'DISBURSED', disbursementDate: '2025-04-15' },
  { id: 2, projectId: 1, phaseNumber: 2, phaseName: 'Đợt 2 – Triển khai trao đổi', allocationPct: 35, expectedAmount: 647500000, actualAmount: 0, status: 'PENDING', disbursementDate: '2026-03-01' },
  { id: 3, projectId: 1, phaseNumber: 3, phaseName: 'Đợt 3 – Tổng kết', allocationPct: 25, expectedAmount: 462500000, actualAmount: 0, status: 'PENDING', disbursementDate: '2027-01-15' },
];
let memory = seed;
function read() { try { const value = localStorage.getItem(STORAGE_KEY); if (value) return JSON.parse(value); localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)); } catch (_) { /* localStorage có thể bị tắt */ } return memory; }
function write(items) { memory = items; try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (_) { /* Dùng bộ nhớ phiên hiện tại */ } }
function fail(message) { const error = new Error(message); error.response = { data: { message } }; throw error; }
const projectFundingsApi = {
  list: async (projectId) => USE_MOCKS ? read().filter((row) => String(row.projectId) === String(projectId)) : (await axiosClient.get(`/projects/${projectId}/fundings`)).data,
  create: async (projectId, payload) => { if (!USE_MOCKS) return (await axiosClient.post(`/projects/${projectId}/fundings`, payload)).data; const items = read(); if (items.some((row) => String(row.projectId) === String(projectId) && Number(row.phaseNumber) === Number(payload.phaseNumber))) fail('Số thứ tự đợt giải ngân đã tồn tại.'); const item = { ...payload, projectId: Number(projectId), id: Math.max(0, ...items.map((row) => Number(row.id) || 0)) + 1 }; write([...items, item]); return item; },
  update: async (projectId, id, payload) => { if (!USE_MOCKS) return (await axiosClient.put(`/projects/${projectId}/fundings/${id}`, payload)).data; const items = read(); if (items.some((row) => String(row.projectId) === String(projectId) && String(row.id) !== String(id) && Number(row.phaseNumber) === Number(payload.phaseNumber))) fail('Số thứ tự đợt giải ngân đã tồn tại.'); const updated = items.map((row) => String(row.id) === String(id) ? { ...row, ...payload } : row); write(updated); return updated.find((row) => String(row.id) === String(id)); },
  remove: async (projectId, id) => { if (!USE_MOCKS) return (await axiosClient.delete(`/projects/${projectId}/fundings/${id}`)).data; write(read().filter((row) => String(row.id) !== String(id))); return { success: true }; },
};
export default projectFundingsApi;
