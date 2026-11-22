import axiosClient from '../../services/axiosClient';
import mockAuditLogs from '../../mocks/auditLogs';

const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';

const auditLogsApi = {
  // BE API: GET /admin/audit-logs; only return before/after values when caller has permission.
  // In mock mode return an empty collection deliberately: the FE must never fabricate audit events.
  // BE must write CREATE/UPDATE/ARCHIVE/DELETE/VIEW_SENSITIVE entries at the source of each operation.
  list: async (params) => useMocks ? { items: mockAuditLogs, total: 0, page: params?.page || 1, pageSize: params?.pageSize || 10 } : (await axiosClient.get('/admin/audit-logs', { params })).data,
};

export default auditLogsApi;
