import DataTable from '../../../components/common/DataTable';

const columns = [{ key: 'partnerName', label: 'Đối tác' }, { key: 'agreementType', label: 'Loại thỏa thuận' }, { key: 'endDate', label: 'Ngày hết hạn' }, { key: 'daysRemaining', label: 'Còn lại (ngày)' }];
export default function ExpiringAgreementsTable({ rows = [] }) { return <section><h2>Thỏa thuận sắp hết hạn</h2><DataTable columns={columns} rows={rows} /></section>; }
