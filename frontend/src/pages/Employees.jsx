import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createEmployee, deleteEmployee, getEmployees, updateEmployee } from '../services/employeeService.js';
import { getErrorMessage } from '../services/api.js';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import Modal from '../components/Modal.jsx';
import EmployeeForm from '../components/EmployeeForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  async function load() {
    setLoading(true); setError('');
    try { setEmployees(await getEmployees()); } catch (failure) { setError(getErrorMessage(failure)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function save(form) {
    setBusy(true);
    try {
      if (editing?.emp_id) await updateEmployee(editing.emp_id, form);
      else await createEmployee(form);
      setEditing(null); await load();
    } catch (failure) { throw new Error(getErrorMessage(failure)); }
    finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try { await deleteEmployee(deleting.emp_id); setDeleting(null); await load(); }
    catch (failure) { setError(getErrorMessage(failure)); setDeleting(null); }
    finally { setBusy(false); }
  }
  return (
    <>
      <PageHeader eyebrow="PEOPLE" title="Employees" description="Manage your team and see how work is distributed." action={<button className="button button-primary" onClick={() => setEditing({})}><Plus size={16} /> Add employee</button>} />
      {error && <ErrorMessage message={error} onRetry={load} />}
      <section className="panel page-panel"><div className="panel-heading"><div><h2>Team directory</h2><p>{employees.length} team member{employees.length === 1 ? '' : 's'}</p></div><div className="panel-icon"><UserRound size={18} /></div></div>
        {loading ? <Loading /> : <DataTable rowKey="emp_id" rows={employees} emptyMessage="No employees yet. Add your first team member." columns={[
          { key: 'name', label: 'Employee', render: (employee) => <Link className="person-cell" to={`/employees/${employee.emp_id}`}><span className="avatar avatar-table">{employee.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><strong>{employee.name}</strong></Link> },
          { key: 'role', label: 'Role' }, { key: 'task_count', label: 'Assigned tasks', render: (employee) => <span className="count-pill">{employee.task_count}</span> },
          { key: 'actions', label: '', render: (employee) => <div className="row-actions"><button className="icon-button" title="Edit employee" aria-label={`Edit ${employee.name}`} onClick={() => setEditing(employee)}><Pencil size={16} /></button><button className="icon-button danger-hover" title="Delete employee" aria-label={`Delete ${employee.name}`} onClick={() => setDeleting(employee)}><Trash2 size={16} /></button></div> }
        ]} />}
      </section>
      {editing && <Modal title={editing.emp_id ? 'Edit employee' : 'Add employee'} onClose={() => setEditing(null)}><EmployeeForm initial={editing} onSubmit={save} onCancel={() => setEditing(null)} busy={busy} /></Modal>}
      {deleting && <ConfirmDialog title="Delete employee?" message={`Delete ${deleting.name}? Assigned tasks will remain and become unassigned.`} onCancel={() => setDeleting(null)} onConfirm={remove} busy={busy} />}
    </>
  );
}
