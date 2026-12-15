import * as employees from '../models/employeeModel.js';

export async function list(req, res) {
  res.json(await employees.findAll());
}

export async function get(req, res) {
  const employee = await employees.findById(req.params.id);
  if (!employee) return res.status(404).json({ error: 'Employee not found.' });
  res.json(employee);
}

export async function create(req, res) {
  res.status(201).json(await employees.create(req.body));
}

export async function update(req, res) {
  const employee = await employees.update(req.params.id, req.body);
  if (!employee) return res.status(404).json({ error: 'Employee not found.' });
  res.json(employee);
}

export async function remove(req, res) {
  const removed = await employees.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: 'Employee not found.' });
  res.status(204).end();
}

export async function listTasks(req, res) {
  if (!await employees.hasId(req.params.id)) return res.status(404).json({ error: 'Employee not found.' });
  res.json(await employees.tasks(req.params.id));
}
