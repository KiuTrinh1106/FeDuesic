export function validatePartner(values) {
  const errors = {};
  if (!values.name?.trim()) errors.name = 'Vui lòng nhập tên đối tác.';
  if (!values.countryCode?.trim()) errors.countryCode = 'Vui lòng nhập mã quốc gia.';
  if (values.website && !/^https?:\/\//i.test(values.website)) errors.website = 'Đường dẫn cần bắt đầu bằng http:// hoặc https://.';
  if (values.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactEmail)) errors.contactEmail = 'Vui lòng nhập email hợp lệ.';
  return errors;
}

export function validateAgreement(values) {
  const errors = {};
  if (!(values.partnerIds || []).length) errors.partnerIds = 'Vui lòng chọn ít nhất một đối tác.';
  if (!values.agreementType) errors.agreementType = 'Vui lòng chọn loại thỏa thuận.';
  if (!values.referenceNumber?.trim()) errors.referenceNumber = 'Vui lòng nhập số hiệu thỏa thuận.';
  if (!values.effectiveDate) errors.effectiveDate = 'Vui lòng nhập ngày có hiệu lực.';
  if (!values.expirationDate) errors.expirationDate = 'Vui lòng nhập ngày hết hạn.';
  if (values.expirationDate && values.effectiveDate && values.expirationDate < values.effectiveDate) errors.expirationDate = 'Ngày hết hạn phải từ ngày có hiệu lực trở đi.';
  if (values.signingDate && values.expirationDate && values.signingDate > values.expirationDate) errors.signingDate = 'Ngày ký không thể sau ngày hết hạn.';
  return errors;
}
