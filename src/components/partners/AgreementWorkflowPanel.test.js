import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AgreementWorkflowPanel from './AgreementWorkflowPanel';
import agreementWorkflowsApi from '../../features/partners/agreementWorkflowsApi';

beforeEach(() => {
  localStorage.removeItem('due-htqt:mock-agreement-workflows');
  agreementWorkflowsApi.resetMocks();
});

test('adds a workflow step to an existing agreement', async () => {
  render(<AgreementWorkflowPanel agreementId="1" />);
  await screen.findByText('Soạn thảo dự thảo');
  fireEvent.click(screen.getByRole('button', { name: '＋ Thêm bước' }));
  fireEvent.change(screen.getByLabelText('Tên bước *'), { target: { value: 'Trình ký' } });
  fireEvent.change(screen.getByLabelText('Trạng thái *'), { target: { value: 'Đang xử lý' } });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu bước xử lý' }));

  await waitFor(async () => {
    expect(await agreementWorkflowsApi.list(1)).toEqual(expect.arrayContaining([
      expect.objectContaining({ stageName: 'Trình ký', status: 'Đang xử lý' }),
    ]));
  });
  expect(await screen.findByText('Trình ký')).toBeInTheDocument();
});
