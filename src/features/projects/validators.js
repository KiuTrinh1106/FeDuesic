export function validateProject(values) {
  const errors = {};
  if (!values.projectCode?.trim()) errors.projectCode = 'Vui lòng nhập mã dự án.';
  if (!values.projectName?.trim()) errors.projectName = 'Vui lòng nhập tên dự án.';
  if (!values.sponsor?.trim()) errors.sponsor = 'Vui lòng nhập nhà tài trợ.';
  if (values.totalBudget === '' || !Number.isFinite(Number(values.totalBudget)) || Number(values.totalBudget) < 0) errors.totalBudget = 'Ngân sách phải là số không âm.';
  if (values.counterpartFund !== '' && (!Number.isFinite(Number(values.counterpartFund)) || Number(values.counterpartFund) < 0)) errors.counterpartFund = 'Vốn đối ứng phải là số không âm.';
  if (values.endDate && values.startDate && values.endDate < values.startDate) errors.endDate = 'Ngày kết thúc không được trước ngày bắt đầu.';
  return errors;
}
