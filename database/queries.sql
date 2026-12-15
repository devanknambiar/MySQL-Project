USE project_management_db;

-- 1. Tasks ordered by priority (urgent first), then nearest due date.
SELECT t.task_id, t.title, p.name AS project_name, e.name AS employee_name,
  t.priority, t.status, t.due_date
FROM Task t
JOIN Project p ON p.project_id = t.project_id
LEFT JOIN Employee e ON e.emp_id = t.emp_id
ORDER BY FIELD(t.priority, 'URGENT', 'HIGH', 'MEDIUM', 'LOW'), t.due_date;

-- 2. Overdue, incomplete tasks.
SELECT task_id, title, priority, status, due_date
FROM Task
WHERE due_date < CURDATE() AND status <> 'DONE';

-- 3. Employee workload, including employees with no assigned tasks.
SELECT e.emp_id, e.name, COUNT(t.task_id) AS total_assigned_tasks
FROM Employee e LEFT JOIN Task t ON t.emp_id = e.emp_id
GROUP BY e.emp_id, e.name
ORDER BY total_assigned_tasks DESC, e.name;

-- 4. Projects with more than three pending or in-progress tasks.
SELECT p.project_id, p.name, COUNT(*) AS pending_tasks
FROM Project p JOIN Task t ON t.project_id = p.project_id
WHERE t.status IN ('TODO', 'IN_PROGRESS')
GROUP BY p.project_id, p.name
HAVING COUNT(*) > 3;

-- 5. Task, project and employee details (unassigned tasks are intentionally excluded).
SELECT t.title AS task_title, p.name AS project_name, e.name AS employee_name,
  t.priority, t.status, t.due_date
FROM Task t
INNER JOIN Project p ON p.project_id = t.project_id
INNER JOIN Employee e ON e.emp_id = t.emp_id;

-- 6. Employees with no tasks assigned.
SELECT e.emp_id, e.name, e.role
FROM Employee e
LEFT JOIN Task t ON t.emp_id = e.emp_id
WHERE t.task_id IS NULL;

-- 7. Total, completed and pending task counts and completion percentage by project.
SELECT p.project_id, p.name,
  COUNT(t.task_id) AS total_tasks,
  COUNT(CASE WHEN t.status = 'DONE' THEN 1 END) AS completed_tasks,
  COUNT(CASE WHEN t.status IN ('TODO', 'IN_PROGRESS') THEN 1 END) AS pending_tasks,
  CASE WHEN COUNT(t.task_id) = 0 THEN 0
    ELSE ROUND(100 * COUNT(CASE WHEN t.status = 'DONE' THEN 1 END) / COUNT(t.task_id), 1)
  END AS completion_percentage
FROM Project p
LEFT JOIN Task t ON t.project_id = p.project_id
GROUP BY p.project_id, p.name;

-- 8. Employees above the average workload, counting employees with zero tasks in the average.
SELECT e.emp_id, e.name, COUNT(t.task_id) AS total_tasks
FROM Employee e LEFT JOIN Task t ON t.emp_id = e.emp_id
GROUP BY e.emp_id, e.name
HAVING COUNT(t.task_id) > (
  SELECT AVG(task_count) FROM (
    SELECT COUNT(t2.task_id) AS task_count
    FROM Employee e2 LEFT JOIN Task t2 ON t2.emp_id = e2.emp_id
    GROUP BY e2.emp_id
  ) AS employee_task_counts
);

-- 9. Projects due now or within the next 30 days.
SELECT project_id, name, start_date, deadline
FROM Project
WHERE deadline BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
ORDER BY deadline;

-- 10. The overdue task view is defined in views.sql.
SELECT * FROM vw_overdue_tasks;

-- Bonus: ranking includes employees with zero completed tasks; ties share a rank.
SELECT e.emp_id, e.name,
  COUNT(CASE WHEN t.status = 'DONE' THEN 1 END) AS completed_tasks,
  RANK() OVER (ORDER BY COUNT(CASE WHEN t.status = 'DONE' THEN 1 END) DESC) AS employee_rank
FROM Employee e
LEFT JOIN Task t ON t.emp_id = e.emp_id
GROUP BY e.emp_id, e.name
ORDER BY employee_rank, e.name;
