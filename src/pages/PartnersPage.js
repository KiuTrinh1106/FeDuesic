import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { TrashIcon } from '../components/common/ActionIcons';
import partnersApi from '../features/partners/partnersApi';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Pagination from '../components/common/Pagination';
import StatusBadge from '../components/common/StatusBadge';
import countryName from '../utils/countryName';

const PAGE_SIZE = 8;
const RELATIONSHIP = { ACTIVE: 'Đang hợp tác', PAUSED: 'Tạm dừng', ENDED: 'Đã kết thúc' };
const getErrorMessage = (error) => error?.response?.data?.message || error?.response?.data?.detail || error?.message || 'Không thể thực hiện thao tác. Vui lòng thử lại.';

export default function PartnersPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('keyword') || '');
  const [country, setCountry] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');
  const location = useLocation();

  useEffect(() => { if (location.state?.partnerSaved) setNotice('Đã lưu hồ sơ đối tác.'); }, [location.state]);
  useEffect(() => { setQuery(searchParams.get('keyword') || ''); setPage(1); }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    partnersApi.list().then((result) => {
      if (active) setItems(Array.isArray(result) ? result : result?.items || result?.content || []);
    }).catch((err) => { if (active) setError(getErrorMessage(err) || 'Không tải được danh sách đối tác.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const countries = useMemo(() => [...new Set(items.map((item) => { const raw = item.country || item.countryName || item.country_name || item.countryCode || item.country_code; return raw ? countryName(raw) : ''; }).filter(Boolean))].sort(), [items]);
  const filtered = useMemo(() => items.filter((item) => {
    const name = item.name || item.partnerName || item.partner_name || '';
    const rawCountry = item.country || item.countryName || item.country_name || item.countryCode || item.country_code || '';
    const itemCountry = rawCountry ? countryName(rawCountry) : '';
    const itemStatus = item.status || 'ACTIVE';
    return `${name} ${itemCountry}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'))
      && (!country || itemCountry === country) && (!status || itemStatus === status);
  }), [items, query, country, status]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const changeFilter = (setter) => (event) => { setter(event.target.value); setPage(1); };

  async function removePartner() {
    if (!deleting) return;
    try {
      await partnersApi.remove(deleting.id);
      setItems((current) => current.filter((item) => item.id !== deleting.id));
      setNotice('Đã xóa hồ sơ đối tác.');
      setDeleting(null);
    } catch (err) {
      setError(`Không thể xóa “${deleting.name}”: ${getErrorMessage(err)}. Hồ sơ vẫn được giữ nguyên; hãy lưu trữ hoặc chuyển trạng thái nếu đối tác còn dữ liệu liên quan.`);
      setDeleting(null);
    }
  }

  return <section className="partners-page">
    <div className="partners-heading">
      <div><h1>Danh sách đối tác</h1></div>
      <Link className="partner-primary-button" to="/partners/new"><span aria-hidden="true">＋</span> Thêm đối tác</Link>
    </div>

    {error && <div className="partner-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Đóng">×</button></div>}
    {notice && <div className="partner-success" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}

    <div className="partner-filter-panel">
      <label className="partner-search"><span aria-hidden="true">⌕</span><input value={query} onChange={changeFilter(setQuery)} placeholder="Tìm tên đối tác, quốc gia..." aria-label="Tìm tên đối tác hoặc quốc gia" /></label>
      <label className="partner-select"><span>Quốc gia</span><select value={country} onChange={changeFilter(setCountry)}><option value="">Tất cả quốc gia</option>{countries.map((value) => <option key={value} value={value}>{countryName(value)}</option>)}</select></label>
      <label className="partner-select"><span>Trạng thái quan hệ</span><select value={status} onChange={changeFilter(setStatus)}><option value="">Tất cả trạng thái</option>{Object.entries(RELATIONSHIP).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    </div>

    <div className="partner-table-card">
      {loading ? <div className="partner-loading" role="status">Đang tải danh sách đối tác…</div> : visible.length ? <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>MÃ</th><th>TÊN TỔ CHỨC</th><th>QUỐC GIA / KHU VỰC</th><th>LĨNH VỰC HỢP TÁC</th><th>CHUYÊN VIÊN PHỤ TRÁCH</th><th>TRẠNG THÁI</th><th><span className="visually-hidden">Thao tác</span></th></tr></thead><tbody>{visible.map((item) => {
        const name = item.name || item.partnerName || item.partner_name || 'Chưa có tên';
        const itemStatus = item.status || 'ACTIVE';
        const rawCountry = item.country || item.countryName || item.country_name || item.countryCode || item.country_code;
        return <tr key={item.id}><td>{item.id}</td><td><Link className="partner-name-link" to={`/partners/${item.id}`}>{name}</Link></td><td>{rawCountry ? countryName(rawCountry) : '—'}</td><td>{item.cooperationArea || item.cooperation_area || '—'}</td><td>{item.inChargeName || item.inChargeUser?.fullName || item.in_charge_name || '—'}</td><td><StatusBadge status={RELATIONSHIP[itemStatus] || itemStatus} /></td><td><div className="partner-row-actions"><Link to={`/partners/${item.id}/edit`} aria-label={`Sửa ${name}`} title="Chỉnh sửa">✎</Link><button type="button" onClick={() => setDeleting({ id: item.id, name })} aria-label={`Xóa ${name}`} title="Xóa"><TrashIcon /></button></div></td></tr>;
      })}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">⌕</span><h2>{items.length ? 'Không tìm thấy đối tác' : 'Chưa có hồ sơ đối tác'}</h2><p>{items.length ? 'Thử thay đổi từ khóa hoặc bộ lọc.' : 'Thêm đối tác đầu tiên để bắt đầu quản lý hợp tác.'}</p>{!items.length && <Link className="partner-primary-button" to="/partners/new">＋ Thêm đối tác</Link>}</div>}
      {!loading && filtered.length > 0 && <div className="partner-table-footer"><span>Hiển thị {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} trong {filtered.length} đối tác</span><Pagination page={page} pageCount={pageCount} onChange={setPage} /></div>}
    </div>
    <ConfirmDialog open={Boolean(deleting)} title="Xóa hồ sơ đối tác?" onCancel={() => setDeleting(null)} onConfirm={removePartner}>Bạn có chắc muốn xóa <strong>{deleting?.name}</strong>? Hồ sơ có dữ liệu liên quan có thể không xóa được.</ConfirmDialog>
  </section>;
}
