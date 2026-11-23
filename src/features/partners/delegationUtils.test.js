import { nationalityCode } from './delegationUtils';

test('stores nationality as an ISO alpha-2 code instead of a free-form name', () => {
  expect(nationalityCode('Nhật Bản')).toBe('JP');
  expect(nationalityCode('us')).toBe('US');
  expect(nationalityCode('Không rõ')).toBe('');
});
