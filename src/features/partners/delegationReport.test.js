import { validateDelegationReport } from './delegationReport';
import seedDelegations from '../../mocks/delegations';

test('reports all required foreign delegation member fields missing before Word export', () => {
  const errors = validateDelegationReport([{
    delegationName: 'Đoàn thử nghiệm',
    members: [{ fullName: 'Nguyễn Văn A', gender: 'MALE' }],
  }]);

  expect(errors).toHaveLength(1);
  expect(errors[0]).toContain('Đoàn thử nghiệm');
  expect(errors[0]).toContain('ngày sinh');
  expect(errors[0]).toContain('quốc tịch');
  expect(errors[0]).toContain('số hộ chiếu');
});

test('accepts a complete foreign delegation member', () => {
  const errors = validateDelegationReport([{
    delegationName: 'Đoàn thử nghiệm',
    members: [{
      fullName: 'Nguyễn Văn A',
      dateOfBirth: '1990-01-15',
      gender: 'MALE',
      nationalityCode: 'JP',
      passportNumber: 'AB123456',
      position: 'Trưởng đoàn',
      organization: 'Đơn vị đối tác',
    }],
  }]);

  expect(errors).toEqual([]);
});

test('mock incoming delegations contain every member field required for Word export', () => {
  seedDelegations.forEach((delegation) => {
    expect(validateDelegationReport([delegation])).toEqual([]);
  });
});
