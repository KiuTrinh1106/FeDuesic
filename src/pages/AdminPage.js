import { useEffect, useState } from 'react';
import ConfirmDialog from '../components/common/ConfirmDialog';
import systemModulesApi from '../features/admin/systemModulesApi';
import formatDate from '../utils/formatDate';

const descriptions = {
  PARTNER_AGREEMENT: 'Hồ sơ đối tác, MOU/MOA, cuộc họp và cảnh báo thời hạn.',
  DOCUMENT_MGMT: 'Quản lý công văn đi và lưu trữ tập trung các bản final.',
  PROJECT_FUNDING: 'Hồ sơ dự án, đối tác tham gia và trạng thái thực hiện.',
  ADMIN_RBAC_AUDIT: 'Quản lý tài khoản, phân quyền và tra cứu lịch sử thao tác.',
  DASHBOARD_REPORT: 'Thống kê tổng quan, tìm kiếm và xuất báo cáo.',
};
const errorMessage = (error) => error?.response?.data?.message || error?.message || 'Không thể thực hiện thao tác.';
const serializeConfig = (config) => JSON.stringify(config ?? null, null, 2);

export default function AdminPage() {
  const [modules, setModules] = useState([]);
  const [pending, setPending] = useState(null);
  const [editingConfigCode, setEditingConfigCode] = useState('');
  const [configText, setConfigText] = useState('');
  const [configError, setConfigError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingCode, setSavingCode] = useState('');

  async function loadModules() {
    const rows = await systemModulesApi.list();
    setModules(rows);
  }

  useEffect(() => {
    let active = true;
    systemModulesApi.list()
      .then((rows) => { if (active) setModules(rows); })
      .catch((err) => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function requestToggle(module) {
    setNotice('');
    setError('');
    setPending({ ...module, nextEnabled: !module.isEnabled });
  }

  async function confirmToggle() {
    if (!pending) return;
    setSavingCode(pending.moduleCode);
    setError('');
    try {
      await systemModulesApi.setEnabled(pending.moduleCode, pending.nextEnabled);
      await loadModules();
      setNotice(`Đã ${pending.nextEnabled ? 'bật' : 'tắt'} phân hệ “${pending.moduleName}”.`);
      setPending(null);
    } catch (err) {
      setError(errorMessage(err));
      setPending(null);
    }
    finally { setSavingCode(''); }
  }

  function openConfigEditor(module) {
    setEditingConfigCode(module.moduleCode);
    setConfigText(serializeConfig(module.configJson));
    setConfigError('');
    setError('');
    setNotice('');
  }

  async function saveConfig(event, module) {
    event.preventDefault();
    let configJson;
    try { configJson = JSON.parse(configText); } catch (err) {
      setConfigError(`JSON không hợp lệ: ${err.message}`);
      return;
    }

    setSavingCode(module.moduleCode);
    setConfigError('');
    setError('');
    try {
      await systemModulesApi.updateConfig(module.moduleCode, configJson);
      await loadModules();
      setEditingConfigCode('');
      setNotice(`Đã lưu cấu hình phân hệ “${module.moduleName}”.`);
    } catch (err) { setError(errorMessage(err)); }
    finally { setSavingCode(''); }
  }

  return <section className="modules-page">
    <header className="partners-heading modules-heading">
      <div><h1>Cấu hình phân hệ</h1></div>
    </header>

    <p className="modules-prototype-note">Trạng thái và cấu hình được lưu trong hệ thống.</p>
    {error && <div className="partner-alert" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Đóng">×</button></div>}
    {notice && <div className="partner-success" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}
    {loading ? <div className="partner-loading" role="status">Đang tải cấu hình phân hệ…</div> : modules.length ? <div className="modules-list">{modules.map((module) => <article className={`module-card ${module.isEnabled ? '' : 'is-disabled'} ${editingConfigCode === module.moduleCode ? 'is-editing-config' : ''}`} key={module.moduleCode}>
      <div className="module-info">
        <h3>{module.moduleName}</h3>
        <p>{descriptions[module.moduleCode] || `Mã phân hệ: ${module.moduleCode}`}</p>
        {module.updatedAt && <small>Cập nhật: {formatDate(module.updatedAt, { dateStyle: 'medium', timeStyle: 'short' })}</small>}
      </div>
      <div className="module-control">
        <button type="button" className="module-config-button" disabled={Boolean(savingCode)} onClick={() => openConfigEditor(module)}>{editingConfigCode === module.moduleCode ? 'Đang chỉnh sửa' : 'Sửa cấu hình JSON'}</button>
        <span className={`module-state ${module.isEnabled ? 'on' : 'off'}`}><i />{module.isEnabled ? 'Đang hoạt động' : 'Đã tắt'}</span>
        <button type="button" className={`module-switch ${module.isEnabled ? 'on' : ''}`} role="switch" aria-checked={module.isEnabled} aria-label={`${module.isEnabled ? 'Tắt' : 'Bật'} ${module.moduleName}`} disabled={Boolean(savingCode)} onClick={() => requestToggle(module)}><span /></button>
      </div>
      {editingConfigCode === module.moduleCode && <form className="module-config-editor" onSubmit={(event) => saveConfig(event, module)}>
        <label htmlFor={`module-config-${module.moduleCode}`}>Cấu hình JSON</label>
        <textarea id={`module-config-${module.moduleCode}`} aria-label={`Cấu hình JSON ${module.moduleName}`} spellCheck="false" rows={8} value={configText} onChange={(event) => { setConfigText(event.target.value); setConfigError(''); }} />
        {configError && <p className="module-config-error" role="alert">{configError}</p>}
        <div className="module-config-actions">
          <button type="button" className="partner-secondary-button" disabled={Boolean(savingCode)} onClick={() => { setEditingConfigCode(''); setConfigError(''); }}>Hủy</button>
          <button type="submit" className="partner-primary-button" disabled={Boolean(savingCode)}>{savingCode === module.moduleCode ? 'Đang lưu…' : 'Lưu cấu hình'}</button>
        </div>
      </form>}
    </article>)}</div> : error ? null : <div className="partner-empty"><span aria-hidden="true">⚙</span><h2>Chưa có phân hệ</h2><p>Không tìm thấy bản ghi nào trong system_modules.</p></div>}

    <ConfirmDialog open={Boolean(pending)} title={pending?.nextEnabled ? 'Bật phân hệ?' : 'Tắt phân hệ?'} onCancel={() => setPending(null)} onConfirm={confirmToggle}>
      {pending?.nextEnabled ? <>Bật phân hệ <strong>{pending?.moduleName}</strong>?</> : <>Tắt phân hệ <strong>{pending?.moduleName}</strong>? Khu vực này sẽ được đánh dấu không hoạt động.</>}
    </ConfirmDialog>
  </section>;
}
