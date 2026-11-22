import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Pagination from '../components/common/Pagination';
import agreementsApi from '../features/partners/agreementsApi';
import { agreementStatus, normalizeAgreement } from '../features/partners/agreementUtils';
import formatDate from '../utils/formatDate';

const PAGE_SIZE = 8;
const errorMessage = (error) => error?.response?.data?.message || error?.response?.data?.detail || error?.message || 'Không thể thực hiện thao tác. Vui lòng thử lại.';

export default function AgreementsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const partnerIdFilter = searchParams.get('partnerId') || '';

  useEffect(() => {
    let active = true;
    setLoading(true);
    agreementsApi.list().then((result) => {
      const rows = Array.isArray(result) ? result : result?.items || result?.content || [];
      if (active) setItems(rows.map(normalizeAgreement));
    }).catch((err) => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => { if (location.state?.agreementSaved) setNotice('Đã lưu thỏa thuận.'); }, [location.state]);

  const filtered = useMemo(() => items.filter((item) => {
    const term = query.trim().toLocaleLowerCase('vi');
    const searchable = `${item.partnerName} ${item.referenceNumber} ${item.agreementType} ${item.signatoryPartner}`.toLocaleLowerCase('vi');
    const computed = agreementStatus(item).code;
    return searchable.includes(term) && (!partnerIdFilter || (item.partnerIds || [item.partnerId]).some((partnerId) => String(partnerId) === partnerIdFilter)) && (!type || item.agreementType === type) && (!status || computed === status);
  }), [items, query, type, status, partnerIdFilter]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const changeFilter = (setter) => (event) => { setter(event.target.value); setPage(1); };

  async function softDelete() {
    if (!pendingDelete) return;
    try {
      await agreementsApi.remove(pendingDelete.id);
      setItems((current) => current.filter((item) => String(item.id) !== String(pendingDelete.id)));
      setNotice('Đã chuyển thỏa thuận vào danh sách đã xóa.');
    } catch (err) { setError(`Không thể xóa thỏa thuận: ${errorMessage(err)}`); }
    finally { setPendingDelete(null); }
  }

  return <section className="agreements-page">
    <header className="partners-heading"><div><p className="partners-eyebrow">HỢP TÁC QUỐC TẾ</p><h1>Thỏa thuận MOU / MOA</h1><p className="partners-subtitle">Theo dõi hiệu lực, đối tác và bản final của từng thỏa thuận.</p></div><Link className="partner-primary-button" to="/agreements/new"><span aria-hidden="true">＋</span> Thêm thỏa thuận</Link></header>
    <div className="agreement-rules-note"><span aria-hidden="true">◷</span><span>Cảnh báo được tính tự động từ ngày hết hạn: trong 90 ngày, 60 ngày và 30 ngày. Thỏa thuận đã chấm dứt không còn phát sinh cảnh báo.</span></div>
    {error && <div className="partner-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Đóng">×</button></div>}
    {notice && <div className="partner-success" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}

    <div className="agreement-filter-panel">
      <label className="partner-search"><span aria-hidden="true">⌕</span><input value={query} onChange={changeFilter(setQuery)} placeholder="Tìm đối tác, số hiệu, người ký..." aria-label="Tìm thỏa thuận" /></label>
      <label className="partner-select"><span>Loại thỏa thuận</span><select value={type} onChange={changeFilter(setType)}><option value="">Tất cả loại</option><option value="MOU">MOU</option><option value="MOA">MOA</option><option value="AGREEMENT">Agreement</option></select></label>
      <label className="partner-select"><span>Tình trạng</span><select value={status} onChange={changeFilter(setStatus)}><option value="">Tất cả tình trạng</option><option value="ACTIVE">Còn hiệu lực</option><option value="EXPIRING">Sắp hết hạn</option><option value="EXPIRED">Đã hết hạn</option><option value="TERMINATED">Đã chấm dứt</option></select></label>
      <span className="partner-result-count">{filtered.length} thỏa thuận</span>
    </div>

    <div className="partner-table-card agreement-table-card">
      {loading ? <div className="partner-loading" role="status">Đang tải danh sách thỏa thuận…</div> : visible.length ? <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>ĐỐI TÁC / SỐ HIỆU</th><th>LOẠI</th><th>NGÀY HIỆU LỰC</th><th>NGÀY HẾT HẠN</th><th>TÌNH TRẠNG</th><th>BẢN FINAL</th><th><span className="visually-hidden">Thao tác</span></th></tr></thead><tbody>{visible.map((item) => {
        const expiry = agreementStatus(item);
        const className = expiry.code === 'EXPIRED' ? 'expired' : expiry.code === 'TERMINATED' ? 'terminated' : expiry.code === 'EXPIRING' ? 'expiring' : 'active';
        return <tr key={item.id}><td><Link className="agreement-partner-link" to={item.partnerId ? `/partners/${item.partnerId}` : '/partners'}>{item.partnerName || 'Chưa gán đối tác'}</Link><small>{item.referenceNumber}</small></td><td><span className="agreement-type-chip">{item.agreementType || '—'}</span></td><td>{formatDate(item.effectiveDate)}</td><td>{formatDate(item.expirationDate)}</td><td><span className={`agreement-status-pill ${className}`}><i />{expiry.label}{expiry.days != null && expiry.days >= 0 && expiry.days <= 90 ? ` · Mức ${expiry.level} ngày · còn ${expiry.days} ngày` : ''}</span></td><td>{item.documentId ? <Link className="agreement-file-link" to="/documents">Xem trong kho</Link> : <span className="agreement-no-file">Chưa liên kết</span>}</td><td><div className="partner-row-actions"><button type="button" onClick={() => navigate(`/agreements/${item.id}/edit`)} aria-label={`Sửa ${item.referenceNumber}`} title="Chỉnh sửa">✎</button><button type="button" onClick={() => setPendingDelete(item)} aria-label={`Xóa ${item.referenceNumber}`} title="Xóa mềm">⌫</button></div></td></tr>;
      })}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">▤</span><h2>{items.length ? 'Không tìm thấy thỏa thuận' : 'Chưa có thỏa thuận nào'}</h2><p>{items.length ? 'Thử thay đổi từ khóa hoặc bộ lọc.' : 'Thêm MOU/MOA đầu tiên để bắt đầu theo dõi hiệu lực.'}</p>{!items.length && <Link className="partner-primary-button" to="/agreements/new">＋ Thêm thỏa thuận</Link>}</div>}
      {!loading && filtered.length > 0 && <div className="partner-table-footer"><span>Hiển thị {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} trong {filtered.length} thỏa thuận</span><Pagination page={page} pageCount={pageCount} onChange={setPage} /></div>}
    </div>
    <ConfirmDialog open={Boolean(pendingDelete)} title="Xóa mềm thỏa thuận?" onCancel={() => setPendingDelete(null)} onConfirm={softDelete}>Thỏa thuận <strong>{pendingDelete?.referenceNumber}</strong> sẽ được ẩn khỏi danh sách và thống kê mặc định. Đây là thao tác xóa mềm.</ConfirmDialog>
  </section>;
}
