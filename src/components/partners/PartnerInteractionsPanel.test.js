import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import PartnerInteractionsPanel from './PartnerInteractionsPanel';
import documentsApi from '../../features/documents/documentsApi';
import partnerInteractionsApi from '../../features/partners/partnerInteractionsApi';

beforeEach(() => {
  localStorage.removeItem('due-htqt:mock-partner-interactions');
  partnerInteractionsApi.resetMocks();
  documentsApi.resetMocks();
});

test('records a meeting from the partner profile', async () => {
  render(<PartnerInteractionsPanel partnerId="1" />);
  await screen.findByText('Thống nhất kế hoạch trao đổi nghiên cứu trong năm học.');
  fireEvent.click(screen.getByRole('button', { name: /Ghi nhận buổi làm việc/ }));

  fireEvent.change(screen.getByLabelText('Ngày làm việc *'), { target: { value: '2027-04-15' } });
  fireEvent.change(screen.getByLabelText('Nội dung tóm tắt *'), { target: { value: 'Đã thống nhất lịch làm việc.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu buổi làm việc' }));

  await waitFor(async () => {
    expect(await partnerInteractionsApi.list(1)).toEqual(expect.arrayContaining([
      expect.objectContaining({ meetingDate: '2027-04-15', summaryContent: 'Đã thống nhất lịch làm việc.' }),
    ]));
  });
  await waitFor(() => expect(screen.getByText('Đã thống nhất lịch làm việc.')).toBeInTheDocument());
});
