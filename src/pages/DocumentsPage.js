import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Pagination from '../components/common/Pagination';
import StatusBadge from '../components/common/StatusBadge';
import documentsApi from '../features/documents/documentsApi';

const PAGE_SIZE = 8;
const TYPES = { OUTGOING_DOC: 'Công văn đi', MOU: 'MOU', MOA: 'MOA', AGREEMENT: 'Thỏa thuận', MEETING_MINUTE: 'Biên bản họp', PROJECT_DELIVERABLE: 'Sản phẩm dự án' };
const errorMessage = (error) => error?.response?.data?.message || error?.response?.data?.detail || error?.message || 'Không thể thực hiện thao tác. Vui lòng thử lại.';
const nameOf = (item) => item.fileName || item.file_name || 'Chưa có tên tệp';

export default function DocumentsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [page, setPage] = useState(1);
  const [pendingStatus, setPendingStatus] = useState(null);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    setLoading(true);
    // BE API: GET /documents?status=ACTIVE (default) or ARCHIVED. Here all rows load so filters stay instant.
    documentsApi.list().then((result) => { if (active) setItems(Array.isArray(result) ? result : result?.items || result?.content || []); })
      .catch((err) => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (location.state?.documentSaved) setNotice('Đã lưu tài liệu.'); }, [location.state]);

  const filtered = useMemo(() => items.filter((item) => {
    const fileName = nameOf(item).toLocaleLowerCase('vi');
    const reference = (item.referenceNumber || item.reference_number || '').toLocaleLowerCase('vi');
    const itemStatus = item.status || 'ACTIVE';
    return (status === 'ALL' || itemStatus === status)
      && (!type || (item.docType || item.doc_type) === type)
      && `${fileName} ${reference}`.includes(query.trim().toLocaleLowerCase('vi'));
  }), [items, status, type, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const updateFilter = (setter) => (event) => { setter(event.target.value); setPage(1); };

  async function applyStatus() {
    if (!pendingStatus) return;
    try {
      await documentsApi.setStatus(pendingStatus.item.id, pendingStatus.status);
      setItems((current) => current.map((item) => String(item.id) === String(pendingStatus.item.id) ? { ...item, status: pendingStatus.status } : item));
      setPage(1);
      setNotice(pendingStatus.status === 'ARCHIVED' ? 'Đã lưu trữ tài liệu.' : 'Đã khôi phục tài liệu khỏi kho lưu trữ.');
      setPendingStatus(null);
    } catch (err) { setError(`Không thể cập nhật trạng thái tài liệu: ${errorMessage(err)}`); setPendingStatus(null); }
  }

  return <section className="documents-page">
    <div className="partners-heading"><div><p className="partners-eyebrow">KHO VĂN BẢN TẬP TRUNG</p><h1>Công văn và tài liệu</h1><p className="partners-subtitle">Quản lý bản final, công văn đi và tài liệu hợp tác.</p></div><Link className="partner-primary-button" to="/documents/new"><span aria-hidden="true">＋</span> Thêm tài liệu</Link></div>
    {error && <div className="partner-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Đóng">×</button></div>}
    {notice && <div className="partner-success" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}

    <div className="document-filter-panel">
      <label className="partner-search"><span aria-hidden="true">⌕</span><input value={query} onChange={updateFilter(setQuery)} placeholder="Tìm tên file hoặc số hiệu..." aria-label="Tìm tên file hoặc số hiệu" /></label>
      <label className="partner-select"><span>Loại tài liệu</span><select value={type} onChange={updateFilter(setType)}><option value="">Tất cả loại</option>{Object.entries(TYPES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label className="partner-select"><span>Trạng thái</span><select value={status} onChange={updateFilter(setStatus)}><option value="ACTIVE">Đang sử dụng</option><option value="ARCHIVED">Đã lưu trữ</option><option value="ALL">Tất cả</option></select></label>
      <span className="partner-result-count">{filtered.length} tài liệu</span>
    </div>

    <div className="partner-table-card document-table-card">
      {loading ? <div className="partner-loading" role="status">Đang tải kho tài liệu…</div> : visible.length ? <div className="partner-table-scroll"><table className="partner-table document-table"><thead><tr><th>TÊN TỆP / SỐ HIỆU</th><th>LOẠI</th><th>NGÀY</th><th>NGƯỜI KÝ</th><th>DUNG LƯỢNG</th><th>TRẠNG THÁI</th><th><span className="visually-hidden">Thao tác</span></th></tr></thead><tbody>{visible.map((item) => {
        const fileName = nameOf(item);
        const fileUrl = item.fileUrl || item.file_url || '';
        const docType = item.docType || item.doc_type || '';
        const reference = item.referenceNumber || item.reference_number || '';
        const date = item.documentDate || item.document_date || '';
        const size = item.fileSize ?? item.file_size;
        return <tr key={item.id}><td><div className="document-file-title">{fileUrl.startsWith('http') || fileUrl.startsWith('/') ? <a href={fileUrl} target="_blank" rel="noreferrer">{fileName}</a> : <span>{fileName}</span>}{fileUrl.startsWith('mock-') && <small className="document-mock-tag">Tệp mẫu xem trước</small>}</div><small>{reference || 'Không có số hiệu'}{(item.agreementCount || item.agreement_count) ? ` · Liên kết ${item.agreementCount || item.agreement_count} thỏa thuận` : ''}</small></td><td>{TYPES[docType] || docType || '—'}</td><td>{date || '—'}</td><td>{item.signerName || item.signer_name || '—'}</td><td>{size == null ? '—' : `${(size / 1048576).toFixed(1)} MB`}</td><td><StatusBadge status={item.status === 'ARCHIVED' ? 'Đã lưu trữ' : 'Đang sử dụng'} /></td><td><div className="partner-row-actions"><Link to={`/documents/${item.id}/edit`} aria-label={`Sửa ${fileName}`} title="Chỉnh sửa">✎</Link><button type="button" onClick={() => setPendingStatus({ item, status: item.status === 'ARCHIVED' ? 'ACTIVE' : 'ARCHIVED' })} aria-label={item.status === 'ARCHIVED' ? `Khôi phục ${fileName}` : `Lưu trữ ${fileName}`} title={item.status === 'ARCHIVED' ? 'Khôi phục' : 'Lưu trữ'}>{item.status === 'ARCHIVED' ? '↶' : '▣'}</button></div></td></tr>;
      })}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">▤</span><h2>{items.length ? 'Không tìm thấy tài liệu' : 'Kho văn bản chưa có tài liệu'}</h2><p>{items.length ? 'Thử đổi từ khóa hoặc bộ lọc.' : 'Thêm bản final đầu tiên vào kho văn bản.'}</p>{!items.length && <Link className="partner-primary-button" to="/documents/new">＋ Thêm tài liệu</Link>}</div>}
      {!loading && filtered.length > 0 && <div className="partner-table-footer"><span>Hiển thị {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} trong {filtered.length} tài liệu</span><Pagination page={page} pageCount={pageCount} onChange={setPage} /></div>}
    </div>
    <ConfirmDialog open={Boolean(pendingStatus)} title={pendingStatus?.status === 'ARCHIVED' ? 'Lưu trữ tài liệu?' : 'Khôi phục tài liệu?'} onCancel={() => setPendingStatus(null)} onConfirm={applyStatus}>{pendingStatus?.status === 'ARCHIVED' ? <>Tài liệu <strong>{nameOf(pendingStatus.item)}</strong> sẽ được ẩn khỏi danh sách mặc định. Tài liệu liên kết MOU/MOA vẫn giữ nguyên liên kết.</> : <>Đưa <strong>{nameOf(pendingStatus?.item || {})}</strong> trở lại danh sách đang sử dụng?</>}</ConfirmDialog>
  </section>;
}
