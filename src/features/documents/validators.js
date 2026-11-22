export function validateDocument(values, uploadedFile, maxFileSizeMb = 20) {
  const errors = {};
  const fileName = uploadedFile?.name || values.fileName;
  const fileUrl = values.fileUrl;
  if (!fileName?.trim()) errors.fileName = 'Vui lòng nhập tên file hoặc chọn tệp tải lên.';
  if (!fileUrl?.trim() && !uploadedFile) errors.fileUrl = 'Vui lòng nhập URL hoặc chọn tệp tải lên.';
  if (uploadedFile && uploadedFile.size > maxFileSizeMb * 1024 * 1024) errors.uploadedFile = `Tệp vượt quá giới hạn ${maxFileSizeMb} MB.`;
  return errors;
}
