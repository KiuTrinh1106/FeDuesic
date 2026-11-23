import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AdminPage from './AdminPage';
import systemModulesApi from '../features/admin/systemModulesApi';

const STORAGE_KEY = 'due-htqt:mock-system-modules';

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY);
  systemModulesApi.resetMocks();
});

test('confirms and persists a module toggle', async () => {
  render(<AdminPage />);
  await screen.findByText('Quản lý đối tác và thỏa thuận');
  fireEvent.click(screen.getByRole('switch', { name: 'Tắt Quản lý đối tác và thỏa thuận' }));
  fireEvent.click(screen.getByRole('button', { name: 'Xác nhận' }));

  await waitFor(async () => {
    expect((await systemModulesApi.list()).find((module) => module.moduleCode === 'PARTNER_AGREEMENT').isEnabled).toBe(false);
  });
  expect(screen.getByRole('switch', { name: 'Bật Quản lý đối tác và thỏa thuận' })).toHaveAttribute('aria-checked', 'false');
});

test('validates JSON before saving a module configuration', async () => {
  render(<AdminPage />);
  await screen.findByText('Quản lý đối tác và thỏa thuận');
  fireEvent.click(screen.getAllByRole('button', { name: 'Sửa cấu hình JSON' })[0]);
  const editor = screen.getByLabelText('Cấu hình JSON Quản lý đối tác và thỏa thuận');
  fireEvent.change(editor, { target: { value: '{"alert_days": [14, }' } });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu cấu hình' }));
  expect(screen.getByRole('alert')).toHaveTextContent('JSON không hợp lệ');
  expect((await systemModulesApi.list())[0].configJson).toEqual({ alert_days: [30, 60, 90] });

  fireEvent.change(editor, { target: { value: '{"alert_days": [14, 30, 60]}' } });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu cấu hình' }));
  await waitFor(async () => {
    expect((await systemModulesApi.list())[0].configJson).toEqual({ alert_days: [14, 30, 60] });
  });
});
