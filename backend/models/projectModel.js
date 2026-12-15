import db from '../config/db.js';

export async function findAll() {
  const [rows] = await db.execute(
    `SELECT p.project_id, p.name, p.start_date, p.deadline,
      COUNT(t.task_id) AS total_tasks,
      COALESCE(SUM(t.status = 'DONE'), 0) AS completed_tasks,
      COALESCE(SUM(t.status IN ('TODO', 'IN_PROGRESS')), 0) AS pending_tasks,
      CASE WHEN COUNT(t.task_id) = 0 THEN 0
        ELSE ROUND(100 * SUM(t.status = 'DONE') / COUNT(t.task_id), 1) END AS completion_percentage,
      (p.deadline BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)) AS deadline_approaching
     FROM Project p LEFT JOIN Task t ON t.project_id = p.project_id
     GROUP BY p.project_id ORDER BY p.deadline, p.name`
  );
  return rows;
}

export async function findById(id) {
  const [rows] = await db.execute(
    `SELECT p.project_id, p.name, p.start_date, p.deadline,
      COUNT(t.task_id) AS total_tasks,
      COALESCE(SUM(t.status = 'DONE'), 0) AS completed_tasks,
      COALESCE(SUM(t.status IN ('TODO', 'IN_PROGRESS')), 0) AS pending_tasks,
      CASE WHEN COUNT(t.task_id) = 0 THEN 0
        ELSE ROUND(100 * SUM(t.status = 'DONE') / COUNT(t.task_id), 1) END AS completion_percentage,
      (p.deadline BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)) AS deadline_approaching
     FROM Project p LEFT JOIN Task t ON t.project_id = p.project_id
     WHERE p.project_id = ? GROUP BY p.project_id`,
    [id]
  );
  return rows[0] || null;
}

export async function create(project) {
  const [result] = await db.execute(
    'INSERT INTO Project (name, start_date, deadline) VALUES (?, ?, ?)',
    [project.name, project.start_date, project.deadline]
  );
  return findById(result.insertId);
}

export async function update(id, project) {
  const [result] = await db.execute(
    'UPDATE Project SET name = ?, start_date = ?, deadline = ? WHERE project_id = ?',
    [project.name, project.start_date, project.deadline, id]
  );
  return result.affectedRows ? findById(id) : null;
}

export async function remove(id) {
  const [result] = await db.execute('DELETE FROM Project WHERE project_id = ?', [id]);
  return result.affectedRows > 0;
}

export async function tasks(id) {
  const [rows] = await db.execute(
    `SELECT t.task_id, t.project_id, t.emp_id, t.title, t.priority, t.status, t.due_date, e.name AS employee_name
     FROM Task t LEFT JOIN Employee e ON e.emp_id = t.emp_id
     WHERE t.project_id = ? ORDER BY t.due_date, t.title`,
    [id]
  );
  return rows;
}

export async function hasId(id) {
  const [rows] = await db.execute('SELECT project_id FROM Project WHERE project_id = ?', [id]);
  return rows.length > 0;
}

export async function hasTasksOutsideDates(id, startDate, deadline) {
  const [rows] = await db.execute(
    'SELECT task_id FROM Task WHERE project_id = ? AND (due_date < ? OR due_date > ?) LIMIT 1',
    [id, startDate, deadline]
  );
  return rows.length > 0;
}
