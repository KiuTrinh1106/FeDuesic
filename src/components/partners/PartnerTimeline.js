import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import agreementsApi from '../../features/partners/agreementsApi';
import { normalizeAgreement } from '../../features/partners/agreementUtils';
import delegationsApi from '../../features/partners/delegationsApi';
import partnerInteractionsApi from '../../features/partners/partnerInteractionsApi';
import projectsApi from '../../features/projects/projectsApi';
import formatDate from '../../utils/formatDate';

const rowsOf = (result) => Array.isArray(result) ? result : result?.items || result?.content || [];
function projectIncludesPartner(project, partnerId) {
  const ids = project.partnerIds || project.partner_ids || (project.projectPartners || project.project_partners || []).map((row) => row.partnerId ?? row.partner_id) || [];
  return ids.some((id) => String(id) === String(partnerId));
}

export default function PartnerTimeline({ partnerId }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    Promise.all([
      agreementsApi.list({ partnerId }),
      delegationsApi.listForPartner(partnerId),
      partnerInteractionsApi.list(partnerId),
      projectsApi.list(),
    ]).then(([agreementResult, delegationResult, interactionResult, projectResult]) => {
      if (!active) return;
      const agreementEvents = rowsOf(agreementResult).map((raw) => {
        const agreement = normalizeAgreement(raw);
        return { id: `agreement-${agreement.id}`, date: agreement.effectiveDate || agreement.signingDate || agreement.createdAt, type: 'agreement', title: `${agreement.agreementType || 'Thỏa thuận'} ${agreement.referenceNumber ? `· ${agreement.referenceNumber}` : ''}`.trim(), description: agreement.signingDate && agreement.signingDate !== agreement.effectiveDate ? `Ký ngày ${formatDate(agreement.signingDate)}` : 'Thỏa thuận hợp tác', href: `/agreements?partnerId=${partnerId}`, action: 'Xem MOU / MOA' };
      });
      const delegationEvents = rowsOf(delegationResult).map((item) => ({ id: `delegation-${item.id}`, date: item.startDate || item.start_date, type: 'delegation', title: item.delegationName || item.delegation_name || 'Đoàn khách đến', description: [item.purpose, `${item.members?.length ?? 0} thành viên`].filter(Boolean).join(' · '), status: '', href: null }));
      const interactionEvents = rowsOf(interactionResult).map((item) => ({ id: `interaction-${item.id}`, date: item.meetingDate || item.meeting_date, type: 'interaction', title: 'Cuộc họp / làm việc', description: [item.location, item.chairperson && `Chủ trì: ${item.chairperson}`, item.summaryContent || item.summary_content].filter(Boolean).join(' · '), status: '', href: null }));
      const projectEvents = rowsOf(projectResult).filter((project) => projectIncludesPartner(project, partnerId)).map((project) => ({ id: `project-${project.id}`, date: project.startDate || project.start_date, type: 'project', title: project.projectName || project.project_name || project.name || 'Dự án quốc tế', description: project.sponsor ? `Nhà tài trợ: ${project.sponsor}` : 'Dự án có sự tham gia của đối tác', href: `/projects/${project.id}`, action: 'Mở dự án' }));
      setEvents([...agreementEvents, ...interactionEvents, ...delegationEvents, ...projectEvents].filter((event) => event.date).sort((a, b) => new Date(b.date) - new Date(a.date)));
    }).catch((err) => { if (active) setError(err?.response?.data?.message || err?.message || 'Không tải được lịch sử hợp tác.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [partnerId]);

  return <section className="partner-timeline">
    <header className="partner-timeline-heading"><h2>Lịch sử hợp tác</h2><p>Các mốc theo thời gian từ thỏa thuận, cuộc họp, đoàn khách và dự án liên quan.</p></header>
    {error && <div className="partner-alert" role="alert">{error}</div>}
    {loading ? <div className="partner-loading">Đang tải lịch sử hợp tác…</div> : events.length ? <ol className="partner-timeline-list">{events.map((event) => <li className={`partner-timeline-event ${event.type}`} key={event.id}>
      <span className="partner-timeline-dot" aria-hidden="true" />
      <time dateTime={event.date}>{formatDate(event.date, { day: '2-digit', month: 'long', year: 'numeric' })}</time>
      <article><div className="partner-timeline-event-heading"><h3>{event.title}</h3><span>{event.type === 'agreement' ? 'MOU / MOA' : event.type === 'delegation' ? 'Đoàn khách đến' : event.type === 'interaction' ? 'Cuộc họp' : 'Dự án'}</span></div><p>{event.description || '—'}</p>{event.action && <Link to={event.href}>{event.action} →</Link>}</article>
    </li>)}</ol> : <div className="partner-empty"><span aria-hidden="true">◷</span><h2>Chưa có mốc hợp tác</h2><p>Lịch sử sẽ xuất hiện khi đối tác có thỏa thuận, cuộc họp, đoàn khách hoặc dự án được ghi nhận.</p></div>}
  </section>;
}
