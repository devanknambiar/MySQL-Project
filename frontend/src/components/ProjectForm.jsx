import { useState } from 'react';

export default function ProjectForm({ initial, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState({ name: initial?.name || '', start_date: initial?.start_date?.slice(0, 10) || '', deadline: initial?.deadline?.slice(0, 10) || '' });
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!form.name.trim() || !form.start_date || !form.deadline) return setError('Complete all project fields.');
    if (form.deadline < form.start_date) return setError('Deadline cannot be earlier than the start date.');
    try { await onSubmit({ ...form, name: form.name.trim() }); }
    catch (failure) { setError(failure.message); }
  }
  return (
    <form className="form-stack" onSubmit={submit}>
      <label>Project name<input autoFocus maxLength="150" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
      <div className="form-grid"><label>Start date<input type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} required /></label><label>Deadline<input type="date" value={form.deadline} min={form.start_date} onChange={(event) => setForm({ ...form, deadline: event.target.value })} required /></label></div>
      {error && <p className="inline-error">{error}</p>}
      <div className="form-actions"><button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save project'}</button></div>
    </form>
  );
}
