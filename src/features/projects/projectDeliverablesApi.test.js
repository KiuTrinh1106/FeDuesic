import projectDeliverablesApi, { normalizeProjectDeliverable } from './projectDeliverablesApi';

const STORAGE_KEY = 'due-htqt:mock-project-deliverables';

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY);
  projectDeliverablesApi.resetMocks();
});

test('normalizes schema fields and manages deliverables for one project', async () => {
  expect(normalizeProjectDeliverable({ project_id: 4, deliverable_type: 'Báo cáo', submission_date: '2026-05-01', document_id: 10 })).toMatchObject({
    projectId: 4,
    deliverableType: 'Báo cáo',
    submissionDate: '2026-05-01',
    documentId: 10,
  });

  const created = await projectDeliverablesApi.create(1, {
    deliverableType: 'Báo cáo',
    name: 'Báo cáo giữa kỳ',
    deadline: '2027-05-01',
    submissionDate: null,
    status: 'Chưa nộp',
    documentId: null,
  });
  expect(created).toMatchObject({ projectId: 1, name: 'Báo cáo giữa kỳ', deadline: '2027-05-01' });
  expect((await projectDeliverablesApi.list(2)).some((item) => item.id === created.id)).toBe(false);

  await projectDeliverablesApi.update(1, created.id, { status: 'Đã nộp' });
  expect((await projectDeliverablesApi.list(1)).find((item) => item.id === created.id).status).toBe('Đã nộp');
  await projectDeliverablesApi.remove(1, created.id);
  expect((await projectDeliverablesApi.list(1)).some((item) => item.id === created.id)).toBe(false);
});
