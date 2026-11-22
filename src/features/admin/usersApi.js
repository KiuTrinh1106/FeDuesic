import axiosClient from '../../services/axiosClient';
import seedUsers from '../../mocks/users';

const STORAGE_KEY = 'due-htqt:mock-users';
const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';
let memoryUsers = seedUsers;

function readUsers() {
  if (typeof window === 'undefined') return memoryUsers;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedUsers));
  } catch (_) { /* Dùng bộ nhớ phiên hiện tại nếu localStorage không khả dụng. */ }
  return memoryUsers;
}
function writeUsers(users) {
  memoryUsers = users;
  try { if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(users)); } catch (_) { /* Không ảnh hưởng xem trước. */ }
}
function mockError(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { message } };
  return error;
}
function cleanPayload(payload) {
  const { password, ...fields } = payload;
  return fields;
}
function assertUnique(users, payload, id) {
  const username = payload.username.trim().toLocaleLowerCase('vi');
  const email = (payload.email || '').trim().toLocaleLowerCase('vi');
  if (users.some((user) => String(user.id) !== String(id ?? '') && user.username.toLocaleLowerCase('vi') === username)) throw mockError('Tên đăng nhập đã được sử dụng.', 409);
  if (email && users.some((user) => String(user.id) !== String(id ?? '') && (user.email || '').toLocaleLowerCase('vi') === email)) throw mockError('Email đã được sử dụng.', 409);
}

const usersApi = {
  // BE API: GET /admin/users; return roleCode as a business code (CHUYEN_VIEN), not a translated label.
  list: async (params) => useMocks ? readUsers() : (await axiosClient.get('/admin/users', { params })).data,
  // BE API: POST /admin/users; hash password server-side and write the CREATE audit log there.
  create: async (payload) => {
    if (!useMocks) return (await axiosClient.post('/admin/users', payload)).data;
    const users = readUsers();
    assertUnique(users, payload);
    const user = { ...cleanPayload(payload), id: Math.max(0, ...users.map((row) => Number(row.id) || 0)) + 1, username: payload.username.trim(), email: payload.email?.trim() || '', isActive: payload.isActive !== false };
    writeUsers([user, ...users]);
    return user;
  },
  // BE API: PUT /admin/users/{id}; hash a provided new password, preserve it when omitted, and audit UPDATE.
  update: async (id, payload) => {
    if (!useMocks) return (await axiosClient.put(`/admin/users/${id}`, payload)).data;
    const users = readUsers();
    assertUnique(users, payload, id);
    if (!users.some((user) => String(user.id) === String(id))) throw mockError('Không tìm thấy người dùng.', 404);
    const updated = users.map((user) => String(user.id) === String(id) ? { ...user, ...cleanPayload(payload), email: payload.email?.trim() || '' } : user);
    writeUsers(updated);
    return updated.find((user) => String(user.id) === String(id));
  },
  // FE deactivation should use update({isActive:false}); hard delete is retained only for API compatibility.
  remove: async (id) => {
    if (!useMocks) return (await axiosClient.delete(`/admin/users/${id}`)).data;
    writeUsers(readUsers().filter((user) => String(user.id) !== String(id)));
    return { success: true };
  },
  resetMocks: () => writeUsers(seedUsers),
};

export default usersApi;
