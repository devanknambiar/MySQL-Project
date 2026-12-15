import { useEffect, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, CheckCircle2, CircleAlert, ClipboardList, Plus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartesianGrid, Cell, Bar, BarChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getDashboardSummary, getWorkload, getCompletion, getPriorityDistribution } from '../services/reportService.js';
import { getTasks, getOverdueTasks } from '../services/taskService.js';
import { getErrorMessage } from '../services/api.js';
import { formatDate, isOverdue } from '../utils/formatters.js';
import MetricCard from '../components/MetricCard.jsx';
import DataTable from '../components/DataTable.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';

const COLORS = ['#e85b62', '#f4a261', '#5a8dee', '#59b88a'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError('');
    try {
      const [summary, workload, completion, priority, tasks, overdue] = await Promise.all([
        getDashboardSummary(), getWorkload(), getCompletion(), getPriorityDistribution(), getTasks(), getOverdueTasks()
      ]);
      setData({ summary, workload, completion, priority, tasks, overdue });
    } catch (failure) { setError(getErrorMessage(failure)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  if (loading) return <Loading label="Loading your workspace…" />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  const { summary, workload, completion, priority, tasks, overdue } = data;
  const statusChart = [
    { name: 'To do', value: Number(summary.pending_tasks) - Number(tasks.filter((task) => task.status === 'IN_PROGRESS').length) },
    { name: 'In progress', value: tasks.filter((task) => task.status === 'IN_PROGRESS').length },
    { name: 'Done', value: Number(summary.completed_tasks) }
  ].filter((item) => item.value > 0);
  return (
    <>
      <PageHeader eyebrow="OVERVIEW" title="Good morning, team" description="Here’s what’s happening across your projects today." action={<Link className="button button-primary" to="/tasks"><Plus size={16} /> New task</Link>} />
      <div className="metric-grid">
        <MetricCard label="Total employees" value={summary.total_employees} icon={Users} tone="violet" />
        <MetricCard label="Active projects" value={summary.total_projects} icon={BriefcaseBusiness} tone="blue" />
        <MetricCard label="Total tasks" value={summary.total_tasks} icon={ClipboardList} tone="amber" />
        <MetricCard label="Completed tasks" value={summary.completed_tasks} icon={CheckCircle2} tone="green" />
        <MetricCard label="Pending tasks" value={summary.pending_tasks} icon={ClipboardList} tone="slate" />
        <MetricCard label="Overdue tasks" value={summary.overdue_tasks} icon={CircleAlert} tone="red" />
      </div>
      <div className="dashboard-chart-grid">
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Task status</h2><p>Current workload by status</p></div><Link className="quiet-link" to="/tasks">All tasks <ArrowRight size={14} /></Link></div>
          {statusChart.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusChart} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={4}>{statusChart.map((entry, index) => <Cell key={entry.name} fill={['#9aa5b5', '#5a8dee', '#59b88a'][index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="chart-legend">{statusChart.map((item, index) => <span key={item.name}><i style={{ background: ['#9aa5b5', '#5a8dee', '#59b88a'][index] }} />{item.name}<b>{item.value}</b></span>)}</div></div> : <div className="empty-state">Create a task to see status distribution.</div>}
        </section>
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Priority overview</h2><p>Tasks grouped by urgency</p></div><Link className="quiet-link" to="/tasks">View tasks <ArrowRight size={14} /></Link></div>
          {priority.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={priority} dataKey="task_count" nameKey="priority" innerRadius={62} outerRadius={88} paddingAngle={4}>{priority.map((entry, index) => <Cell key={entry.priority} fill={COLORS[index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="chart-legend">{priority.map((item, index) => <span key={item.priority}><i style={{ background: COLORS[index] }} />{item.priority}<b>{item.task_count}</b></span>)}</div></div> : <div className="empty-state">No task priorities to display.</div>}
        </section>
      </div>
      <div className="dashboard-chart-grid lower-charts">
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Team workload</h2><p>Assigned tasks by employee</p></div><Link className="quiet-link" to="/employees">Team <ArrowRight size={14} /></Link></div>
          {workload.length ? <div className="bar-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={workload.slice(0, 7)} margin={{ left: -20, right: 8 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" /><XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-12} height={45} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="total_tasks" name="Tasks" fill="#6c75e8" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div> : <div className="empty-state">No employees available.</div>}
        </section>
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Project completion</h2><p>Progress across active projects</p></div><Link className="quiet-link" to="/projects">Projects <ArrowRight size={14} /></Link></div>
          <div className="completion-list">{completion.length ? completion.slice(0, 5).map((project) => <div className="completion-row" key={project.project_id}><div className="completion-label"><span>{project.name}</span><b>{project.completion_percentage}%</b></div><div className="progress-track"><span style={{ width: `${project.completion_percentage}%` }} /></div><small>{project.completed_tasks} of {project.total_tasks} tasks complete · due {formatDate(project.deadline)}</small></div>) : <div className="empty-state">No projects available.</div>}</div>
        </section>
      </div>
      <div className="dashboard-bottom-grid">
        <section className="panel"><div className="panel-heading"><div><h2>Recent tasks</h2><p>Latest work across all projects</p></div><Link className="quiet-link" to="/tasks">Open task board <ArrowRight size={14} /></Link></div><DataTable rowKey="task_id" rows={tasks.slice(0, 6)} emptyMessage="No tasks have been created." columns={[
          { key: 'title', label: 'Task', render: (task) => <Link className="table-main-link" to="/tasks">{task.title}</Link> },
          { key: 'project_name', label: 'Project' }, { key: 'employee_name', label: 'Assignee' },
          { key: 'status', label: 'Status', render: (task) => <StatusBadge value={task.status} /> },
          { key: 'due_date', label: 'Due date', render: (task) => <span className={isOverdue(task) ? 'overdue-text' : ''}>{formatDate(task.due_date)}</span> }
        ]} /></section>
        <section className="panel"><div className="panel-heading"><div><h2>Overdue tasks</h2><p>Needs your attention</p></div><span className="count-pill">{overdue.length}</span></div>
          {overdue.length ? <div className="overdue-list">{overdue.slice(0, 4).map((task) => <div className="overdue-item" key={task.task_id}><div className="overdue-mark"><CircleAlert size={16} /></div><div><strong>{task.title}</strong><span>{task.project_name} · due {formatDate(task.due_date)}</span></div></div>)}<Link className="quiet-link" to="/reports">View overdue report <ArrowRight size={14} /></Link></div> : <div className="empty-state positive">All caught up — no overdue tasks.</div>}
          <div className="deadline-section"><div className="deadline-heading"><h3>Upcoming deadlines</h3><span>Next 30 days</span></div>{completion.filter((project) => Number(project.deadline_approaching)).slice(0, 4).map((project) => <div className="deadline-item" key={project.project_id}><div><strong>{project.name}</strong><span>{project.pending_tasks} tasks still pending</span></div><b>{formatDate(project.deadline)}</b></div>)}{!completion.some((project) => Number(project.deadline_approaching)) && <p className="deadline-empty">No project deadlines in the next 30 days.</p>}</div>
        </section>
      </div>
    </>
  );
}
