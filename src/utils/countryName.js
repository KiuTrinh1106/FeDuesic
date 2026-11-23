const commonCountryNames = {
  AU: 'Úc',
  AT: 'Áo',
  DE: 'Đức',
  FR: 'Pháp',
  GB: 'Vương quốc Anh',
  JP: 'Nhật Bản',
  KR: 'Hàn Quốc',
  TH: 'Thái Lan',
  US: 'Hoa Kỳ',
  VN: 'Việt Nam',
};

const regionNames = typeof Intl.DisplayNames === 'function'
  ? new Intl.DisplayNames(['vi'], { type: 'region' })
  : null;

export default function countryName(value) {
  if (!value) return '—';
  const code = String(value).trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return value;
  if (commonCountryNames[code]) return commonCountryNames[code];
  const localized = regionNames?.of(code);
  return localized && localized !== code ? localized : code;
}
