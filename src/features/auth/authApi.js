import axiosClient from '../../services/axiosClient';

const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';

const authApi = {
  async login(username, password) {
    return (await axiosClient.post('/auth/login', { username, password })).data;
  },
  async register(payload) {
    const body = {
      username: payload.username.trim(),
      password: payload.password,
      fullName: payload.fullName.trim(),
      email: payload.email.trim() || null,
    };
    return (await axiosClient.post('/auth/register', body)).data;
  },
  async me() {
    // BE API: GET /api/v1/users/me
    return (await axiosClient.get('/users/me')).data;
  },
  async logout() {
    if (!useMocks) return (await axiosClient.post('/auth/logout')).data;
    return null;
  },
};

export default authApi;
