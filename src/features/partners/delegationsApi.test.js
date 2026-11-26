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

test('seeds valid many-to-many partner relations and member fields', async () => {
  const rows = await delegationsApi.list();
  const partnerIds = new Set(partners.map((partner) => String(partner.id)));

  expect(rows).toHaveLength(10);
  rows.forEach((row) => {
    expect(row.partnerIds.length).toBeGreaterThanOrEqual(1);
    row.partnerIds.forEach((partnerId) => expect(partnerIds.has(String(partnerId))).toBe(true));
    expect(row.members.length).toBeGreaterThanOrEqual(2);
    expect(row.members.length).toBeLessThanOrEqual(5);
    expect(row.members.filter((member) => member.isRepresentative)).toHaveLength(1);
    expect(row.members.every((member) => typeof member.id === 'string')).toBe(true);
    expect(new Set(row.members.map((member) => member.id)).size).toBe(row.members.length);
    expect(row.members.map((member) => member.ordinalNumber)).toEqual(row.members.map((_, index) => index + 1));
    expect(row.members.every((member) => /^[A-Z]{2}$/.test(member.nationalityCode))).toBe(true);
    expect(row.members.every((member) => member.dateOfBirth && member.gender && member.passportNumber)).toBe(true);
    expect(row).not.toHaveProperty('inChargeUserId');
  });
  expect(rows[0].partnerIds).toEqual([1, 3]);
});

test('creates, updates, reads, and soft-deletes a delegation without removing its stored row', async () => {
  const created = await delegationsApi.create({
    externalReference: 'DK-TEST',
    delegationName: 'Đoàn mô phỏng kiểm thử',
    delegationType: 'INCOMING',
    partnerIds: [1, 2],
    startDate: '2027-03-01',
    endDate: null,
    outgoingDocumentId: 2,
    members: [
      { fullName: 'Khách giả lập A', dateOfBirth: '1990-01-01', gender: 'OTHER', nationalityCode: 'JP', passportNumber: 'DEMO-A', ordinalNumber: 1 },
      { fullName: 'Khách giả lập B', ordinalNumber: 2 },
    ],
  });
  expect(created.id).toMatch(/^DEL-MOCK-/);
  expect(created.createdAt).toBeTruthy();
  expect(created.partnerIds).toEqual([1, 2]);
  expect(created).not.toHaveProperty('inChargeUserId');
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).find((row) => row.id === created.id)).not.toHaveProperty('status');
  expect(created.members[0]).toMatchObject({ dateOfBirth: '1990-01-01', gender: 'OTHER', nationalityCode: 'JP', passportNumber: 'DEMO-A' });

  await delegationsApi.update(created.id, { delegationName: 'Đoàn mock đã sửa' });
  expect((await delegationsApi.get(created.id)).delegationName).toBe('Đoàn mock đã sửa');

  await delegationsApi.remove(created.id);
  await expect(delegationsApi.get(created.id)).rejects.toMatchObject({ response: { status: 404 } });
  expect((await delegationsApi.list()).some((row) => row.id === created.id)).toBe(false);
  const deleted = JSON.parse(localStorage.getItem(STORAGE_KEY)).find((row) => row.id === created.id);
  expect(deleted).toMatchObject({ isDeleted: true });
  expect(deleted.deletedAt).toBeTruthy();
});

test('normalizes database soft-delete fields and excludes deleted rows', async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([{
    id: 'DEL-LEGACY',
    delegation_name: 'Đoàn đã xóa',
    delegation_type: 'INCOMING',
    start_date: '2027-03-01',
    is_deleted: 1,
    deleted_at: '2027-03-02T00:00:00.000Z',
    members: [],
  }]));

  expect(await delegationsApi.list()).toEqual([]);
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY))[0]).toMatchObject({
    isDeleted: true,
    deletedAt: '2027-03-02T00:00:00.000Z',
  });
});

