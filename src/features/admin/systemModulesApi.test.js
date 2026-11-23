import systemModulesApi, { normalizeSystemModule } from './systemModulesApi';

const STORAGE_KEY = 'due-htqt:mock-system-modules';

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY);
  systemModulesApi.resetMocks();
});

test('reads seeded CSDL module codes and persists enabled state and JSON config', async () => {
  const rows = await systemModulesApi.list();
  expect(rows.map((module) => module.moduleCode)).toEqual([
    'PARTNER_AGREEMENT',
    'DOCUMENT_MGMT',
    'PROJECT_FUNDING',
    'ADMIN_RBAC_AUDIT',
    'DASHBOARD_REPORT',
  ]);
  expect(rows[0].configJson).toEqual({ alert_days: [30, 60, 90] });

  await systemModulesApi.setEnabled('DOCUMENT_MGMT', false);
  await systemModulesApi.updateConfig('PARTNER_AGREEMENT', { alert_days: [14, 30, 60] });

  const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY));
  expect(persisted.find((module) => module.moduleCode === 'DOCUMENT_MGMT').isEnabled).toBe(false);
  expect((await systemModulesApi.list()).find((module) => module.moduleCode === 'PARTNER_AGREEMENT').configJson).toEqual({ alert_days: [14, 30, 60] });
});

test('normalizes database field names and rejects invalid stored JSON', () => {
  expect(normalizeSystemModule({
    module_code: 'EXAMPLE',
    module_name: 'Phân hệ mẫu',
    is_enabled: 0,
    config_json: '{"setting":true}',
    updated_by: 7,
    updated_at: '2026-11-23T12:00:00Z',
  })).toMatchObject({
    moduleCode: 'EXAMPLE',
    moduleName: 'Phân hệ mẫu',
    isEnabled: false,
    configJson: { setting: true },
    updatedBy: 7,
  });
  expect(() => normalizeSystemModule({ module_code: 'INVALID', is_enabled: 1, config_json: '{bad' })).toThrow(/Cấu hình JSON/);
});
