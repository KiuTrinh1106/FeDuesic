import { getActiveSpecialists, getProjectLeaderName, resolveProjectLeaderUserId } from './projectUsers';

const users = [
  { id: 2, full_name: 'Nguyễn Minh Anh', role_code: 'CHUYEN_VIEN', is_active: 1 },
  { id: 3, fullName: 'Trần Quốc Bảo', roleCode: 'CHUYEN_VIEN', isActive: false },
  { id: 4, fullName: 'Quản trị viên', roleCode: 'ADMIN', isActive: true },
];

test('lists only active specialist users and reads database user fields', () => {
  expect(getActiveSpecialists(users).map((user) => user.id)).toEqual([2]);
});

test('resolves project leader names from their user ID and migrates legacy names', () => {
  expect(getProjectLeaderName({ project_leader_user_id: 2 }, users)).toBe('Nguyễn Minh Anh');
  expect(resolveProjectLeaderUserId({ projectLeaderName: 'Nguyễn Minh Anh' }, users)).toBe(2);
});
