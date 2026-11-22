// Dữ liệu demo hư cấu; trạng thái hết hạn được tính từ expirationDate.
const agreements = [
  { id: 1, partnerId: 1, partnerName: 'Đại học Sakura', agreementType: 'MOU', referenceNumber: 'DUE-SAK-2023-014', signingDate: '2023-12-05', effectiveDate: '2023-12-05', expirationDate: '2026-12-05', signatoryPartner: 'Yuki Tanaka', status: 'ACTIVE', documentId: 1, createdAt: '2023-12-05' },
  { id: 2, partnerId: 1, partnerName: 'Đại học Sakura', agreementType: 'MOA', referenceNumber: 'DUE-SAK-2025-003', signingDate: '2025-03-15', effectiveDate: '2025-04-01', expirationDate: '2028-03-31', signatoryPartner: 'Yuki Tanaka', status: 'ACTIVE', documentId: null, createdAt: '2025-03-15' },
  { id: 3, partnerId: 3, partnerName: 'Hanseong Institute of Technology', agreementType: 'MOA', referenceNumber: 'DUE-HIT-2024-006', signingDate: '2024-12-19', effectiveDate: '2025-01-01', expirationDate: '2026-12-19', signatoryPartner: 'Kim Min-seo', status: 'ACTIVE', documentId: 3, createdAt: '2024-12-19' },
  { id: 4, partnerId: 2, partnerName: 'Pacific Coast University', agreementType: 'MOU', referenceNumber: 'DUE-PCU-2024-021', signingDate: '2024-01-08', effectiveDate: '2024-02-01', expirationDate: '2027-01-08', signatoryPartner: 'Jordan Lee', status: 'ACTIVE', documentId: 5, createdAt: '2024-01-08' },
  { id: 5, partnerId: 4, partnerName: 'Rheinland School of Business', agreementType: 'MOU', referenceNumber: 'DUE-RSB-2022-002', signingDate: '2022-07-10', effectiveDate: '2022-08-01', expirationDate: '2025-08-01', signatoryPartner: 'Lena Fischer', status: 'ACTIVE', documentId: null, createdAt: '2022-07-10' },
  { id: 6, partnerId: 5, partnerName: 'Mekong Innovation Network', agreementType: 'MOU', referenceNumber: 'DUE-MIN-2025-011', signingDate: '2025-02-10', effectiveDate: '2025-03-01', expirationDate: '2027-02-10', signatoryPartner: 'Narin Chaiyaporn', status: 'ACTIVE', documentId: null, createdAt: '2025-02-10' },
];
export default agreements;
