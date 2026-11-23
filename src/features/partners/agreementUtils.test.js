import { normalizeAgreement } from './agreementUtils';

test('normalizes the signatory as a person name, independently of partner links', () => {
  expect(normalizeAgreement({
    signatory_name: 'Yuki Tanaka',
    agreement_partners: [{ partner_id: 7, partner_name: 'Đại học Sakura' }],
  })).toMatchObject({
    signatoryName: 'Yuki Tanaka',
    partnerIds: [7],
    partnerNames: ['Đại học Sakura'],
  });
});

test('supports existing mock records that stored a signatory name under the legacy field', () => {
  expect(normalizeAgreement({ signatoryPartner: 'Yuki Tanaka' }).signatoryName).toBe('Yuki Tanaka');
});
