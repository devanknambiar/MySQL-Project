import { useEffect, useState } from 'react';
import { BriefcaseBusiness, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createProject, deleteProject, getProjects, updateProject } from '../services/projectService.js';
import { getErrorMessage } from '../services/api.js';
import { formatDate } from '../utils/formatters.js';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import Modal from '../components/Modal.jsx';
import ProjectForm from '../components/ProjectForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { ErrorMessage, Loading } from '../components/Feedback.jsx';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  async function load() {
    setLoading(true); setError('');
    try { setProjects(await getProjects()); } catch (failure) { setError(getErrorMessage(failure)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function save(form) {
    setBusy(true);
    try {
      if (editing?.project_id) await updateProject(editing.project_id, form);
      else await createProject(form);
      setEditing(null); await load();
    } catch (failure) { throw new Error(getErrorMessage(failure)); }
    finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try { await deleteProject(deleting.project_id); setDeleting(null); await load(); }
    catch (failure) { setError(getErrorMessage(failure)); setDeleting(null); }
    finally { setBusy(false); }
  }
  return (
    <>
      <PageHeader eyebrow="DELIVERY" title="Projects" description="Plan timelines, monitor delivery, and keep deadlines visible." action={<button className="button button-primary" onClick={() => setEditing({})}><Plus size={16} /> New project</button>} />
      {error && <ErrorMessage message={error} onRetry={load} />}
      <section className="panel page-panel"><div className="panel-heading"><div><h2>Project portfolio</h2><p>{projects.length} project{projects.length === 1 ? '' : 's'}</p></div><div className="panel-icon"><BriefcaseBusiness size={18} /></div></div>
        {loading ? <Loading /> : <DataTable rowKey="project_id" rows={projects} emptyMessage="No projects yet. Create your first project." columns={[
          { key: 'name', label: 'Project', render: (project) => <Link className="table-main-link" to={`/projects/${project.project_id}`}>{project.name}</Link> },
          { key: 'start_date', label: 'Start date', render: (project) => formatDate(project.start_date) }, { key: 'deadline', label: 'Deadline', render: (project) => <span>{formatDate(project.deadline)}{Number(project.deadline_approaching) ? <span className="upcoming-tag">UPCOMING</span> : ''}</span> },
          { key: 'total_tasks', label: 'Tasks' }, { key: 'pending_tasks', label: 'Pending' }, { key: 'completion_percentage', label: 'Completion', render: (project) => <div className="table-progress"><div className="progress-track"><span style={{ width: `${project.completion_percentage}%` }} /></div><small>{project.completion_percentage}%</small></div> },
          { key: 'actions', label: '', render: (project) => <div className="row-actions"><button className="icon-button" title="Edit project" aria-label={`Edit ${project.name}`} onClick={() => setEditing(project)}><Pencil size={16} /></button><button className="icon-button danger-hover" title="Delete project" aria-label={`Delete ${project.name}`} onClick={() => setDeleting(project)}><Trash2 size={16} /></button></div> }
        ]} />}
      </section>
      {editing && <Modal title={editing.project_id ? 'Edit project' : 'Create project'} onClose={() => setEditing(null)}><ProjectForm initial={editing} onSubmit={save} onCancel={() => setEditing(null)} busy={busy} /></Modal>}
      {deleting && <ConfirmDialog title="Delete project?" message={`Delete ${deleting.name}? This permanently removes its tasks as well.`} onCancel={() => setDeleting(null)} onConfirm={remove} busy={busy} />}
    </>
  );
}
