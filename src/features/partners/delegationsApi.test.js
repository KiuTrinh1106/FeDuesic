import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import PartnerDelegationsPanel from '../../components/partners/PartnerDelegationsPanel';
import delegationsApi from './delegationsApi';
import partnersApi from './partnersApi';
import partners from '../../mocks/partners';

const STORAGE_KEY = 'due-htqt:mock-delegations';
const PARTNERS_STORAGE_KEY = 'due-htqt:mock-partners';

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(PARTNERS_STORAGE_KEY);
  delegationsApi.resetMocks();
  partnersApi.resetMocks();
});

test('seeds valid partner relations, member counts, representatives, and delegation statuses', async () => {
  const rows = await delegationsApi.list();
  const partnerIds = new Set(partners.map((partner) => String(partner.id)));

  expect(rows).toHaveLength(10);
  rows.forEach((row) => {
    expect(partnerIds.has(String(row.partnerId))).toBe(true);
    expect(row.members.length).toBeGreaterThanOrEqual(2);
    expect(row.members.length).toBeLessThanOrEqual(5);
    expect(row.members.filter((member) => member.isRepresentative)).toHaveLength(1);
    expect(row.members.every((member) => typeof member.id === 'string')).toBe(true);
    expect(new Set(row.members.map((member) => member.id)).size).toBe(row.members.length);
    expect(row.members.map((member) => member.sortOrder)).toEqual(row.members.map((_, index) => index + 1));
  });
  expect(new Set(rows.map((row) => row.status))).toEqual(new Set(['PLANNED', 'ONGOING', 'COMPLETED', 'CANCELLED']));
});

test('creates, updates, reads, and soft-deletes a delegation without removing its stored row', async () => {
  const created = await delegationsApi.createForPartner(1, {
    delegationCode: 'DK-TEST',
    delegationName: 'Đoàn mô phỏng kiểm thử',
    startDate: '2027-03-01',
    endDate: '2027-03-02',
    members: [{ fullName: 'Khách giả lập A' }, { fullName: 'Khách giả lập B' }],
  });
  expect(created.id).toMatch(/^DEL-MOCK-/);
  expect(created.createdAt).toBeTruthy();

  await delegationsApi.update(created.id, { delegationName: 'Đoàn mock đã sửa' });
  expect((await delegationsApi.get(created.id)).delegationName).toBe('Đoàn mock đã sửa');

  await delegationsApi.remove(created.id);
  await expect(delegationsApi.get(created.id)).rejects.toMatchObject({ response: { status: 404 } });
  expect((await delegationsApi.list()).some((row) => row.id === created.id)).toBe(false);
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).find((row) => row.id === created.id).isDeleted).toBe(true);
});

test('searches the all-partners list by partner name', async () => {
  render(<PartnerDelegationsPanel />);
  await screen.findByText('Đoàn trao đổi học thuật Sakura');

  fireEvent.change(screen.getByLabelText('Tìm đoàn / đối tác / quốc gia'), { target: { value: 'Hanseong Institute' } });

  expect(await screen.findByText('Đoàn hội thảo công nghệ Hanseong')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText('Đoàn trao đổi học thuật Sakura')).not.toBeInTheDocument());
});
