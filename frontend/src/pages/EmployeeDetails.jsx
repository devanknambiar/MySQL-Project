import { useEffect, useState } from 'react';
import { ArrowLeft, BriefcaseBusiness, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getEmployee, getEmployeeTasks } from '../services/employeeService.js';
import { getErrorMessage } from '../services/api.js';
import { formatDate, isOverdue } from '../utils/formatters.js';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';

export default function EmployeeDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError('');
    try {
      const [employee, tasks] = await Promise.all([getEmployee(id), getEmployeeTasks(id)]);
      setData({ employee, tasks });
    } catch (failure) { setError(getErrorMessage(failure)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [id]);
  if (loading) return <Loading />;
  if (error) return <><ErrorMessage message={error} onRetry={load} /><Link className="quiet-link" to="/employees"><ArrowLeft size={15} /> Back to employees</Link></>;
  const { employee, tasks } = data;
  return (
    <>
      <PageHeader eyebrow="TEAM MEMBER" title={employee.name} description={employee.role} action={<Link className="button button-secondary" to="/employees"><ArrowLeft size={16} /> Team directory</Link>} />
      <div className="detail-stats"><article className="metric-card"><div className="metric-icon blue"><BriefcaseBusiness size={19} /></div><div className="metric-copy"><span>Assigned tasks</span><strong>{employee.task_count}</strong></div></article><article className="metric-card"><div className="metric-icon green"><CheckCircle2 size={19} /></div><div className="metric-copy"><span>Completed tasks</span><strong>{tasks.filter((task) => task.status === 'DONE').length}</strong></div></article></div>
      <section className="panel page-panel"><div className="panel-heading"><div><h2>Assigned work</h2><p>Tasks currently assigned to {employee.name}</p></div></div><DataTable rowKey="task_id" rows={tasks} emptyMessage="This employee does not have any tasks assigned." columns={[
        { key: 'title', label: 'Task' }, { key: 'project_name', label: 'Project' }, { key: 'priority', label: 'Priority', render: (task) => <span className={`priority-label priority-${task.priority.toLowerCase()}`}>{task.priority}</span> },
        { key: 'status', label: 'Status', render: (task) => <StatusBadge value={task.status} /> }, { key: 'due_date', label: 'Due date', render: (task) => <span className={isOverdue(task) ? 'overdue-text' : ''}>{formatDate(task.due_date)}</span> }
      ]} /></section>
    </>
  );
}
