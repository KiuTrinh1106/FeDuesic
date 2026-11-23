import { validateProject } from './validators';

const validProject = {
  projectCode: 'HTQT-2026-001',
  projectName: 'Chương trình hợp tác',
  sponsor: 'Nhà tài trợ',
  managingUnit: 'Phòng Hợp tác quốc tế',
  totalBudget: '',
  counterpartFund: '',
};

test('requires the project fields marked NOT NULL while allowing a nullable budget', () => {
  expect(validateProject(validProject)).toEqual({});
  expect(validateProject({ ...validProject, managingUnit: '' })).toHaveProperty('managingUnit');
});

test('validates a provided budget as a non-negative number', () => {
  expect(validateProject({ ...validProject, totalBudget: '-1' })).toHaveProperty('totalBudget');
  expect(validateProject({ ...validProject, counterpartFund: '1.234' })).toHaveProperty('counterpartFund');
  expect(validateProject({ ...validProject, totalBudget: '10000000000000' })).toHaveProperty('totalBudget');
});
