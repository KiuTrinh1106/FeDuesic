import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ProjectDeliverablesPanel from './ProjectDeliverablesPanel';
import documentsApi from '../../features/documents/documentsApi';
import projectDeliverablesApi from '../../features/projects/projectDeliverablesApi';

beforeEach(() => {
  localStorage.removeItem('due-htqt:mock-project-deliverables');
  projectDeliverablesApi.resetMocks();
  documentsApi.resetMocks();
});

test('adds a schema-backed deliverable to a project', async () => {
  render(<ProjectDeliverablesPanel projectId="1" />);
  await screen.findByText('Báo cáo tiến độ năm thứ nhất');
  fireEvent.click(screen.getByRole('button', { name: /Thêm mốc bàn giao/ }));
  fireEvent.change(screen.getByLabelText('Loại mốc *'), { target: { value: 'Báo cáo' } });
  fireEvent.change(screen.getByLabelText('Tên mốc / báo cáo *'), { target: { value: 'Báo cáo kiểm thử' } });
  fireEvent.change(screen.getByLabelText('Hạn hoàn thành *'), { target: { value: '2027-05-01' } });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu mốc bàn giao' }));

  await waitFor(async () => {
    expect(await projectDeliverablesApi.list(1)).toEqual(expect.arrayContaining([
      expect.objectContaining({ deliverableType: 'Báo cáo', name: 'Báo cáo kiểm thử', deadline: '2027-05-01' }),
    ]));
  });
  expect(await screen.findByText('Báo cáo kiểm thử')).toBeInTheDocument();
});
