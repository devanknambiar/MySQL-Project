import { useState } from 'react';

export default function TaskForm({ initial, projects, employees, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState({
    project_id: initial?.project_id || projects[0]?.project_id || '',
    emp_id: initial?.emp_id || '',
    title: initial?.title || '',
    priority: initial?.priority || 'MEDIUM',
    status: initial?.status || 'TODO',
    due_date: initial?.due_date?.slice(0, 10) || ''
  });
  const [error, setError] = useState('');
  const project = projects.find((item) => String(item.project_id) === String(form.project_id));
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!form.project_id || !form.title.trim() || !form.due_date) return setError('Select a project and provide a title and due date.');
    if (project && (form.due_date < project.start_date.slice(0, 10) || form.due_date > project.deadline.slice(0, 10))) {
      return setError('Due date must be within the selected project dates.');
    }
    try {
      await onSubmit({ ...form, project_id: Number(form.project_id), emp_id: form.emp_id ? Number(form.emp_id) : null, title: form.title.trim() });
    } catch (failure) { setError(failure.message); }
  }
  return (
    <form className="form-stack" onSubmit={submit}>
      <label>Task title<input autoFocus maxLength="200" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
      <div className="form-grid"><label>Project<select value={form.project_id} onChange={(event) => setForm({ ...form, project_id: event.target.value })} required><option value="">Select project</option>{projects.map((item) => <option key={item.project_id} value={item.project_id}>{item.name}</option>)}</select></label><label>Assignee<select value={form.emp_id} onChange={(event) => setForm({ ...form, emp_id: event.target.value })}><option value="">Unassigned</option>{employees.map((employee) => <option key={employee.emp_id} value={employee.emp_id}>{employee.name}</option>)}</select></label></div>
      <div className="form-grid"><label>Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>{['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((value) => <option key={value}>{value}</option>)}</select></label><label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{['TODO', 'IN_PROGRESS', 'DONE'].map((value) => <option key={value}>{value}</option>)}</select></label></div>
      <label>Due date<input type="date" value={form.due_date} min={project?.start_date?.slice(0, 10)} max={project?.deadline?.slice(0, 10)} onChange={(event) => setForm({ ...form, due_date: event.target.value })} required /></label>
      {error && <p className="inline-error">{error}</p>}
      <div className="form-actions"><button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save task'}</button></div>
    </form>
  );
}
