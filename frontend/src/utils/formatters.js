export function formatDate(value, locale) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${String(value).slice(0, 10)}T00:00:00Z`));
}

export function isOverdue(task) {
  return task.status !== 'DONE' && String(task.due_date).slice(0, 10) < new Date().toISOString().slice(0, 10);
}

export function completionPercent(completed, total) {
  return total ? Math.round((Number(completed) / Number(total)) * 100) : 0;
}
