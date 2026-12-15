import { useState } from 'react';

export default function EmployeeForm({ initial, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState({ name: initial?.name || '', role: initial?.role || '' });
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!form.name.trim() || !form.role.trim()) return setError('Enter an employee name and role.');
    try { await onSubmit({ name: form.name.trim(), role: form.role.trim() }); }
    catch (failure) { setError(failure.message); }
  }
  return (
    <form className="form-stack" onSubmit={submit}>
      <label>Full name<input autoFocus maxLength="100" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
      <label>Role<input maxLength="50" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} required /></label>
      {error && <p className="inline-error">{error}</p>}
      <div className="form-actions"><button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save employee'}</button></div>
    </form>
  );
}
