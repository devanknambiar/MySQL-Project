export default function MetricCard({ label, value, note, icon: Icon, tone = 'blue' }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}>{Icon && <Icon size={19} />}</div>
      <div className="metric-copy"><span>{label}</span><strong>{value ?? '—'}</strong>{note && <small>{note}</small>}</div>
    </article>
  );
}
