import { useMemo, useState } from 'react';
import ConfirmDialog from '../components/common/ConfirmDialog';

const initialModules = [
  { code: 'PARTNERS_AGREEMENTS', name: 'Đối tác & thỏa thuận', description: 'Hồ sơ đối tác, MOU/MOA, cuộc họp và cảnh báo thời hạn.', icon: 'ĐT', tone: 'blue', enabled: true, phase: 'Giai đoạn 1' },
  { code: 'DOCUMENTS', name: 'Công văn & kho văn bản', description: 'Quản lý công văn đi và lưu trữ tập trung các bản final.', icon: 'VB', tone: 'teal', enabled: true, phase: 'Giai đoạn 1' },
  { code: 'PROJECTS', name: 'Dự án quốc tế', description: 'Hồ sơ dự án, đối tác tham gia và trạng thái thực hiện.', icon: 'DA', tone: 'violet', enabled: true, phase: 'Giai đoạn 1' },
  { code: 'ADMIN_AUDIT', name: 'Quản trị & nhật ký thao tác', description: 'Quản lý tài khoản, phân quyền và tra cứu lịch sử thao tác.', icon: 'QT', tone: 'amber', enabled: true, phase: 'Giai đoạn 1' },
  { code: 'DASHBOARD_REPORT', name: 'Dashboard & báo cáo', description: 'Thống kê tổng quan, tìm kiếm và xuất báo cáo.', icon: 'TK', tone: 'green', enabled: true, phase: 'Giai đoạn 1' },
];

export default function AdminPage() {
  const [modules, setModules] = useState(initialModules);
  const [pending, setPending] = useState(null);
  const [notice, setNotice] = useState('');
  const enabledCount = useMemo(() => modules.filter((module) => module.enabled).length, [modules]);

  function requestToggle(module) {
    setNotice('');
    setPending({ ...module, nextEnabled: !module.enabled });
  }

  function confirmToggle() {
    if (!pending) return;
    setModules((current) => current.map((module) => module.code === pending.code ? { ...module, enabled: pending.nextEnabled } : module));
    setNotice(`Đã ${pending.nextEnabled ? 'bật' : 'tắt'} phân hệ “${pending.name}” trong phiên trình diễn.`);
    setPending(null);
  }

  return <section className="modules-page">
    <header className="partners-heading modules-heading">
      <div><p className="partners-eyebrow">QUẢN TRỊ HỆ THỐNG</p><h1>Cấu hình phân hệ</h1><p className="partners-subtitle">Bật hoặc tắt các khu vực chức năng đang hiển thị trong hệ thống.</p></div>
      <div className="modules-summary"><span className="modules-summary-icon" aria-hidden="true">▦</span><span><strong>{enabledCount} / {modules.length}</strong><small>phân hệ đang bật</small></span></div>
    </header>

    <div className="modules-prototype-note"><span aria-hidden="true">ⓘ</span><span><strong>Chế độ trình diễn.</strong> Thay đổi bên dưới chỉ có hiệu lực trong phiên hiện tại, chưa được lưu vào CSDL hoặc ảnh hưởng đến người dùng khác.</span></div>
    {notice && <div className="partner-success" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}

    <div className="modules-section-heading"><div><h2>Các phân hệ</h2><p>Trạng thái hiện tại và phạm vi chức năng của từng phân hệ.</p></div><span className="modules-phase-legend"><i />Core MVP</span></div>

    <div className="modules-list">{modules.map((module) => <article className={`module-card ${module.enabled ? '' : 'is-disabled'}`} key={module.code}>
      <div className={`module-icon ${module.tone}`} aria-hidden="true">{module.icon}</div>
      <div className="module-info"><div className="module-title-row"><h3>{module.name}</h3><span className="module-phase">{module.phase}</span></div><p>{module.description}</p><small className="module-code">Mã phân hệ: {module.code}</small></div>
      <div className="module-control"><span className={`module-state ${module.enabled ? 'on' : 'off'}`}><i />{module.enabled ? 'Đang hoạt động' : 'Đã tắt'}</span><button type="button" className={`module-switch ${module.enabled ? 'on' : ''}`} role="switch" aria-checked={module.enabled} aria-label={`${module.enabled ? 'Tắt' : 'Bật'} ${module.name}`} onClick={() => requestToggle(module)}><span /></button></div>
    </article>)}</div>

    <div className="modules-footnote"><span aria-hidden="true">⌁</span><span>Khi nối backend, trạng thái phân hệ sẽ được tải và lưu theo cấu hình hệ thống. Backend cần kiểm tra quyền Admin và ghi nhận thay đổi vào nhật ký thao tác.</span></div>

    <ConfirmDialog open={Boolean(pending)} title={pending?.nextEnabled ? 'Bật phân hệ?' : 'Tắt phân hệ?'} onCancel={() => setPending(null)} onConfirm={confirmToggle}>
      {pending?.nextEnabled ? <>Bạn muốn bật phân hệ <strong>{pending?.name}</strong> trong phiên trình diễn?</> : <>Tắt phân hệ <strong>{pending?.name}</strong>? Khu vực này sẽ được đánh dấu không hoạt động trong phiên trình diễn.</>}
    </ConfirmDialog>
  </section>;
}
