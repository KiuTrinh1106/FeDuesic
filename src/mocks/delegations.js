// Dữ liệu đoàn và thành viên giả lập; không chứa thông tin cá nhân thật.
const makeMembers = (code, nationality, count = 3) => Array.from({ length: count }, (_, index) => ({
  id: `${code}-M${index + 1}`,
  fullName: `Khách giả lập ${code}-${String(index + 1).padStart(2, '0')}`,
  position: index === 0 ? 'Điều phối viên giả lập' : 'Thành viên giả lập',
  organization: `Đơn vị mô phỏng ${code}`,
  nationality,
  isRepresentative: index === 0,
  sortOrder: index + 1,
}));

const delegations = [
  { id: 'DEL-2026-001', delegationCode: 'DK-2026-001', delegationName: 'Đoàn trao đổi học thuật Sakura', partnerId: 1, purpose: 'Trao đổi chương trình nghiên cứu và học thuật', startDate: '2026-12-10', endDate: '2026-12-14', location: 'Đà Nẵng', status: 'PLANNED', inChargeUserId: 2, notes: 'Lịch trình giả lập.', members: makeMembers('SAK', 'Nhật Bản', 4), attachments: ['chuong-trinh-sakura-demo.pdf'], createdAt: '2026-08-03T08:00:00.000Z', updatedAt: '2026-08-03T08:00:00.000Z' },
  { id: 'DEL-2026-002', delegationCode: 'DK-2026-002', delegationName: 'Đoàn kết nối nghiên cứu Pacific', partnerId: 2, purpose: 'Thảo luận cơ hội hợp tác nghiên cứu', startDate: '2026-11-20', endDate: '2026-11-25', location: 'Đà Nẵng', status: 'ONGOING', inChargeUserId: 3, notes: '', members: makeMembers('PAC', 'Hoa Kỳ', 3), attachments: [], createdAt: '2026-07-14T08:00:00.000Z', updatedAt: '2026-11-20T08:00:00.000Z' },
  { id: 'DEL-2026-003', delegationCode: 'DK-2026-003', delegationName: 'Đoàn hội thảo công nghệ Hanseong', partnerId: 3, purpose: 'Tham dự hội thảo công nghệ', startDate: '2026-04-15', endDate: '2026-04-18', location: 'Seoul', status: 'COMPLETED', inChargeUserId: 2, notes: '', members: makeMembers('HAN', 'Hàn Quốc', 2), attachments: ['bien-ban-demo.pdf'], createdAt: '2026-02-01T08:00:00.000Z', updatedAt: '2026-04-19T08:00:00.000Z' },
  { id: 'DEL-2026-004', delegationCode: 'DK-2026-004', delegationName: 'Đoàn khảo sát đào tạo Rheinland', partnerId: 4, purpose: 'Khảo sát mô hình đào tạo và trao đổi giảng viên', startDate: '2026-09-05', endDate: '2026-09-09', location: 'Đà Nẵng', status: 'CANCELLED', inChargeUserId: 4, notes: 'Hủy trong dữ liệu mô phỏng.', members: makeMembers('RHE', 'Đức', 3), attachments: [], createdAt: '2026-05-21T08:00:00.000Z', updatedAt: '2026-08-18T08:00:00.000Z' },
  { id: 'DEL-2025-005', delegationCode: 'DK-2025-005', delegationName: 'Đoàn đổi mới sáng tạo Mekong', partnerId: 5, purpose: 'Chia sẻ mô hình đổi mới sáng tạo', startDate: '2025-11-11', endDate: '2025-11-13', location: 'Bangkok', status: 'COMPLETED', inChargeUserId: 3, notes: '', members: makeMembers('MEK', 'Thái Lan', 5), attachments: ['tom-tat-demo.pdf'], createdAt: '2025-08-10T08:00:00.000Z', updatedAt: '2025-11-14T08:00:00.000Z' },
  { id: 'DEL-2025-006', delegationCode: 'DK-2025-006', delegationName: 'Đoàn chương trình trao đổi Northbridge', partnerId: 6, purpose: 'Tổng kết chương trình trao đổi sinh viên', startDate: '2025-06-02', endDate: '2025-06-06', location: 'Manchester', status: 'COMPLETED', inChargeUserId: 4, notes: '', members: makeMembers('NOR', 'Vương quốc Anh', 2), attachments: [], createdAt: '2025-03-03T08:00:00.000Z', updatedAt: '2025-06-07T08:00:00.000Z' },
  { id: 'DEL-2025-007', delegationCode: 'DK-2025-007', delegationName: 'Đoàn kết nối kinh doanh Lumière', partnerId: 7, purpose: 'Trao đổi chương trình đào tạo kinh doanh', startDate: '2025-03-18', endDate: '2025-03-21', location: 'Lyon', status: 'COMPLETED', inChargeUserId: 2, notes: '', members: makeMembers('LUM', 'Pháp', 4), attachments: [], createdAt: '2025-01-07T08:00:00.000Z', updatedAt: '2025-03-22T08:00:00.000Z' },
  { id: 'DEL-2024-008', delegationCode: 'DK-2024-008', delegationName: 'Đoàn liên kết đào tạo Southern Cross', partnerId: 8, purpose: 'Thảo luận liên kết đào tạo', startDate: '2024-10-07', endDate: '2024-10-10', location: 'Sydney', status: 'COMPLETED', inChargeUserId: 3, notes: '', members: makeMembers('SOU', 'Úc', 3), attachments: [], createdAt: '2024-07-12T08:00:00.000Z', updatedAt: '2024-10-11T08:00:00.000Z' },
  { id: 'DEL-2026-009', delegationCode: 'DK-2026-009', delegationName: 'Đoàn đối thoại học thuật Danube', partnerId: 9, purpose: 'Đối thoại học thuật và trao đổi kinh nghiệm', startDate: '2026-07-01', endDate: '2026-07-04', location: 'Vienna', status: 'COMPLETED', inChargeUserId: 4, notes: '', members: makeMembers('DAN', 'Áo', 3), attachments: [], createdAt: '2026-04-08T08:00:00.000Z', updatedAt: '2026-07-05T08:00:00.000Z' },
  { id: 'DEL-2027-010', delegationCode: 'DK-2027-010', delegationName: 'Đoàn giao lưu học thuật quốc tế', partnerId: 1, purpose: 'Chuẩn bị hoạt động giao lưu học thuật', startDate: '2027-02-10', endDate: '2027-02-13', location: 'Đà Nẵng', status: 'PLANNED', inChargeUserId: 2, notes: 'Lịch trình giả lập.', members: makeMembers('SAK27', 'Nhật Bản', 2), attachments: [], createdAt: '2026-10-01T08:00:00.000Z', updatedAt: '2026-10-01T08:00:00.000Z' },
];

export default delegations;
