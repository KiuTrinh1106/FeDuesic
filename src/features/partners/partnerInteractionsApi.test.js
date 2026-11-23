import partnerInteractionsApi from './partnerInteractionsApi';

const STORAGE_KEY = 'due-htqt:mock-partner-interactions';

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY);
  partnerInteractionsApi.resetMocks();
});

test('creates, updates, and soft-deletes interactions scoped to a partner', async () => {
  const created = await partnerInteractionsApi.create(1, {
    meetingDate: '2027-04-15',
    location: 'Trực tuyến',
    chairperson: 'Người chủ trì kiểm thử',
    attendees: 'Đại diện A; Đại diện B',
    summaryContent: 'Thống nhất nội dung buổi làm việc.',
    documentId: 2,
  });

  expect(created).toMatchObject({ partnerId: 1, meetingDate: '2027-04-15', summaryContent: 'Thống nhất nội dung buổi làm việc.', documentId: 2 });
  expect((await partnerInteractionsApi.list(1)).some((item) => item.id === created.id)).toBe(true);
  expect((await partnerInteractionsApi.list(3)).some((item) => item.id === created.id)).toBe(false);

  await partnerInteractionsApi.update(1, created.id, { summaryContent: 'Đã cập nhật nội dung.' });
  expect((await partnerInteractionsApi.list(1)).find((item) => item.id === created.id).summaryContent).toBe('Đã cập nhật nội dung.');

  await partnerInteractionsApi.remove(1, created.id);
  expect((await partnerInteractionsApi.list(1)).some((item) => item.id === created.id)).toBe(false);
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).find((item) => item.id === created.id).isDeleted).toBe(true);
  await expect(partnerInteractionsApi.remove(1, created.id)).rejects.toMatchObject({ response: { status: 404 } });
});
