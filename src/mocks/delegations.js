// Dữ liệu đoàn và thành viên giả lập; không chứa thông tin cá nhân thật.
const makeMembers = (code, nationalityCode, count = 3) => Array.from({ length: count }, (_, index) => ({
  id: `${code}-M${index + 1}`,
  fullName: `Khách giả lập ${code}-${String(index + 1).padStart(2, '0')}`,
  dateOfBirth: `198${index % 10}-0${(index % 8) + 1}-15`,
  gender: index % 2 ? 'FEMALE' : 'MALE',
  nationalityCode,
  passportNumber: `DEMO-${code}-${index + 1}`,
  position: index === 0 ? 'Điều phối viên giả lập' : 'Thành viên giả lập',
  organization: `Đơn vị mô phỏng ${code}`,
  isRepresentative: index === 0,
  ordinalNumber: index + 1,
}));

const delegations = [
  { id: 'DEL-2026-001', externalReference: 'DK-2026-001', delegationName: 'Đoàn trao đổi học thuật Sakura', delegationType: 'INCOMING', partnerIds: [1, 3], purpose: 'Trao đổi chương trình nghiên cứu và học thuật', startDate: '2026-12-10', endDate: '2026-12-14', outgoingDocumentId: 2, members: makeMembers('SAK', 'JP', 4), createdAt: '2026-08-03T08:00:00.000Z', updatedAt: '2026-08-03T08:00:00.000Z' },
  { id: 'DEL-2026-002', externalReference: 'DK-2026-002', delegationName: 'Đoàn kết nối nghiên cứu Pacific', delegationType: 'INCOMING', partnerIds: [2], purpose: 'Thảo luận cơ hội hợp tác nghiên cứu', startDate: '2026-11-20', endDate: '2026-11-25', members: makeMembers('PAC', 'US', 3), createdAt: '2026-07-14T08:00:00.000Z', updatedAt: '2026-11-20T08:00:00.000Z' },
  { id: 'DEL-2026-003', externalReference: 'DK-2026-003', delegationName: 'Đoàn hội thảo công nghệ Hanseong', delegationType: 'INCOMING', partnerIds: [3], purpose: 'Tham dự hội thảo công nghệ', startDate: '2026-04-15', endDate: '2026-04-18', outgoingDocumentId: 2, members: makeMembers('HAN', 'KR', 2), createdAt: '2026-02-01T08:00:00.000Z', updatedAt: '2026-04-19T08:00:00.000Z' },
  { id: 'DEL-2026-004', externalReference: 'DK-2026-004', delegationName: 'Đoàn khảo sát đào tạo Rheinland', delegationType: 'INCOMING', partnerIds: [4], purpose: 'Khảo sát mô hình đào tạo và trao đổi giảng viên', startDate: '2026-09-05', endDate: '2026-09-09', members: makeMembers('RHE', 'DE', 3), createdAt: '2026-05-21T08:00:00.000Z', updatedAt: '2026-08-18T08:00:00.000Z' },
  { id: 'DEL-2025-005', externalReference: 'DK-2025-005', delegationName: 'Đoàn đổi mới sáng tạo Mekong', delegationType: 'INCOMING', partnerIds: [5], purpose: 'Chia sẻ mô hình đổi mới sáng tạo', startDate: '2025-11-11', endDate: '2025-11-13', members: makeMembers('MEK', 'TH', 5), createdAt: '2025-08-10T08:00:00.000Z', updatedAt: '2025-11-14T08:00:00.000Z' },
  { id: 'DEL-2025-006', externalReference: 'DK-2025-006', delegationName: 'Đoàn chương trình trao đổi Northbridge', delegationType: 'INCOMING', partnerIds: [6], purpose: 'Tổng kết chương trình trao đổi sinh viên', startDate: '2025-06-02', endDate: '2025-06-06', members: makeMembers('NOR', 'GB', 2), createdAt: '2025-03-03T08:00:00.000Z', updatedAt: '2025-06-07T08:00:00.000Z' },
  { id: 'DEL-2025-007', externalReference: 'DK-2025-007', delegationName: 'Đoàn kết nối kinh doanh Lumière', delegationType: 'INCOMING', partnerIds: [7], purpose: 'Trao đổi chương trình đào tạo kinh doanh', startDate: '2025-03-18', endDate: '2025-03-21', members: makeMembers('LUM', 'FR', 4), createdAt: '2025-01-07T08:00:00.000Z', updatedAt: '2025-03-22T08:00:00.000Z' },
  { id: 'DEL-2024-008', externalReference: 'DK-2024-008', delegationName: 'Đoàn liên kết đào tạo Southern Cross', delegationType: 'INCOMING', partnerIds: [8], purpose: 'Thảo luận liên kết đào tạo', startDate: '2024-10-07', endDate: '2024-10-10', members: makeMembers('SOU', 'AU', 3), createdAt: '2024-07-12T08:00:00.000Z', updatedAt: '2024-10-11T08:00:00.000Z' },
  { id: 'DEL-2026-009', externalReference: 'DK-2026-009', delegationName: 'Đoàn đối thoại học thuật Danube', delegationType: 'INCOMING', partnerIds: [9], purpose: 'Đối thoại học thuật và trao đổi kinh nghiệm', startDate: '2026-07-01', endDate: '2026-07-04', members: makeMembers('DAN', 'AT', 3), createdAt: '2026-04-08T08:00:00.000Z', updatedAt: '2026-07-05T08:00:00.000Z' },
  { id: 'DEL-2027-010', externalReference: 'DK-2027-010', delegationName: 'Đoàn giao lưu học thuật quốc tế', delegationType: 'INCOMING', partnerIds: [1], purpose: 'Chuẩn bị hoạt động giao lưu học thuật', startDate: '2027-02-10', endDate: '2027-02-13', members: makeMembers('SAK27', 'JP', 2), createdAt: '2026-10-01T08:00:00.000Z', updatedAt: '2026-10-01T08:00:00.000Z' },
];

export default delegations;
