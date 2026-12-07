import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import authApi from '../features/auth/authApi';
import { setAccessToken } from '../services/axiosClient';
import { AuthProvider, useAuth } from './AuthContext';

jest.mock('../features/auth/authApi', () => ({
  __esModule: true,
  default: { login: jest.fn(), register: jest.fn() },
}));

jest.mock('../services/axiosClient', () => ({
  setAccessToken: jest.fn(),
}));

function AuthProbe() {
  const { register, isAuthenticated, token, user } = useAuth();
  return (
    <>
      <button type="button" onClick={() => register({ username: 'specialist' })}>Register</button>
      <output>{`${isAuthenticated}:${token}:${user?.role}`}</output>
    </>
  );
}

beforeEach(() => {
  window.sessionStorage.clear();
  jest.clearAllMocks();
});

test('register stores the returned access token and specialist user without another login', async () => {
  authApi.register.mockResolvedValue({
    accessToken: 'registration-token',
    tokenType: 'Bearer',
    expiresIn: 3600,
    user: { id: 5, username: 'specialist', role: 'SPECIALIST' },
  });

  render(<AuthProvider><AuthProbe /></AuthProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Register' }));

  await waitFor(() => {
    expect(screen.getByText('true:registration-token:CHUYEN_VIEN')).toBeInTheDocument();
  });
  expect(setAccessToken).toHaveBeenCalledWith('registration-token');
  expect(authApi.login).not.toHaveBeenCalled();
  expect(JSON.parse(window.sessionStorage.getItem('due-htqt:auth-session'))).toEqual({
    token: 'registration-token',
    user: { id: 5, username: 'specialist', role: 'CHUYEN_VIEN' },
  });
});
