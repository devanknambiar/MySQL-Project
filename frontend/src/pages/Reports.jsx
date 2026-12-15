import { useEffect, useState } from 'react';
import { Award, CheckCircle2, CircleAlert, ClipboardList, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getAdditionalReports, getEmployeeRanking, getEmployeeWorkloadReport, getOverdueReport, getProjectCompletionReport } from '../services/reportService.js';
import { getErrorMessage } from '../services/api.js';
import { formatDate } from '../utils/formatters.js';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import MetricCard from '../components/MetricCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';

export default function Reports() {
  const [reports, setReports] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError('');
    try {
      const [workload, projects, overdue, ranking, additional] = await Promise.all([
        getEmployeeWorkloadReport(), getProjectCompletionReport(), getOverdueReport(), getEmployeeRanking(), getAdditionalReports()
      ]);
      setReports({ workload, projects, overdue, ranking, additional });
    } catch (failure) { setError(getErrorMessage(failure)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  if (loading) return <Loading label="Generating reports…" />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  const { workload, projects, overdue, ranking, additional } = reports;
  const taskStatusCounts = Object.fromEntries(additional.status_distribution.map((item) => [item.status, Number(item.task_count)]));
  const completedTasks = taskStatusCounts.DONE || 0;
  const pendingTasks = (taskStatusCounts.TODO || 0) + (taskStatusCounts.IN_PROGRESS || 0);
  return (
    <>
      <PageHeader eyebrow="INSIGHTS" title="Reports" description="Understand workload, project progress, deadlines, and team performance." />
      <div className="metric-grid report-metrics"><MetricCard label="Overdue tasks" value={overdue.length} icon={CircleAlert} tone="red" /><MetricCard label="Employees over average" value={additional.above_average_workload.length} icon={Users} tone="violet" /><MetricCard label="Upcoming deadlines" value={additional.upcoming_projects.length} icon={Award} tone="amber" /><MetricCard label="Completed tasks" value={completedTasks} icon={CheckCircle2} tone="green" /><MetricCard label="Pending tasks" value={pendingTasks} icon={ClipboardList} tone="slate" /></div>
      <div className="report-grid">
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Team workload</h2><p>Total and completed tasks by employee</p></div></div>
          {workload.length ? <div className="report-bar-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={workload} margin={{ left: -20, right: 12 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" /><XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-12} height={48} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="total_tasks" name="Assigned" fill="#a5a9ee" radius={[4, 4, 0, 0]} /><Bar dataKey="completed_tasks" name="Completed" fill="#59b88a" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div> : <div className="empty-state">No workload data available.</div>}
        </section>
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Employee ranking</h2><p>Ranked by completed tasks</p></div></div>
          <DataTable rowKey="emp_id" rows={ranking} emptyMessage="No employees to rank." columns={[
            { key: 'employee_rank', label: 'Rank', render: (person) => <span className="rank-pill">#{person.employee_rank}</span> },
            { key: 'name', label: 'Employee' }, { key: 'completed_tasks', label: 'Completed' }
          ]} />
        </section>
      </div>
      <section className="panel page-panel"><div className="panel-heading"><div><h2>Project completion</h2><p>Task progress and approaching deadlines</p></div></div>
        <DataTable rowKey="project_id" rows={projects} emptyMessage="No project records." columns={[
          { key: 'name', label: 'Project' }, { key: 'deadline', label: 'Deadline', render: (project) => <span>{formatDate(project.deadline)}{Number(project.deadline_approaching) ? <span className="upcoming-tag">UPCOMING</span> : ''}</span> },
          { key: 'total_tasks', label: 'Tasks' }, { key: 'completed_tasks', label: 'Completed' }, { key: 'pending_tasks', label: 'Pending' },
          { key: 'completion_percentage', label: 'Completion', render: (project) => <div className="table-progress"><div className="progress-track"><span style={{ width: `${project.completion_percentage}%` }} /></div><small>{project.completion_percentage}%</small></div> }
        ]} />
      </section>
      <div className="report-grid report-tables">
        <section className="panel"><div className="panel-heading"><div><h2>Overdue tasks</h2><p>Incomplete tasks past their due date</p></div></div><DataTable rowKey="task_id" rows={overdue} emptyMessage="There are no overdue tasks." columns={[
          { key: 'title', label: 'Task' }, { key: 'project_name', label: 'Project' }, { key: 'employee_name', label: 'Assignee' },
          { key: 'status', label: 'Status', render: (task) => <StatusBadge value={task.status} /> }, { key: 'due_date', label: 'Due', render: (task) => <span className="overdue-text">{formatDate(task.due_date)}</span> }
        ]} /></section>
        <section className="panel"><div className="panel-heading"><div><h2>Workload analysis</h2><p>Employees above average and unassigned team members</p></div></div>
          <div className="report-insight-section"><h3>Above average workload</h3><DataTable rowKey="emp_id" rows={additional.above_average_workload} emptyMessage="No employees are above the average workload." columns={[{ key: 'name', label: 'Employee' }, { key: 'total_tasks', label: 'Assigned tasks' }]} /></div>
          <div className="report-insight-section"><h3>Employees with no tasks</h3><DataTable rowKey="emp_id" rows={additional.no_task_employees} emptyMessage="Everyone has at least one task assigned." columns={[{ key: 'name', label: 'Employee' }, { key: 'role', label: 'Role' }]} /></div>
          <div className="report-insight-section"><h3>Projects with more than 3 pending tasks</h3><DataTable rowKey="project_id" rows={additional.busy_projects} emptyMessage="No projects exceed three pending tasks." columns={[{ key: 'name', label: 'Project' }, { key: 'pending_tasks', label: 'Pending tasks' }]} /></div>
        </section>
      </div>
    </>
  );
}
