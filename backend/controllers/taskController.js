import * as tasks from '../models/taskModel.js';
import * as employees from '../models/employeeModel.js';
import * as projects from '../models/projectModel.js';
import { isDateWithinProject } from '../services/dateRules.js';

async function validateReferencesAndDates(req, res) {
  const project = await tasks.projectDates(req.body.project_id);
  if (!project) {
    res.status(400).json({ error: 'The selected project does not exist.' });
    return false;
  }
  if (req.body.emp_id != null && !await employees.hasId(req.body.emp_id)) {
    res.status(400).json({ error: 'The selected employee does not exist.' });
    return false;
  }
  if (!isDateWithinProject(req.body.due_date, project)) {
    res.status(400).json({ error: 'Task due date must be within the project start date and deadline.' });
    return false;
  }
  return true;
}

export async function list(req, res) {
  res.json(await tasks.findAll(req.query));
}

export async function get(req, res) {
  const task = await tasks.findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  res.json(task);
}

export async function create(req, res) {
  if (!await validateReferencesAndDates(req, res)) return;
  res.status(201).json(await tasks.create(req.body));
}

export async function update(req, res) {
  if (!await validateReferencesAndDates(req, res)) return;
  const task = await tasks.update(req.params.id, req.body);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  res.json(task);
}

export async function updateStatus(req, res) {
  const task = await tasks.updateStatus(req.params.id, req.body.status);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  res.json(task);
}

export async function remove(req, res) {
  const removed = await tasks.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: 'Task not found.' });
  res.status(204).end();
}

export async function listOverdue(req, res) {
  res.json(await tasks.overdue());
}
