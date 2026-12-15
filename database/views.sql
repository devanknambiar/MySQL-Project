USE project_management_db;

CREATE OR REPLACE VIEW vw_overdue_tasks AS
SELECT t.task_id, t.title, p.name AS project_name, e.name AS employee_name,
  t.priority, t.status, t.due_date
FROM Task t
JOIN Project p ON p.project_id = t.project_id
LEFT JOIN Employee e ON e.emp_id = t.emp_id
WHERE t.due_date < CURDATE() AND t.status <> 'DONE';