test('searches the all-partners list by partner name', async () => {
  render(<PartnerDelegationsPanel />);
  await screen.findByText('Đoàn trao đổi học thuật Sakura');

  fireEvent.change(screen.getByLabelText('Tìm đoàn / đối tác / quốc gia'), { target: { value: 'Hanseong Institute' } });

  expect(await screen.findByText('Đoàn hội thảo công nghệ Hanseong')).toBeInTheDocument();
  expect(screen.getByText('Đoàn trao đổi học thuật Sakura')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText('Đoàn kết nối nghiên cứu Pacific')).not.toBeInTheDocument());
});

test('shows complete delegation and member fields in the detail view', async () => {
  render(<PartnerDelegationsPanel />);
  await screen.findByText('Đoàn trao đổi học thuật Sakura');
  fireEvent.click(screen.getByRole('button', { name: 'Xem chi tiết Đoàn trao đổi học thuật Sakura' }));

  const detail = screen.getByRole('region', { name: 'Chi tiết Đoàn trao đổi học thuật Sakura' });
  [
    'ID đoàn',
    'Mã đoàn / số tham chiếu',
    'Tên đoàn',
    'Loại đoàn',
    'Đối tác liên quan',
    'Ngày bắt đầu',
    'Ngày kết thúc',
    'Mục đích / nội dung',
    'Công văn đi liên kết',
    'Người tạo (ID)',
    'Ngày tạo',
    'Cập nhật lần cuối',
    'Trạng thái xóa mềm',
    'Ngày xóa',
    'Thành viên (4)',
    'Thứ tự',
    'ID thành viên',
    'Ngày sinh',
    'Giới tính',
    'Quốc tịch',
    'Số hộ chiếu',
    'Chức vụ',
    'Đơn vị',
    'Đại diện đoàn',
  ].forEach((label) => expect(detail).toHaveTextContent(label));
  expect(detail).toHaveTextContent('Trao đổi chương trình nghiên cứu và học thuật');
  expect(detail).toHaveTextContent('Thông tin hộ chiếu được che để bảo vệ dữ liệu cá nhân.');
});

test('creates a schema-aligned delegation with multiple partners and a selected outgoing document', async () => {
  render(<PartnerDelegationsPanel />);
  await screen.findByText('Đoàn trao đổi học thuật Sakura');
  fireEvent.click(screen.getByRole('button', { name: /Thêm đoàn/ }));

  fireEvent.click(screen.getByLabelText('Đại học Sakura'));
  fireEvent.click(screen.getByLabelText('Hanseong Institute of Technology'));
  fireEvent.change(screen.getByLabelText('Mã đoàn'), { target: { value: 'DK-TEST-UI' } });
  fireEvent.change(screen.getByLabelText('Tên đoàn *'), { target: { value: 'Đoàn kiểm thử nhiều đối tác' } });
  fireEvent.change(screen.getByLabelText('Ngày đến *'), { target: { value: '2027-03-01' } });
  fireEvent.change(screen.getAllByLabelText('Họ và tên *')[0], { target: { value: 'Khách kiểm thử A' } });
  fireEvent.change(screen.getAllByLabelText('Họ và tên *')[1], { target: { value: 'Khách kiểm thử B' } });
  fireEvent.change(screen.getAllByLabelText('Quốc tịch')[0], { target: { value: 'JP' } });
  fireEvent.change(screen.getByLabelText('Công văn đi'), { target: { value: '2' } });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu đoàn' }));

  await waitFor(async () => {
    const saved = (await delegationsApi.list()).find((row) => row.delegationCode === 'DK-TEST-UI');
    expect(saved).toMatchObject({
      partnerIds: [1, 3],
      externalReference: 'DK-TEST-UI',
      outgoingDocumentId: 2,
      members: expect.arrayContaining([expect.objectContaining({ nationalityCode: 'JP' })]),
    });
    expect(saved).not.toHaveProperty('inChargeUserId');
    expect(saved).not.toHaveProperty('partnerId');
    expect(saved).not.toHaveProperty('status');
    expect(saved).not.toHaveProperty('location');
    expect(saved).not.toHaveProperty('notes');
    expect(saved).not.toHaveProperty('attachments');
  });
});
