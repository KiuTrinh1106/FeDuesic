export const NATIONALITY_OPTIONS = [
  { code: 'AT', name: 'Áo' },
  { code: 'AU', name: 'Úc' },
  { code: 'DE', name: 'Đức' },
  { code: 'FR', name: 'Pháp' },
  { code: 'GB', name: 'Vương quốc Anh' },
  { code: 'JP', name: 'Nhật Bản' },
  { code: 'KR', name: 'Hàn Quốc' },
  { code: 'TH', name: 'Thái Lan' },
  { code: 'US', name: 'Hoa Kỳ' },
  { code: 'VN', name: 'Việt Nam' },
];

export function nationalityCode(value) {
  const raw = String(value || '').trim();
  if (/^[A-Za-z]{2}$/.test(raw)) return raw.toUpperCase();
  return NATIONALITY_OPTIONS.find((option) => option.name.toLocaleLowerCase('vi') === raw.toLocaleLowerCase('vi'))?.code || '';
}
