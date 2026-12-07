jest.mock('../../services/axiosClient', () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

import axiosClient from '../../services/axiosClient';
import authApi from './authApi';

test('login posts username and password to the backend and returns its response', async () => {
  const result = { accessToken: 'token', user: { id: 1, username: 'user01' } };
  axiosClient.post.mockResolvedValue({ data: result });

  await expect(authApi.login('user01', 'MatKhauItNhat12')).resolves.toEqual(result);

  expect(axiosClient.post).toHaveBeenCalledWith('/auth/login', {
    username: 'user01',
    password: 'MatKhauItNhat12',
  });
});

test('register posts trimmed identity fields without role and preserves password whitespace', async () => {
  axiosClient.post.mockResolvedValue({ data: { accessToken: 'token', user: { id: 1 } } });

  await authApi.register({
    username: '  specialist  ',
    password: '  password with spaces  ',
    fullName: '  Nguyen Van A  ',
    email: '  a@example.edu.vn  ',
    role: 'ADMIN',
    roleCode: 'ADMIN',
  });

  expect(axiosClient.post).toHaveBeenCalledWith('/auth/register', {
    username: 'specialist',
    password: '  password with spaces  ',
    fullName: 'Nguyen Van A',
    email: 'a@example.edu.vn',
  });
});
