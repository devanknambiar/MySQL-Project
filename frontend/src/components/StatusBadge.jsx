export default function StatusBadge({ value }) {
  const label = value === 'IN_PROGRESS' ? 'In progress' : value === 'TODO' ? 'To do' : value === 'DONE' ? 'Done' : value;
  return <span className={`badge status-${String(value).toLowerCase()}`}>{label}</span>;
}
