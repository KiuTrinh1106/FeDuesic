import axiosClient from '../../services/axiosClient';
import seedSystemModules from '../../mocks/systemModules';

const STORAGE_KEY = 'due-htqt:mock-system-modules';
const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';
let memoryModules = seedSystemModules;

function parseConfig(value, moduleCode) {
  if (typeof value !== 'string') return value ?? null;
  try { return JSON.parse(value); } catch (error) {
    throw new Error(`Cấu hình JSON của phân hệ ${moduleCode || ''} không hợp lệ: ${error.message}`);
  }
}

function parseEnabled(value, moduleCode) {
  if (value === true || value === 1 || value === '1' || value === 'true') return true;
  if (value === false || value === 0 || value === '0' || value === 'false') return false;
  throw new Error(`Trạng thái is_enabled của phân hệ ${moduleCode || ''} không hợp lệ.`);
}

export function normalizeSystemModule(item = {}) {
  const moduleCode = item.moduleCode ?? item.module_code ?? item.code;
  if (!moduleCode) throw new Error('Dữ liệu phân hệ thiếu module_code.');
  const enabled = item.isEnabled ?? item.is_enabled ?? item.enabled;
  return {
    ...item,
    id: item.id,
    moduleCode,
    moduleName: item.moduleName ?? item.module_name ?? item.name ?? moduleCode,
    isEnabled: parseEnabled(enabled, moduleCode),
    configJson: parseConfig(item.configJson ?? item.config_json ?? item.config ?? null, moduleCode),
    updatedBy: item.updatedBy ?? item.updated_by ?? null,
    updatedAt: item.updatedAt ?? item.updated_at ?? null,
  };
}

function normalizeRows(result) {
  const rows = Array.isArray(result) ? result : result?.items ?? result?.content ?? result?.data;
  if (!Array.isArray(rows)) throw new Error('API danh sách phân hệ trả về dữ liệu không đúng định dạng.');
  return rows.map(normalizeSystemModule);
}

function readModules() {
  if (typeof window === 'undefined') return memoryModules;
  let saved;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY);
  } catch (error) { throw new Error(`Không thể đọc cấu hình phân hệ: ${error.message}`); }
  if (saved) {
    let rows;
    try { rows = JSON.parse(saved); } catch (error) { throw new Error(`Dữ liệu phân hệ đã lưu không hợp lệ: ${error.message}`); }
    if (!Array.isArray(rows)) throw new Error('Dữ liệu phân hệ đã lưu không phải danh sách.');
    memoryModules = rows;
    return memoryModules;
  }
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedSystemModules)); } catch (error) {
    throw new Error(`Không thể khởi tạo cấu hình phân hệ: ${error.message}`);
  }
  return memoryModules;
}

function writeModules(modules) {
  if (typeof window !== 'undefined') {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(modules)); } catch (error) {
      throw new Error(`Không thể lưu cấu hình phân hệ: ${error.message}`);
    }
  }
  memoryModules = modules;
}

function mockError(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { message } };
  throw error;
}

function findModule(modules, moduleCode) {
  const item = modules.find((row) => row.moduleCode === moduleCode || row.module_code === moduleCode);
  if (!item) mockError('Không tìm thấy phân hệ.', 404);
  return item;
}

const systemModulesApi = {
  // GET /system/modules returns the system_modules rows with config_json.
  list: async () => useMocks ? normalizeRows(readModules()) : normalizeRows((await axiosClient.get('/system/modules')).data),
  // PATCH /system/modules/{code}/status persists is_enabled and lets the backend audit the change.
  setEnabled: async (moduleCode, isEnabled) => {
    if (typeof isEnabled !== 'boolean') throw new TypeError('isEnabled phải là giá trị boolean.');
    if (!useMocks) return (await axiosClient.patch(`/system/modules/${encodeURIComponent(moduleCode)}/status`, { isEnabled })).data;
    const modules = readModules();
    findModule(modules, moduleCode);
    const updated = modules.map((item) => (item.moduleCode || item.module_code) === moduleCode
      ? { ...normalizeSystemModule(item), isEnabled, updatedAt: new Date().toISOString() }
      : item);
    writeModules(updated);
    return normalizeSystemModule(findModule(updated, moduleCode));
  },
  // PUT /system/modules/{code}/config persists config_json and lets the backend audit the change.
  updateConfig: async (moduleCode, configJson) => {
    if (!useMocks) return (await axiosClient.put(`/system/modules/${encodeURIComponent(moduleCode)}/config`, { configJson })).data;
    const modules = readModules();
    findModule(modules, moduleCode);
    const updated = modules.map((item) => (item.moduleCode || item.module_code) === moduleCode
      ? { ...normalizeSystemModule(item), configJson, updatedAt: new Date().toISOString() }
      : item);
    writeModules(updated);
    return normalizeSystemModule(findModule(updated, moduleCode));
  },
  resetMocks: () => writeModules(seedSystemModules),
};

export default systemModulesApi;
