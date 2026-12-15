import * as projects from '../models/projectModel.js';
import { isValidProjectRange } from '../services/dateRules.js';

function validateDateRange(req, res) {
  if (!isValidProjectRange(req.body.start_date, req.body.deadline)) {
    res.status(400).json({ error: 'Project deadline cannot be earlier than its start date.' });
    return false;
  }
  return true;
}

export async function list(req, res) {
  res.json(await projects.findAll());
}

export async function get(req, res) {
  const project = await projects.findById(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  res.json(project);
}

export async function create(req, res) {
  if (!validateDateRange(req, res)) return;
  res.status(201).json(await projects.create(req.body));
}

export async function update(req, res) {
  if (!validateDateRange(req, res)) return;
  if (await projects.hasTasksOutsideDates(req.params.id, req.body.start_date, req.body.deadline)) {
    return res.status(400).json({ error: 'Project dates cannot exclude the due date of an existing task.' });
  }
  const project = await projects.update(req.params.id, req.body);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  res.json(project);
}

export async function remove(req, res) {
  const removed = await projects.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: 'Project not found.' });
  res.status(204).end();
}

export async function listTasks(req, res) {
  if (!await projects.hasId(req.params.id)) return res.status(404).json({ error: 'Project not found.' });
  res.json(await projects.tasks(req.params.id));
}
