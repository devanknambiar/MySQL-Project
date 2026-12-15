import db from '../config/db.js';

const employeeFields = 'e.emp_id, e.name, e.role';

export async function findAll() {
  const [rows] = await db.execute(
    `SELECT ${employeeFields}, COUNT(t.task_id) AS task_count
     FROM Employee e LEFT JOIN Task t ON t.emp_id = e.emp_id
     GROUP BY e.emp_id ORDER BY e.name`
  );
  return rows;
}

export async function findById(id) {
  const [rows] = await db.execute(
    `SELECT ${employeeFields}, COUNT(t.task_id) AS task_count
     FROM Employee e LEFT JOIN Task t ON t.emp_id = e.emp_id
     WHERE e.emp_id = ? GROUP BY e.emp_id`,
    [id]
  );
  return rows[0] || null;
}

export async function create(employee) {
  const [result] = await db.execute('INSERT INTO Employee (name, role) VALUES (?, ?)', [employee.name, employee.role]);
  return findById(result.insertId);
}

export async function update(id, employee) {
  const [result] = await db.execute('UPDATE Employee SET name = ?, role = ? WHERE emp_id = ?', [employee.name, employee.role, id]);
  return result.affectedRows ? findById(id) : null;
}

export async function remove(id) {
  const [result] = await db.execute('DELETE FROM Employee WHERE emp_id = ?', [id]);
  return result.affectedRows > 0;
}

export async function tasks(id) {
  const [rows] = await db.execute(
    `SELECT t.task_id, t.project_id, t.emp_id, t.title, t.priority, t.status, t.due_date, p.name AS project_name
     FROM Task t JOIN Project p ON p.project_id = t.project_id
     WHERE t.emp_id = ? ORDER BY t.due_date, t.title`,
    [id]
  );
  return rows;
}

export async function hasId(id) {
  const [rows] = await db.execute('SELECT emp_id FROM Employee WHERE emp_id = ?', [id]);
  return rows.length > 0;
}
