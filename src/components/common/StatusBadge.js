function getStatusTone(status) {
  const value = String(status || '').trim().toLocaleLowerCase('vi')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd');

  if (/potential|tiem nang/.test(value)) return 'potential';
  if (/expiring|sap het han|in_progress|dang trien khai|dang thuc hien/.test(value)) return 'warning';
  if (/expired|overdue|qua han|het han|failed|khong thanh cong|terminated|da cham dut|ended|da ket thuc|inactive|ngung hoat dong|delayed|cham tien do/.test(value)) return 'danger';
  if (/active|approved|completed|con hieu luc|dang hop tac|dang hoat dong|da phe duyet|hoan thanh|dang su dung|da giai ngan/.test(value)) return 'success';
  if (/proposed|de xuat/.test(value)) return 'info';
  return 'neutral';
}

export default function StatusBadge({ status }) {
  const label = status || 'Chưa cập nhật';
  return <span className={`status-badge status-badge--${getStatusTone(label)}`}>{label}</span>;
}
