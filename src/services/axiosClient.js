import axios from 'axios';

let accessToken = null;

export function setAccessToken(token) {
  accessToken = token;
}

const apiBaseUrl = (process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

const axiosClient = axios.create({
  baseURL: `${apiBaseUrl}/api/v1`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

axiosClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setAccessToken(null);
      window.dispatchEvent(new Event('bctn:auth-expired'));
    }
    return Promise.reject(error);
  },
);

export default axiosClient;
