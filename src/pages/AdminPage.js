import { useState } from 'react';
import ConfirmDialog from '../components/common/ConfirmDialog';

const initialModules = [
  { code: 'PARTNERS_AGREEMENTS', name: 'Đối tác & thỏa thuận', description: 'Hồ sơ đối tác, MOU/MOA, cuộc họp và cảnh báo thời hạn.', enabled: true },
  { code: 'DOCUMENTS', name: 'Công văn & kho văn bản', description: 'Quản lý công văn đi và lưu trữ tập trung các bản final.', enabled: true },
  { code: 'PROJECTS', name: 'Dự án quốc tế', description: 'Hồ sơ dự án, đối tác tham gia và trạng thái thực hiện.', enabled: true },
  { code: 'ADMIN_AUDIT', name: 'Quản trị & nhật ký thao tác', description: 'Quản lý tài khoản, phân quyền và tra cứu lịch sử thao tác.', enabled: true },
  { code: 'DASHBOARD_REPORT', name: 'Dashboard & báo cáo', description: 'Thống kê tổng quan, tìm kiếm và xuất báo cáo.', enabled: true },
];

export default function AdminPage() {
  const [modules, setModules] = useState(initialModules);
  const [pending, setPending] = useState(null);
  const [notice, setNotice] = useState('');
  function requestToggle(module) {
    setNotice('');
    setPending({ ...module, nextEnabled: !module.enabled });
  }

  function confirmToggle() {
    if (!pending) return;
    setModules((current) => current.map((module) => module.code === pending.code ? { ...module, enabled: pending.nextEnabled } : module));
    setNotice(`Đã ${pending.nextEnabled ? 'bật' : 'tắt'} phân hệ “${pending.name}”.`);
    setPending(null);
  }

  return <section className="modules-page">
    <header className="partners-heading modules-heading">
      <div><h1>Cấu hình phân hệ</h1></div>
    </header>

    <p className="modules-prototype-note">Thay đổi hiện chỉ áp dụng trong phiên này.</p>
    {notice && <div className="partner-success" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}

    <div className="modules-list">{modules.map((module) => <article className={`module-card ${module.enabled ? '' : 'is-disabled'}`} key={module.code}>
      <div className="module-info"><h3>{module.name}</h3><p>{module.description}</p></div>
      <div className="module-control"><span className={`module-state ${module.enabled ? 'on' : 'off'}`}><i />{module.enabled ? 'Đang hoạt động' : 'Đã tắt'}</span><button type="button" className={`module-switch ${module.enabled ? 'on' : ''}`} role="switch" aria-checked={module.enabled} aria-label={`${module.enabled ? 'Tắt' : 'Bật'} ${module.name}`} onClick={() => requestToggle(module)}><span /></button></div>
    </article>)}</div>

    <ConfirmDialog open={Boolean(pending)} title={pending?.nextEnabled ? 'Bật phân hệ?' : 'Tắt phân hệ?'} onCancel={() => setPending(null)} onConfirm={confirmToggle}>
      {pending?.nextEnabled ? <>Bật phân hệ <strong>{pending?.name}</strong>?</> : <>Tắt phân hệ <strong>{pending?.name}</strong>? Khu vực này sẽ được đánh dấu không hoạt động.</>}
    </ConfirmDialog>
  </section>;
}
