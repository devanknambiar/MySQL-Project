import db from '../config/db.js';

export async function summary() {
  const [rows] = await db.execute(
    `SELECT
      (SELECT COUNT(*) FROM Employee) AS total_employees,
      (SELECT COUNT(*) FROM Project) AS total_projects,
      COUNT(*) AS total_tasks,
      COALESCE(SUM(status = 'DONE'), 0) AS completed_tasks,
      COALESCE(SUM(status IN ('TODO', 'IN_PROGRESS')), 0) AS pending_tasks,
      COALESCE(SUM(due_date < CURDATE() AND status <> 'DONE'), 0) AS overdue_tasks
     FROM Task`
  );
  return rows[0];
}

export async function workload() {
  const [rows] = await db.execute(
    `SELECT e.emp_id, e.name, e.role, COUNT(t.task_id) AS total_tasks,
      COALESCE(SUM(t.status = 'DONE'), 0) AS completed_tasks,
      COALESCE(SUM(t.status IN ('TODO', 'IN_PROGRESS')), 0) AS pending_tasks
     FROM Employee e LEFT JOIN Task t ON t.emp_id = e.emp_id
     GROUP BY e.emp_id ORDER BY total_tasks DESC, e.name`
  );
  return rows;
}

export async function completion() {
  const [rows] = await db.execute(
    `SELECT p.project_id, p.name, p.start_date, p.deadline,
      COUNT(t.task_id) AS total_tasks,
      COALESCE(SUM(t.status = 'DONE'), 0) AS completed_tasks,
      COALESCE(SUM(t.status IN ('TODO', 'IN_PROGRESS')), 0) AS pending_tasks,
      CASE WHEN COUNT(t.task_id) = 0 THEN 0
        ELSE ROUND(100 * SUM(t.status = 'DONE') / COUNT(t.task_id), 1) END AS completion_percentage,
      (p.deadline BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)) AS deadline_approaching
     FROM Project p LEFT JOIN Task t ON t.project_id = p.project_id
     GROUP BY p.project_id ORDER BY p.deadline`
  );
  return rows;
}

export async function priority() {
  const [rows] = await db.execute(
    `SELECT priority, COUNT(*) AS task_count
     FROM Task GROUP BY priority
     ORDER BY FIELD(priority, 'URGENT', 'HIGH', 'MEDIUM', 'LOW')`
  );
  return rows;
}

export async function employeeWorkloadReport() {
  const [rows] = await db.execute(
    `SELECT e.emp_id, e.name, e.role, COUNT(t.task_id) AS total_tasks,
      COALESCE(SUM(t.status = 'DONE'), 0) AS completed_tasks,
      COALESCE(SUM(t.status IN ('TODO', 'IN_PROGRESS')), 0) AS pending_tasks
     FROM Employee e LEFT JOIN Task t ON t.emp_id = e.emp_id
     GROUP BY e.emp_id ORDER BY total_tasks DESC, e.name`
  );
  return rows;
}

export async function projectCompletionReport() {
  const [rows] = await db.execute(
    `SELECT p.project_id, p.name, p.start_date, p.deadline,
      COUNT(t.task_id) AS total_tasks,
      COALESCE(SUM(t.status = 'DONE'), 0) AS completed_tasks,
      COALESCE(SUM(t.status IN ('TODO', 'IN_PROGRESS')), 0) AS pending_tasks,
      CASE WHEN COUNT(t.task_id) = 0 THEN 0
        ELSE ROUND(100 * SUM(t.status = 'DONE') / COUNT(t.task_id), 1) END AS completion_percentage,
      (p.deadline BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)) AS deadline_approaching
     FROM Project p LEFT JOIN Task t ON t.project_id = p.project_id
     GROUP BY p.project_id ORDER BY p.deadline`
  );
  return rows;
}

export async function overdueReport() {
  const [rows] = await db.execute(
    `SELECT v.task_id, v.title, v.project_name, v.employee_name, v.priority, v.status, v.due_date
     FROM vw_overdue_tasks v ORDER BY v.due_date, FIELD(v.priority, 'URGENT', 'HIGH', 'MEDIUM', 'LOW')`
  );
  return rows;
}

export async function employeeRanking() {
  const [rows] = await db.execute(
    `SELECT e.emp_id, e.name, COUNT(CASE WHEN t.status = 'DONE' THEN 1 END) AS completed_tasks,
      RANK() OVER (ORDER BY COUNT(CASE WHEN t.status = 'DONE' THEN 1 END) DESC) AS employee_rank
     FROM Employee e LEFT JOIN Task t ON t.emp_id = e.emp_id
     GROUP BY e.emp_id ORDER BY employee_rank, e.name`
  );
  return rows;
}

export async function additionalReports() {
  const [noTaskEmployees] = await db.execute(
    'SELECT e.emp_id, e.name, e.role FROM Employee e LEFT JOIN Task t ON t.emp_id = e.emp_id WHERE t.task_id IS NULL ORDER BY e.name'
  );
  const [aboveAverageWorkload] = await db.execute(
    `SELECT e.emp_id, e.name, COUNT(t.task_id) AS total_tasks
     FROM Employee e LEFT JOIN Task t ON t.emp_id = e.emp_id
     GROUP BY e.emp_id
     HAVING COUNT(t.task_id) > (
       SELECT AVG(employee_task_count) FROM (
         SELECT COUNT(t2.task_id) AS employee_task_count
         FROM Employee e2 LEFT JOIN Task t2 ON t2.emp_id = e2.emp_id
         GROUP BY e2.emp_id
       ) employee_counts
     )
     ORDER BY total_tasks DESC`
  );
  const [busyProjects] = await db.execute(
    `SELECT p.project_id, p.name, COUNT(t.task_id) AS pending_tasks
     FROM Project p JOIN Task t ON t.project_id = p.project_id
     WHERE t.status IN ('TODO', 'IN_PROGRESS')
     GROUP BY p.project_id HAVING COUNT(t.task_id) > 3 ORDER BY pending_tasks DESC`
  );
  const [upcomingProjects] = await db.execute(
    `SELECT project_id, name, start_date, deadline FROM Project
     WHERE deadline BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
     ORDER BY deadline`
  );
  const [statusDistribution] = await db.execute(
    `SELECT status, COUNT(*) AS task_count FROM Task GROUP BY status
     ORDER BY FIELD(status, 'TODO', 'IN_PROGRESS', 'DONE')`
  );
  return { no_task_employees: noTaskEmployees, above_average_workload: aboveAverageWorkload, busy_projects: busyProjects, upcoming_projects: upcomingProjects, status_distribution: statusDistribution };
}
