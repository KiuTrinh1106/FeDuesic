import axiosClient, { setAccessToken } from './axiosClient';

afterEach(() => {
  setAccessToken(null);
});

test('targets the configured backend origin and API v1 registration URL', () => {
  const apiOrigin = (process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

  expect(axiosClient.defaults.baseURL).toBe(`${apiOrigin}/api/v1`);
  expect(axiosClient.getUri({ url: '/auth/register' })).toBe(`${apiOrigin}/api/v1/auth/register`);
  expect(axiosClient.getUri({ url: '/auth/login' })).toBe(`${apiOrigin}/api/v1/auth/login`);
  expect(axiosClient.getUri({ url: '/auth/register' })).not.toContain('localhost:3000');
});

test('adds the access token as a bearer header for authenticated requests', async () => {
  setAccessToken('access-token');
  const requestInterceptor = axiosClient.interceptors.request.handlers[0].fulfilled;

  const config = await requestInterceptor({ headers: {} });

  expect(config.headers.Authorization).toBe('Bearer access-token');
});
