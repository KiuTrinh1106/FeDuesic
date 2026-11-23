import daysRemaining from '../../utils/daysRemaining';

export function normalizeAgreement(item = {}) {
  const relatedPartners = item.partners || item.agreementPartners || item.agreement_partners || [];
  const partnerIds = item.partnerIds || item.partner_ids || relatedPartners.map((row) => row.partnerId ?? row.partner_id ?? row.id).filter((value) => value != null);
  const partnerNames = item.partnerNames || item.partner_names || relatedPartners.map((row) => row.partnerName || row.partner_name || row.name).filter(Boolean);
  const singlePartnerId = item.partnerId ?? item.partner_id ?? '';
  const singlePartnerName = item.partnerName || item.partner_name || item.partner?.partnerName || item.partner?.partner_name || '';
  const legacySignatory = item.signatoryPartner ?? item.signatory_partner;
  const legacySignatoryName = typeof legacySignatory === 'string'
    ? legacySignatory
    : legacySignatory?.fullName || legacySignatory?.full_name || '';
  return {
    ...item,
    partnerIds: partnerIds.length ? partnerIds : singlePartnerId !== '' ? [singlePartnerId] : [],
    partnerNames: partnerNames.length ? partnerNames : singlePartnerName ? [singlePartnerName] : [],
    partnerId: singlePartnerId || partnerIds[0] || '',
    partnerName: partnerNames.length ? partnerNames.join(', ') : singlePartnerName,
    agreementType: item.agreementType || item.agreement_type || '',
    referenceNumber: item.referenceNumber || item.reference_number || '',
    signingDate: item.signingDate || item.signing_date || '',
    effectiveDate: item.effectiveDate || item.effective_date || '',
    expirationDate: item.expirationDate || item.expiration_date || item.endDate || item.end_date || '',
    signatoryName: item.signatoryName || item.signatory_name || item.signatoryPartnerName || item.signatory_partner_name || legacySignatoryName,
    documentId: item.documentId ?? item.document_id ?? '',
    status: item.status || 'ACTIVE',
  };
}

export function agreementStatus(item, from = new Date()) {
  const agreement = normalizeAgreement(item);
  if (agreement.status === 'TERMINATED' || agreement.status === 'ENDED') return { code: 'TERMINATED', label: 'Đã chấm dứt', days: null, level: null };
  const days = daysRemaining(agreement.expirationDate, from);
  if (days == null) return { code: 'UNKNOWN', label: 'Chưa có ngày hết hạn', days: null, level: null };
  if (days < 0) return { code: 'EXPIRED', label: 'Đã hết hạn', days, level: null };
  if (days <= 30) return { code: 'EXPIRING', label: 'Sắp hết hạn', days, level: 30 };
  if (days <= 60) return { code: 'EXPIRING', label: 'Sắp hết hạn', days, level: 60 };
  if (days <= 90) return { code: 'EXPIRING', label: 'Sắp hết hạn', days, level: 90 };
  return { code: 'ACTIVE', label: 'Còn hiệu lực', days, level: null };
}

export function getDocumentType(item = {}) {
  return item.docType || item.doc_type || '';
}

export function getDocumentName(item = {}) {
  return item.fileName || item.file_name || item.name || 'Tài liệu final';
}
