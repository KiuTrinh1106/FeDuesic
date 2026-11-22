import authUsers from '../../mocks/authUsers';
import axiosClient from '../../services/axiosClient';

const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

const authApi = {
  async login(username, password) {
    // ===== MOCK: bỏ khối này khi backend sẵn sàng =====
    await wait(350);
    const account = authUsers.find((item) => item.username === username && item.password === password);
    if (!account) throw new Error('Tên đăng nhập hoặc mật khẩu không đúng.');
    return { token: `mock-token-${account.user.role.toLowerCase()}`, user: account.user };
    // ===== TODO(BE-API): POST /api/auth/login { username, password } =====
    // const response = await axiosClient.post('/auth/login', { username, password });
    // return response.data;
  },
  async me() {
    // TODO(BE-API): GET /api/auth/me
    return (await axiosClient.get('/auth/me')).data;
  },
  async logout() {
    // TODO(BE-API): POST /api/auth/logout
    return null;
  },
};

export default authApi;
