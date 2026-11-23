export const MAX_PROJECT_AMOUNT = 9999999999999.99;

export function validateProject(values) {
  const errors = {};
  if (!values.projectCode?.trim()) errors.projectCode = 'Vui lòng nhập mã dự án.';
  if (!values.projectName?.trim()) errors.projectName = 'Vui lòng nhập tên dự án.';
  if (!values.sponsor?.trim()) errors.sponsor = 'Vui lòng nhập nhà tài trợ.';
  if (!values.managingUnit?.trim()) errors.managingUnit = 'Vui lòng nhập đơn vị quản lý.';
  const validAmount = (value) => /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(String(value)) && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= MAX_PROJECT_AMOUNT;
  if (values.totalBudget !== '' && !validAmount(values.totalBudget)) errors.totalBudget = 'Ngân sách phải từ 0 đến 9.999.999.999.999,99 và có tối đa 2 chữ số thập phân.';
  if (values.counterpartFund !== '' && !validAmount(values.counterpartFund)) errors.counterpartFund = 'Vốn đối ứng phải từ 0 đến 9.999.999.999.999,99 và có tối đa 2 chữ số thập phân.';
  if (values.endDate && values.startDate && values.endDate < values.startDate) errors.endDate = 'Ngày kết thúc không được trước ngày bắt đầu.';
  return errors;
}
