import { useEffect, useState } from 'react';
import { ListFilter, Pencil, Plus, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { createTask, deleteTask, getTasks, updateTask, updateTaskStatus } from '../services/taskService.js';
import { getEmployees } from '../services/employeeService.js';
import { getProjects } from '../services/projectService.js';
import { getErrorMessage } from '../services/api.js';
import { formatDate, isOverdue } from '../utils/formatters.js';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Modal from '../components/Modal.jsx';
import TaskForm from '../components/TaskForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';

export default function Tasks() {
  const [searchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [filters, setFilters] = useState({ project_id: '', emp_id: '', priority: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  async function loadLookups() {
    try {
      const [employeeData, projectData] = await Promise.all([getEmployees(), getProjects()]);
      setEmployees(employeeData); setProjects(projectData);
    } catch (failure) { setError(getErrorMessage(failure)); }
  }
  async function load() {
    setLoading(true); setError('');
    try {
      const query = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      setTasks(await getTasks(query));
    } catch (failure) { setError(getErrorMessage(failure)); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadLookups(); }, []);
  useEffect(() => { load(); }, [filters.project_id, filters.emp_id, filters.priority, filters.status]);
  async function save(form) {
    setBusy(true);
    try {
      if (editing?.task_id) await updateTask(editing.task_id, form);
      else await createTask(form);
      setEditing(null); await load();
    } catch (failure) { throw new Error(getErrorMessage(failure)); }
    finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try { await deleteTask(deleting.task_id); setDeleting(null); await load(); }
    catch (failure) { setError(getErrorMessage(failure)); setDeleting(null); }
    finally { setBusy(false); }
  }
  async function changeStatus(task, status) {
    try { await updateTaskStatus(task.task_id, status); await load(); }
    catch (failure) { setError(getErrorMessage(failure)); }
  }
  const search = (searchParams.get('search') || '').toLocaleLowerCase();
  const visibleTasks = search ? tasks.filter((task) => `${task.title} ${task.project_name} ${task.employee_name || ''}`.toLocaleLowerCase().includes(search)) : tasks;
  return (
    <>
      <PageHeader eyebrow="EXECUTION" title="Tasks" description="Create, assign, and track work across every project." action={<button className="button button-primary" onClick={() => setEditing({})} disabled={!projects.length}><Plus size={16} /> New task</button>} />
      {error && <ErrorMessage message={error} onRetry={load} />}
      <section className="panel page-panel">
        <div className="panel-heading"><div><h2>Task board</h2><p>{visibleTasks.length} task{visibleTasks.length === 1 ? '' : 's'} · priority and due date sorted</p></div><div className="panel-icon"><ListFilter size={18} /></div></div>
        <div className="filter-bar">
          <label>Project<select value={filters.project_id} onChange={(event) => setFilters({ ...filters, project_id: event.target.value })}><option value="">All projects</option>{projects.map((project) => <option key={project.project_id} value={project.project_id}>{project.name}</option>)}</select></label>
          <label>Employee<select value={filters.emp_id} onChange={(event) => setFilters({ ...filters, emp_id: event.target.value })}><option value="">All employees</option>{employees.map((employee) => <option key={employee.emp_id} value={employee.emp_id}>{employee.name}</option>)}</select></label>
          <label>Priority<select value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}><option value="">All priorities</option>{['URGENT', 'HIGH', 'MEDIUM', 'LOW'].map((value) => <option key={value}>{value}</option>)}</select></label>
          <label>Status<select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}><option value="">All statuses</option>{['TODO', 'IN_PROGRESS', 'DONE'].map((value) => <option key={value} value={value}>{value === 'TODO' ? 'To do' : value === 'IN_PROGRESS' ? 'In progress' : 'Done'}</option>)}</select></label>
        </div>
        {loading ? <Loading /> : <DataTable rowKey="task_id" rows={visibleTasks} emptyMessage="No tasks match these filters. Create a task or change your filters." columns={[
          { key: 'title', label: 'Task', render: (task) => <div className="task-title-cell"><strong>{task.title}</strong>{isOverdue(task) && <span className="overdue-tag">OVERDUE</span>}</div> },
          { key: 'project_name', label: 'Project' }, { key: 'employee_name', label: 'Assignee' },
          { key: 'priority', label: 'Priority', render: (task) => <span className={`priority-label priority-${task.priority.toLowerCase()}`}>{task.priority}</span> },
          { key: 'status', label: 'Status', render: (task) => <select className={`status-select status-${task.status.toLowerCase()}`} aria-label={`Status for ${task.title}`} value={task.status} onChange={(event) => changeStatus(task, event.target.value)}>{['TODO', 'IN_PROGRESS', 'DONE'].map((value) => <option key={value} value={value}>{value === 'TODO' ? 'To do' : value === 'IN_PROGRESS' ? 'In progress' : 'Done'}</option>)}</select> },
          { key: 'due_date', label: 'Due date', render: (task) => <span className={isOverdue(task) ? 'overdue-text' : ''}>{formatDate(task.due_date)}</span> },
          { key: 'actions', label: '', render: (task) => <div className="row-actions"><button className="icon-button" title="Edit task" aria-label={`Edit ${task.title}`} onClick={() => setEditing(task)}><Pencil size={16} /></button><button className="icon-button danger-hover" title="Delete task" aria-label={`Delete ${task.title}`} onClick={() => setDeleting(task)}><Trash2 size={16} /></button></div> }
        ]} />}
      </section>
      {editing && <Modal title={editing.task_id ? 'Edit task' : 'Create task'} onClose={() => setEditing(null)}><TaskForm initial={editing} projects={projects} employees={employees} onSubmit={save} onCancel={() => setEditing(null)} busy={busy} /></Modal>}
      {deleting && <ConfirmDialog title="Delete task?" message={`Delete “${deleting.title}”? This cannot be undone.`} onCancel={() => setDeleting(null)} onConfirm={remove} busy={busy} />}
    </>
  );
}
