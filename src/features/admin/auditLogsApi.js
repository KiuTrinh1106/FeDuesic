import axiosClient from '../../services/axiosClient';
import mockAuditLogs from '../../mocks/auditLogs';
import mockUsers from '../../mocks/users';

const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';

function filterMockLogs(params = {}) {
  const query = String(params.user || '').trim().toLocaleLowerCase('vi');
  const from = params.from ? new Date(`${params.from}T00:00:00`).getTime() : null;
  const to = params.to ? new Date(`${params.to}T23:59:59.999`).getTime() : null;
  const targetId = params.targetId ?? params.target_id;
  const rows = mockAuditLogs.filter((row) => {
    const user = mockUsers.find((item) => String(item.id) === String(row.user_id));
    const userText = `${row.user_id} ${user?.username || ''} ${user?.fullName || ''}`.toLocaleLowerCase('vi');
    const createdAt = new Date(row.created_at).getTime();
    return (!query || userText.includes(query))
      && (!params.actionType || row.action_type.toLocaleLowerCase() === String(params.actionType).toLocaleLowerCase())
      && (!params.targetEntity || row.target_entity.toLocaleLowerCase() === String(params.targetEntity).toLocaleLowerCase())
      && (targetId == null || targetId === '' || String(row.target_id ?? '') === String(targetId))
      && (from == null || createdAt >= from)
      && (to == null || createdAt <= to);
  }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.max(1, Number(params.pageSize) || 10);
  const start = (page - 1) * pageSize;
  return {
    items: rows.slice(start, start + pageSize),
    total: rows.length,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(rows.length / pageSize)),
  };
}

const auditLogsApi = {
  // CSDL V31: GET chỉ đọc; chỉ backend mới tạo nhật ký nghiệp vụ bất biến.
  list: async (params = {}) => useMocks
    ? filterMockLogs(params)
    : (await axiosClient.get('/admin/audit-logs', { params })).data,
};

export default auditLogsApi;
