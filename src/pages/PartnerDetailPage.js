import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { TrashIcon } from '../components/common/ActionIcons';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Spinner from '../components/common/Spinner';
import StatusBadge from '../components/common/StatusBadge';
import agreementsApi from '../features/partners/agreementsApi';
import { agreementStatus, normalizeAgreement } from '../features/partners/agreementUtils';
import partnersApi from '../features/partners/partnersApi';
import formatDate from '../utils/formatDate';
import PartnerDelegationsPanel from '../components/partners/PartnerDelegationsPanel';
import PartnerInteractionsPanel from '../components/partners/PartnerInteractionsPanel';
import PartnerTimeline from '../components/partners/PartnerTimeline';
import countryName from '../utils/countryName';

export default function PartnerDetailPage() {
  const { id } = useParams();
  const [partner, setPartner] = useState(null);
  const [agreements, setAgreements] = useState([]);
  const [error, setError] = useState('');
  const [agreementsError, setAgreementsError] = useState('');
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [notice, setNotice] = useState('');
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    let active = true;
    setLoading(true);
    partnersApi.get(id).then((data) => { if (active) setPartner(data); })
      .catch(() => { if (active) setError('Không tải được hồ sơ đối tác.'); })
      .finally(() => { if (active) setLoading(false); });
    agreementsApi.list({ partnerId: id }).then((result) => {
      const rows = Array.isArray(result) ? result : result?.items || result?.content || [];
      if (active) setAgreements(rows.map(normalizeAgreement));
    }).catch(() => { if (active) setAgreementsError('Không tải được danh sách thỏa thuận.'); });
    return () => { active = false; };
  }, [id]);

  async function softDeleteAgreement() {
    if (!pendingDelete) return;
    try {
      await agreementsApi.remove(pendingDelete.id);
      setAgreements((current) => current.filter((item) => String(item.id) !== String(pendingDelete.id)));
      setNotice('Đã chuyển thỏa thuận vào danh sách đã xóa.');
    } catch (error) { setAgreementsError(error?.response?.data?.message || error?.message || 'Không thể xóa mềm thỏa thuận.'); }
    finally { setPendingDelete(null); }
  }

  if (loading) return <section className="partner-form-page"><Spinner /></section>;
  if (error) return <section className="partner-form-page"><Link className="partner-back-link" to="/partners">← Danh sách đối tác</Link><div className="partner-alert" role="alert">{error}</div></section>;
  const name = partner.name || partner.partnerName || partner.partner_name;
  const partnerCountry = partner.country || partner.countryName || partner.country_name || partner.countryCode || partner.country_code || '';

  return <article className="partner-form-page partner-detail-page">
    <Link className="partner-back-link" to="/partners">← Danh sách đối tác</Link>
    <div className="partners-heading"><div><h1>{name}</h1><StatusBadge status={partner.status} /></div><Link className="partner-primary-button" to={`/partners/${id}/edit`}>Chỉnh sửa hồ sơ</Link></div>
    <div className="partner-detail-tabs" role="tablist" aria-label="Thông tin đối tác">
      <button type="button" role="tab" aria-selected={activeTab === 'profile'} className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}>Hồ sơ chung</button>
      <button type="button" role="tab" aria-selected={activeTab === 'agreements'} className={activeTab === 'agreements' ? 'active' : ''} onClick={() => setActiveTab('agreements')}>Văn bản MOU/MOA</button>
      <button type="button" role="tab" aria-selected={activeTab === 'interactions'} className={activeTab === 'interactions' ? 'active' : ''} onClick={() => setActiveTab('interactions')}>Cuộc họp / làm việc</button>
      <button type="button" role="tab" aria-selected={activeTab === 'delegations'} className={activeTab === 'delegations' ? 'active' : ''} onClick={() => setActiveTab('delegations')}>Đoàn khách đến</button>
      <button type="button" role="tab" aria-selected={activeTab === 'timeline'} className={activeTab === 'timeline' ? 'active' : ''} onClick={() => setActiveTab('timeline')}>Lịch sử hợp tác</button>
    </div>
    <div className="partner-form-card">
      {activeTab === 'profile' && <>
        <div className="partner-form-section"><h2>Thông tin chung</h2><p>Loại: {partner.partnerType || partner.partner_type || partner.type || 'Chưa cập nhật'} · Quốc gia: {countryName(partner.country || partner.countryName || partner.country_name || partner.countryCode || partner.country_code)}</p><p>Địa chỉ: {partner.address || 'Chưa có địa chỉ'}</p><p>Website: {partner.website || 'Chưa có website'}</p></div>
        <div className="partner-form-section"><h2>Thông tin liên hệ</h2><p>Người liên hệ: {partner.contactPerson || partner.contact_person || 'Chưa cập nhật'}</p><p>Email: {partner.contactEmail || partner.contact_email || 'Chưa cập nhật'}</p><p>Lĩnh vực hợp tác: {partner.cooperationArea || partner.cooperation_area || 'Chưa cập nhật'}</p></div>
      </>}
      {activeTab === 'agreements' && <div className="partner-form-section partner-agreements-section">
        <header className="partner-agreements-heading"><div><h2>MOU / MOA</h2><p>Các thỏa thuận đã ghi nhận cho đối tác này.</p></div><Link className="partner-primary-button" to={`/agreements/new?partnerId=${id}`}>＋ Thêm thỏa thuận</Link></header>
        {notice && <div className="partner-success" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}
        {agreementsError && <div className="partner-alert" role="alert">{agreementsError}</div>}
        {agreements.length ? <div className="partner-table-scroll"><table className="partner-table partner-agreements-table"><thead><tr><th>SỐ HIỆU</th><th>LOẠI</th><th>NGÀY HẾT HẠN</th><th>TÌNH TRẠNG</th><th><span className="visually-hidden">Thao tác</span></th></tr></thead><tbody>{agreements.map((item) => {
          const status = agreementStatus(item);
          const tone = status.code === 'EXPIRED' ? 'expired' : status.code === 'TERMINATED' ? 'terminated' : status.code === 'EXPIRING' ? 'expiring' : 'active';
          return <tr key={item.id}><td><strong>{item.referenceNumber}</strong></td><td>{item.agreementType}</td><td>{formatDate(item.expirationDate)}</td><td><span className={`agreement-status-pill ${tone}`}><i />{status.label}{status.days != null && status.days >= 0 && status.days <= 90 ? ` · Mức ${status.level} ngày · còn ${status.days} ngày` : ''}</span></td><td><div className="partner-row-actions"><Link to={`/agreements/${item.id}/edit`} aria-label={`Sửa ${item.referenceNumber}`} title="Chỉnh sửa">✎</Link><button type="button" onClick={() => setPendingDelete(item)} aria-label={`Xóa ${item.referenceNumber}`} title="Xóa mềm"><TrashIcon /></button></div></td></tr>;
        })}</tbody></table></div> : <div className="partner-empty partner-agreement-empty"><span aria-hidden="true">▤</span><h2>Chưa có thỏa thuận</h2><p>Thêm MOU/MOA để theo dõi thời hạn và tài liệu liên quan.</p><Link className="partner-secondary-button" to={`/agreements/new?partnerId=${id}`}>Thêm thỏa thuận</Link></div>}
        <Link className="agreement-view-all" to={`/agreements?partnerId=${id}`}>Mở danh sách thỏa thuận →</Link>
      </div>}
      {activeTab === 'interactions' && <div className="partner-form-section"><PartnerInteractionsPanel partnerId={id} /></div>}
      {activeTab === 'delegations' && <div className="partner-form-section"><PartnerDelegationsPanel partnerId={id} partnerName={name} partnerCountry={partnerCountry} /></div>}
      {activeTab === 'timeline' && <div className="partner-form-section"><PartnerTimeline partnerId={id} /></div>}
    </div>
    <ConfirmDialog open={Boolean(pendingDelete)} title="Xóa mềm thỏa thuận?" onCancel={() => setPendingDelete(null)} onConfirm={softDeleteAgreement}>Thỏa thuận <strong>{pendingDelete?.referenceNumber}</strong> sẽ được ẩn khỏi danh sách và thống kê mặc định.</ConfirmDialog>
  </article>;
}
