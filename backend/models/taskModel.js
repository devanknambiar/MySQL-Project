import db from '../config/db.js';

const taskSelect = `
  SELECT t.task_id, t.project_id, t.emp_id, t.title, t.priority, t.status, t.due_date,
    p.name AS project_name, e.name AS employee_name
  FROM Task t JOIN Project p ON p.project_id = t.project_id
  LEFT JOIN Employee e ON e.emp_id = t.emp_id`;

const sortOrder = `FIELD(t.priority, 'URGENT', 'HIGH', 'MEDIUM', 'LOW'), t.due_date, t.task_id`;

export async function findAll(filters = {}) {
  const clauses = [];
  const values = [];
  for (const field of ['project_id', 'emp_id', 'priority', 'status']) {
    if (filters[field] !== undefined && filters[field] !== '') {
      clauses.push(`t.${field} = ?`);
      values.push(filters[field]);
    }
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const [rows] = await db.execute(`${taskSelect} ${where} ORDER BY ${sortOrder}`, values);
  return rows;
}

export async function findById(id) {
  const [rows] = await db.execute(`${taskSelect} WHERE t.task_id = ?`, [id]);
  return rows[0] || null;
}

export async function create(task) {
  const [result] = await db.execute(
    'INSERT INTO Task (project_id, emp_id, title, priority, status, due_date) VALUES (?, ?, ?, ?, ?, ?)',
    [task.project_id, task.emp_id ?? null, task.title, task.priority, task.status, task.due_date]
  );
  return findById(result.insertId);
}

export async function update(id, task) {
  const [result] = await db.execute(
    `UPDATE Task SET project_id = ?, emp_id = ?, title = ?, priority = ?, status = ?, due_date = ?
     WHERE task_id = ?`,
    [task.project_id, task.emp_id ?? null, task.title, task.priority, task.status, task.due_date, id]
  );
  return result.affectedRows ? findById(id) : null;
}

export async function updateStatus(id, status) {
  const [result] = await db.execute('UPDATE Task SET status = ? WHERE task_id = ?', [status, id]);
  return result.affectedRows ? findById(id) : null;
}

export async function remove(id) {
  const [result] = await db.execute('DELETE FROM Task WHERE task_id = ?', [id]);
  return result.affectedRows > 0;
}

export async function overdue() {
  const [rows] = await db.execute(`${taskSelect} WHERE t.due_date < CURDATE() AND t.status <> 'DONE' ORDER BY t.due_date`);
  return rows;
}

export async function projectDates(projectId) {
  const [rows] = await db.execute('SELECT start_date, deadline FROM Project WHERE project_id = ?', [projectId]);
  return rows[0] || null;
}
