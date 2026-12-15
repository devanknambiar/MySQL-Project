import { body, param, query } from 'express-validator';

export const idParam = [param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer.')];

export const employeeInput = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 100 }),
  body('role').trim().notEmpty().withMessage('Role is required.').isLength({ max: 50 })
];

export const projectInput = [
  body('name').trim().notEmpty().withMessage('Project name is required.').isLength({ max: 150 }),
  body('start_date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('start_date must use YYYY-MM-DD format.').bail().isISO8601({ strict: true }).withMessage('A valid start_date is required.'),
  body('deadline').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('deadline must use YYYY-MM-DD format.').bail().isISO8601({ strict: true }).withMessage('A valid deadline is required.')
];

const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const statuses = ['TODO', 'IN_PROGRESS', 'DONE'];

export const taskInput = [
  body('project_id').isInt({ min: 1 }).withMessage('A valid project_id is required.'),
  body('emp_id').optional({ nullable: true }).isInt({ min: 1 }).withMessage('emp_id must be a positive integer or null.'),
  body('title').trim().notEmpty().withMessage('Task title is required.').isLength({ max: 200 }),
  body('priority').isIn(priorities).withMessage(`priority must be one of: ${priorities.join(', ')}.`),
  body('status').isIn(statuses).withMessage(`status must be one of: ${statuses.join(', ')}.`),
  body('due_date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('due_date must use YYYY-MM-DD format.').bail().isISO8601({ strict: true }).withMessage('A valid due_date is required.')
];

export const taskFilters = [
  query('project_id').optional().isInt({ min: 1 }),
  query('emp_id').optional().isInt({ min: 1 }),
  query('priority').optional().isIn(priorities),
  query('status').optional().isIn(statuses)
];
