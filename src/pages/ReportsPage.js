import { useMemo, useState } from 'react';

const reportDefinitions = {
  partners: {
    title: 'Danh sách đối tác', subtitle: 'Hồ sơ đối tác theo quốc gia và tình trạng quan hệ.', dateLabel: 'Ngày cập nhật', statusLabel: 'Tình trạng quan hệ', statusOptions: [['ACTIVE', 'Đang hợp tác'], ['PAUSED', 'Tạm dừng'], ['ENDED', 'Đã kết thúc']], dateKey: 'updatedAt',
    columns: [['name', 'Đối tác'], ['country', 'Quốc gia'], ['type', 'Loại đối tác'], ['statusLabel', 'Tình trạng'], ['updatedAt', 'Cập nhật']],
    rows: [
      { name: 'Đại học Sakura', country: 'Nhật Bản', type: 'Trường đại học', status: 'ACTIVE', statusLabel: 'Đang hợp tác', updatedAt: '2026-11-04' },
      { name: 'Pacific Coast University', country: 'Hoa Kỳ', type: 'Trường đại học', status: 'ACTIVE', statusLabel: 'Đang hợp tác', updatedAt: '2026-10-18' },
      { name: 'Hanseong Institute of Technology', country: 'Hàn Quốc', type: 'Trường đại học', status: 'PAUSED', statusLabel: 'Tạm dừng', updatedAt: '2026-09-27' },
      { name: 'Rheinland School of Business', country: 'Đức', type: 'Trường đại học', status: 'ACTIVE', statusLabel: 'Đang hợp tác', updatedAt: '2026-08-11' },
      { name: 'Mekong Innovation Network', country: 'Thái Lan', type: 'Tổ chức', status: 'ACTIVE', statusLabel: 'Đang hợp tác', updatedAt: '2026-06-02' },
      { name: 'Northbridge University', country: 'Vương quốc Anh', type: 'Trường đại học', status: 'ENDED', statusLabel: 'Đã kết thúc', updatedAt: '2026-03-14' },
    ],
  },
  agreements: {
    title: 'Thỏa thuận hợp tác', subtitle: 'Theo dõi loại thỏa thuận, đối tác và thời hạn hiệu lực.', dateLabel: 'Ngày hết hạn', statusLabel: 'Trạng thái', statusOptions: [['ACTIVE', 'Còn hiệu lực'], ['EXPIRING', 'Sắp hết hạn'], ['EXPIRED', 'Đã hết hạn']], dateKey: 'expiresAt',
    columns: [['partner', 'Đối tác'], ['type', 'Loại'], ['reference', 'Số hiệu'], ['signedAt', 'Ngày ký'], ['expiresAt', 'Ngày hết hạn'], ['statusLabel', 'Trạng thái']],
    rows: [
      { partner: 'Đại học Sakura', type: 'MOU', reference: 'DUE-SAK-2023-014', signedAt: '2023-12-05', expiresAt: '2026-12-05', status: 'EXPIRING', statusLabel: 'Sắp hết hạn' },
      { partner: 'Hanseong Institute of Technology', type: 'MOA', reference: 'DUE-HIT-2024-006', signedAt: '2024-12-19', expiresAt: '2026-12-19', status: 'EXPIRING', statusLabel: 'Sắp hết hạn' },
      { partner: 'Pacific Coast University', type: 'MOU', reference: 'DUE-PCU-2024-021', signedAt: '2024-01-08', expiresAt: '2027-01-08', status: 'ACTIVE', statusLabel: 'Còn hiệu lực' },
      { partner: 'Northbridge University', type: 'MOU', reference: 'DUE-NBU-2021-009', signedAt: '2021-02-01', expiresAt: '2026-02-01', status: 'EXPIRED', statusLabel: 'Đã hết hạn' },
      { partner: 'Rheinland School of Business', type: 'MOA', reference: 'DUE-RSB-2025-002', signedAt: '2025-07-10', expiresAt: '2028-07-10', status: 'ACTIVE', statusLabel: 'Còn hiệu lực' },
    ],
  },
  projects: {
    title: 'Dự án quốc tế', subtitle: 'Tổng hợp hồ sơ dự án theo trạng thái và thời gian.', dateLabel: 'Ngày bắt đầu', statusLabel: 'Trạng thái', statusOptions: [['PROPOSED', 'Đề xuất'], ['APPROVED', 'Phê duyệt'], ['IN_PROGRESS', 'Đang thực hiện'], ['COMPLETED', 'Hoàn thành'], ['FAILED', 'Không hoàn thành']], dateKey: 'startDate',
    columns: [['code', 'Mã dự án'], ['name', 'Tên dự án'], ['sponsor', 'Nhà tài trợ'], ['managingUnit', 'Đơn vị quản lý'], ['budgetLabel', 'Tổng kinh phí'], ['statusLabel', 'Trạng thái']],
    rows: [
      { code: 'INT-2026-01', name: 'Trao đổi học thuật Việt Nam – Nhật Bản', sponsor: 'JASSO', managingUnit: 'Khoa Quản trị kinh doanh', budgetLabel: '1.250.000.000 VND', status: 'IN_PROGRESS', statusLabel: 'Đang thực hiện', startDate: '2026-02-15' },
      { code: 'INT-2026-03', name: 'Đổi mới sáng tạo và khởi nghiệp sinh viên', sponsor: 'Mekong Innovation Fund', managingUnit: 'Trung tâm hỗ trợ sinh viên', budgetLabel: '860.000.000 VND', status: 'APPROVED', statusLabel: 'Phê duyệt', startDate: '2026-04-01' },
      { code: 'INT-2025-08', name: 'Nghiên cứu chuỗi cung ứng bền vững', sponsor: 'DAAD', managingUnit: 'Khoa Kinh doanh quốc tế', budgetLabel: '2.100.000.000 VND', status: 'COMPLETED', statusLabel: 'Hoàn thành', startDate: '2025-01-10' },
      { code: 'INT-2026-06', name: 'Chương trình kết nối doanh nghiệp ASEAN', sponsor: 'ASEAN Foundation', managingUnit: 'Phòng KH&HTQT', budgetLabel: '540.000.000 VND', status: 'PROPOSED', statusLabel: 'Đề xuất', startDate: '2026-09-20' },
    ],
  },
  documents: {
    title: 'Công văn & văn bản', subtitle: 'Danh sách công văn đi và tài liệu final được lưu trữ.', dateLabel: 'Ngày văn bản', statusLabel: 'Trạng thái lưu trữ', statusOptions: [['ACTIVE', 'Đang sử dụng'], ['ARCHIVED', 'Đã lưu trữ']], dateKey: 'documentDate',
    columns: [['reference', 'Số hiệu'], ['name', 'Tên văn bản'], ['type', 'Loại'], ['signer', 'Người ký'], ['documentDate', 'Ngày văn bản'], ['statusLabel', 'Trạng thái']],
    rows: [
      { reference: 'DUE-HTQT-2026-042', name: 'Công văn mời đoàn chuyên gia Sakura', type: 'Công văn đi', signer: 'PGS. Nguyễn Văn An', documentDate: '2026-10-20', status: 'ACTIVE', statusLabel: 'Đang sử dụng' },
      { reference: 'MOU-2026-018', name: 'Biên bản ghi nhớ hợp tác Sakura', type: 'MOU', signer: 'PGS. Nguyễn Văn An', documentDate: '2026-09-14', status: 'ACTIVE', statusLabel: 'Đang sử dụng' },
      { reference: 'DUE-HTQT-2025-088', name: 'Công văn trao đổi chương trình học thuật', type: 'Công văn đi', signer: 'TS. Trần Thu Hà', documentDate: '2025-08-28', status: 'ARCHIVED', statusLabel: 'Đã lưu trữ' },
      { reference: 'MOA-2026-005', name: 'Thỏa thuận trao đổi học thuật Hanseong', type: 'MOA', signer: 'PGS. Lê Minh Đức', documentDate: '2026-05-17', status: 'ACTIVE', statusLabel: 'Đang sử dụng' },
    ],
  },
};

const csvCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;

export default function ReportsPage() {
  const [reportKey, setReportKey] = useState('partners');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const definition = reportDefinitions[reportKey];

  const rows = useMemo(() => definition.rows.filter((row) => {
    const date = row[definition.dateKey] || '';
    const text = Object.values(row).join(' ').toLocaleLowerCase('vi');
    return (!from || date >= from) && (!to || date <= to) && (!status || row.status === status) && text.includes(query.trim().toLocaleLowerCase('vi'));
  }), [definition, from, to, status, query]);

  function changeReport(event) {
    setReportKey(event.target.value);
    setStatus('');
    setQuery('');
    setNotice('');
  }

  function exportCsv() {
    const header = definition.columns.map(([, label]) => csvCell(label)).join(',');
    const body = rows.map((row) => definition.columns.map(([key]) => csvCell(row[key])).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${header}\r\n${body}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `bao-cao-${reportKey}-demo.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice('Đã tải bản CSV mẫu. Có thể mở tệp bằng Excel.');
  }

  function printReport() {
    setNotice('Trong hộp thoại in, chọn “Lưu dưới dạng PDF” để lưu báo cáo xem trước.');
    window.setTimeout(() => window.print(), 80);
  }

  return <section className="reports-page">
    <header className="partners-heading reports-heading">
      <div><p className="partners-eyebrow">THỐNG KÊ &amp; TỔNG HỢP</p><h1>Báo cáo</h1><p className="partners-subtitle">Tạo bản xem trước báo cáo từ các tiêu chí đã chọn.</p></div>
      <span className="reports-demo-chip"><i />Bản trình diễn</span>
    </header>

    <div className="reports-demo-note"><span aria-hidden="true">ⓘ</span><span><strong>Dữ liệu minh họa.</strong> Báo cáo hiện được tạo từ dữ liệu mẫu phía trình duyệt, chưa truy vấn CSDL.</span></div>
    {notice && <div className="partner-success reports-notice" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}

    <section className="reports-filter-card" aria-labelledby="report-filter-title">
      <div className="reports-filter-title"><span className="reports-filter-icon" aria-hidden="true">☷</span><div><h2 id="report-filter-title">Thiết lập báo cáo</h2><p>Chọn nội dung và điều kiện lọc cho bản xem trước.</p></div></div>
      <div className="reports-filter-grid">
        <label className="reports-field reports-field-wide"><span>Loại báo cáo</span><select value={reportKey} onChange={changeReport}><option value="partners">Danh sách đối tác</option><option value="agreements">Thỏa thuận hợp tác</option><option value="projects">Dự án quốc tế</option><option value="documents">Công văn &amp; văn bản</option></select></label>
        <label className="reports-field"><span>Từ ngày · {definition.dateLabel.toLocaleLowerCase('vi')}</span><input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label className="reports-field"><span>Đến ngày · {definition.dateLabel.toLocaleLowerCase('vi')}</span><input type="date" min={from || undefined} value={to} onChange={(event) => setTo(event.target.value)} /></label>
        <label className="reports-field"><span>{definition.statusLabel}</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Tất cả</option>{definition.statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="reports-field reports-field-search"><span>Tìm trong kết quả</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập từ khóa..." /></label>
      </div>
      <div className="reports-filter-footer"><span>Điều kiện lọc được áp dụng tức thì cho dữ liệu xem trước.</span><button type="button" className="reports-reset-button" onClick={() => { setFrom(''); setTo(''); setStatus(''); setQuery(''); }}>Đặt lại bộ lọc</button></div>
    </section>

    <section className="reports-preview" aria-labelledby="report-preview-title">
      <header className="reports-preview-heading"><div><p className="partners-eyebrow">BẢN XEM TRƯỚC</p><h2 id="report-preview-title">{definition.title}</h2><p>{definition.subtitle}</p></div><div className="reports-export-actions"><button type="button" className="reports-export-secondary" onClick={printReport}><span aria-hidden="true">⎙</span> In / lưu PDF</button><button type="button" className="reports-export-primary" onClick={exportCsv}><span aria-hidden="true">↓</span> Tải CSV</button></div></header>
      <div className="reports-preview-meta"><span><strong>{rows.length}</strong> bản ghi</span><span>Ngày tạo: {new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())}</span><span className="reports-preview-draft">BẢN NHÁP</span></div>
      <div className="reports-table-wrap">{rows.length ? <table className="reports-table"><thead><tr>{definition.columns.map(([key, label]) => <th key={key}>{label}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={`${reportKey}-${index}`}>{definition.columns.map(([key]) => <td key={key}>{key.toLowerCase().includes('date') || key === 'updatedAt' || key === 'startDate' || key === 'expiresAt' ? (row[key] ? new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(`${row[key]}T00:00:00`)) : '—') : key === 'statusLabel' ? <span className={`reports-status reports-status-${row.status.toLowerCase().replaceAll('_', '-')}`}>{row[key]}</span> : row[key] || '—'}</td>)}</tr>)}</tbody></table> : <div className="reports-empty"><span aria-hidden="true">⌕</span><strong>Không có dữ liệu phù hợp</strong><p>Hãy điều chỉnh thời gian, trạng thái hoặc từ khóa tìm kiếm.</p></div>}</div>
      <footer className="reports-preview-footer"><span>Bản xem trước gồm {rows.length} dòng dữ liệu mẫu.</span><span>Định dạng CSV tương thích với Microsoft Excel</span></footer>
    </section>
    <footer className="reports-prototype-footnote">Khi kết nối backend, dữ liệu và chức năng xuất báo cáo sẽ sử dụng kết quả API theo quyền của tài khoản.</footer>
  </section>;
}
