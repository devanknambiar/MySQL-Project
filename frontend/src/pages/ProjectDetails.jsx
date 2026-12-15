import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ClipboardList } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getProject, getProjectTasks } from '../services/projectService.js';
import { getErrorMessage } from '../services/api.js';
import { formatDate, isOverdue } from '../utils/formatters.js';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';

export default function ProjectDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError('');
    try {
      const [project, tasks] = await Promise.all([getProject(id), getProjectTasks(id)]);
      setData({ project, tasks });
    } catch (failure) { setError(getErrorMessage(failure)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [id]);
  if (loading) return <Loading />;
  if (error) return <><ErrorMessage message={error} onRetry={load} /><Link className="quiet-link" to="/projects"><ArrowLeft size={15} /> Back to projects</Link></>;
  const { project, tasks } = data;
  return (
    <>
      <PageHeader eyebrow="PROJECT DETAILS" title={project.name} description={`${formatDate(project.start_date)} – ${formatDate(project.deadline)}`} action={<Link className="button button-secondary" to="/projects"><ArrowLeft size={16} /> All projects</Link>} />
      <div className="detail-stats"><article className="metric-card"><div className="metric-icon blue"><ClipboardList size={19} /></div><div className="metric-copy"><span>Total tasks</span><strong>{project.total_tasks}</strong></div></article><article className="metric-card"><div className="metric-icon green"><CheckCircle2 size={19} /></div><div className="metric-copy"><span>Completion</span><strong>{project.completion_percentage}%</strong></div></article><article className="metric-card"><div className="metric-icon amber"><ClipboardList size={19} /></div><div className="metric-copy"><span>Pending tasks</span><strong>{project.pending_tasks}</strong></div></article></div>
      <section className="panel page-panel"><div className="panel-heading"><div><h2>Project tasks</h2><p>Work tracked for this project</p></div></div><DataTable rowKey="task_id" rows={tasks} emptyMessage="No tasks have been added to this project." columns={[
        { key: 'title', label: 'Task' }, { key: 'employee_name', label: 'Assignee' }, { key: 'priority', label: 'Priority', render: (task) => <span className={`priority-label priority-${task.priority.toLowerCase()}`}>{task.priority}</span> },
        { key: 'status', label: 'Status', render: (task) => <StatusBadge value={task.status} /> }, { key: 'due_date', label: 'Due date', render: (task) => <span className={isOverdue(task) ? 'overdue-text' : ''}>{formatDate(task.due_date)}</span> }
      ]} /></section>
    </>
  );
}
