import app from '../app.js';
import db from '../config/db.js';

const server = app.listen(0, '127.0.0.1');
await new Promise((resolve) => server.once('listening', resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
let employeeId;
let projectId;
let cascadeTaskId;
let deleteTaskId;

async function request(path, options = {}, expectedStatus = 200) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const body = response.status === 204 ? null : await response.json();
  if (response.status !== expectedStatus) {
    throw new Error(`${options.method || 'GET'} ${path} returned ${response.status}: ${body?.error || 'unexpected response'}`);
  }
  return body;
}

try {
  const arrayEndpoints = [
    '/employees', '/projects', '/tasks', '/tasks/overdue',
    '/dashboard/workload', '/dashboard/completion', '/dashboard/priority',
    '/reports/employee-workload', '/reports/project-completion', '/reports/overdue', '/reports/employee-ranking'
  ];
  const objectEndpoints = ['/dashboard/summary', '/reports/additional'];

  const health = await request('/health');
  if (health.database !== 'connected') throw new Error('Database health check did not report connected.');
  for (const endpoint of arrayEndpoints) {
    if (!Array.isArray(await request(endpoint))) throw new Error(`${endpoint} did not return an array.`);
  }
  for (const endpoint of objectEndpoints) {
    const result = await request(endpoint);
    if (!result || Array.isArray(result)) throw new Error(`${endpoint} did not return an object.`);
  }

  const suffix = Date.now();
  const employee = await request('/employees', {
    method: 'POST',
    body: JSON.stringify({ name: `Smoke Test ${suffix}`, role: 'QA' })
  }, 201);
  employeeId = employee.emp_id;

  const project = await request('/projects', {
    method: 'POST',
    body: JSON.stringify({ name: `Smoke Test ${suffix}`, start_date: '2000-01-01', deadline: '2099-12-31' })
  }, 201);
  projectId = project.project_id;

  const taskBody = {
    project_id: projectId,
    emp_id: employeeId,
    title: `Smoke test task ${suffix}`,
    priority: 'LOW',
    status: 'TODO',
    due_date: new Date().toISOString().slice(0, 10)
  };
  const task = await request('/tasks', { method: 'POST', body: JSON.stringify(taskBody) }, 201);
  cascadeTaskId = task.task_id;

  const secondTask = await request('/tasks', {
    method: 'POST',
    body: JSON.stringify({ ...taskBody, title: `Smoke delete task ${suffix}` })
  }, 201);
  deleteTaskId = secondTask.task_id;

  const updatedProject = await request(`/projects/${projectId}`, {
    method: 'PUT',
    body: JSON.stringify({ ...project, name: `Updated Smoke ${suffix}` })
  });
  if (updatedProject.name !== `Updated Smoke ${suffix}`) throw new Error('Project update did not persist.');

  const updatedTask = await request(`/tasks/${deleteTaskId}`, {
    method: 'PUT',
    body: JSON.stringify({ ...taskBody, task_id: deleteTaskId, title: `Updated smoke task ${suffix}`, priority: 'HIGH' })
  });
  if (updatedTask.priority !== 'HIGH') throw new Error('Task update did not persist.');

  await request(`/tasks/${deleteTaskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'DONE' })
  });
  await request(`/tasks/${deleteTaskId}`, { method: 'DELETE' }, 204);
  deleteTaskId = null;

  await request(`/employees/${employeeId}`, { method: 'PUT', body: JSON.stringify({ name: `Updated Smoke ${suffix}`, role: 'QA Lead' }) });
  await request(`/employees/${employeeId}`, { method: 'DELETE' }, 204);
  employeeId = null;

  const unassignedTask = await request(`/tasks/${cascadeTaskId}`);
  if (unassignedTask.emp_id !== null) throw new Error('Deleting an employee did not unassign the task.');

  await request(`/projects/${projectId}`, { method: 'DELETE' }, 204);
  projectId = null;
  await request(`/tasks/${cascadeTaskId}`, {}, 404);
  cascadeTaskId = null;

  console.log(`API smoke checks passed for ${arrayEndpoints.length + objectEndpoints.length + 1} read endpoints and employee/project/task CRUD.`);
} catch (error) {
  console.error(`API smoke checks failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  try {
    if (deleteTaskId) await request(`/tasks/${deleteTaskId}`, { method: 'DELETE' }, 204);
    if (cascadeTaskId) await request(`/tasks/${cascadeTaskId}`, { method: 'DELETE' }, 204);
    if (projectId) await request(`/projects/${projectId}`, { method: 'DELETE' }, 204);
    if (employeeId) await request(`/employees/${employeeId}`, { method: 'DELETE' }, 204);
  } catch (error) {
    console.error(`API smoke-test cleanup failed: ${error.message}`);
    process.exitCode = 1;
  }
  await new Promise((resolve) => server.close(resolve));
  await db.end();
}
