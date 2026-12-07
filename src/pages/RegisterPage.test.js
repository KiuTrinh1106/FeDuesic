import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import authApi from '../features/auth/authApi';
import { AuthProvider } from '../context/AuthContext';
import RegisterPage from './RegisterPage';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

jest.mock('../features/auth/authApi', () => ({
  __esModule: true,
  default: { register: jest.fn(), login: jest.fn() },
}));

jest.mock('../services/axiosClient', () => ({
  setAccessToken: jest.fn(),
}));

beforeEach(() => {
  window.sessionStorage.clear();
  jest.clearAllMocks();
  authApi.register.mockResolvedValue({
    accessToken: 'registration-token',
    user: { id: 1, username: 'student', role: 'SPECIALIST' },
  });
});

function renderRegisterPage() {
  render(
    <AuthProvider>
      <RegisterPage />
    </AuthProvider>,
  );
}

function fillForm(values = {}) {
  const form = {
    fullName: 'Student Example',
    email: 'student@example.edu.vn',
    username: 'student',
    password: 'password1234',
    ...values,
  };
  Object.entries(form).forEach(([field, value]) => {
    const labels = { fullName: 'Họ và tên', email: 'Email', username: 'Tên user', password: 'Mật khẩu' };
    fireEvent.change(screen.getByLabelText(labels[field]), { target: { value } });
  });
}

test('trims identity fields, preserves password and establishes session without logging in again', async () => {
  renderRegisterPage();
  fillForm({
    fullName: '  Student Example  ',
    email: ' student@example.edu.vn ',
    username: ' student ',
    password: '  password1234  ',
  });
  fireEvent.click(screen.getByRole('button', { name: 'Đăng ký' }));

  await waitFor(() => {
    expect(authApi.register).toHaveBeenCalledWith({
      username: 'student',
      password: '  password1234  ',
      fullName: 'Student Example',
      email: 'student@example.edu.vn',
    });
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
  });
  expect(authApi.login).not.toHaveBeenCalled();
});

test('sends values to the backend without client-side length or email validation', async () => {
  renderRegisterPage();
  fillForm({
    fullName: 'n'.repeat(101),
    email: 'not-an-email',
    username: 'ab',
    password: 'short',
  });

  expect(screen.getByLabelText('Họ và tên')).not.toHaveAttribute('maxLength');
  expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'text');
  expect(screen.getByLabelText('Tên user')).not.toHaveAttribute('maxLength');
  expect(screen.getByLabelText('Mật khẩu')).not.toHaveAttribute('minLength');
  expect(screen.getByLabelText('Mật khẩu')).not.toHaveAttribute('maxLength');

  fireEvent.click(screen.getByRole('button', { name: 'Đăng ký' }));

  await waitFor(() => {
    expect(authApi.register).toHaveBeenCalledWith({
      username: 'ab',
      password: 'short',
      fullName: 'n'.repeat(101),
      email: 'not-an-email',
    });
  });
});

test('shows nested backend field errors', async () => {
  authApi.register.mockRejectedValue({
    response: {
      status: 400,
      data: {
        message: 'Dữ liệu không hợp lệ.',
        data: { fields: { email: 'Email không hợp lệ.' } },
      },
    },
  });

  renderRegisterPage();
  fillForm();
  fireEvent.click(screen.getByRole('button', { name: 'Đăng ký' }));

  expect(await screen.findByText('Email không hợp lệ.')).toBeInTheDocument();
  expect(screen.getByText('Dữ liệu không hợp lệ.')).toBeInTheDocument();
});

test.each([
  [400, 'Dữ liệu đăng ký không hợp lệ.'],
  [403, 'Đăng ký tài khoản hiện đang tắt.'],
  [409, 'Tên user hoặc email đã tồn tại.'],
])('shows a specific fallback message for HTTP %s', async (status, message) => {
  authApi.register.mockRejectedValue({ response: { status, data: {} } });
  renderRegisterPage();
  fillForm();
  fireEvent.click(screen.getByRole('button', { name: 'Đăng ký' }));

  expect(await screen.findByText(message)).toBeInTheDocument();
});

test('shows a network error when the backend cannot be reached', async () => {
  authApi.register.mockRejectedValue(new Error('Network Error'));
  renderRegisterPage();
  fillForm();
  fireEvent.click(screen.getByRole('button', { name: 'Đăng ký' }));

  expect(await screen.findByText('Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối và thử lại.')).toBeInTheDocument();
});
