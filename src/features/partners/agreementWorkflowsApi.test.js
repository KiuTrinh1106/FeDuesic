import agreementWorkflowsApi, { normalizeAgreementWorkflow } from './agreementWorkflowsApi';

const STORAGE_KEY = 'due-htqt:mock-agreement-workflows';

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY);
  agreementWorkflowsApi.resetMocks();
});

test('normalizes schema fields and manages steps for a single agreement', async () => {
  expect(normalizeAgreementWorkflow({ agreement_id: 8, stage_name: 'Rà soát', updated_at: '2026-03-01' })).toMatchObject({
    agreementId: 8,
    stageName: 'Rà soát',
    updatedAt: '2026-03-01',
  });

  const created = await agreementWorkflowsApi.create(1, { stageName: 'Trình ký', status: 'Đang xử lý', note: null });
  expect(created).toMatchObject({ agreementId: 1, stageName: 'Trình ký', status: 'Đang xử lý' });
  expect((await agreementWorkflowsApi.list(2)).some((item) => item.id === created.id)).toBe(false);

  await agreementWorkflowsApi.update(1, created.id, { status: 'Hoàn tất' });
  expect((await agreementWorkflowsApi.list(1)).find((item) => item.id === created.id).status).toBe('Hoàn tất');
  await agreementWorkflowsApi.remove(1, created.id);
  expect((await agreementWorkflowsApi.list(1)).some((item) => item.id === created.id)).toBe(false);
});
