USE project_management_db;

DROP PROCEDURE IF EXISTS sp_list_tasks_sorted;
DROP PROCEDURE IF EXISTS sp_overdue_tasks;
DROP PROCEDURE IF EXISTS sp_employee_workload;
DROP PROCEDURE IF EXISTS sp_projects_with_more_than_three_pending_tasks;
DROP PROCEDURE IF EXISTS sp_project_completion;
DROP PROCEDURE IF EXISTS sp_employee_ranking;
DROP PROCEDURE IF EXISTS sp_employees_without_tasks;
DROP PROCEDURE IF EXISTS sp_employees_above_average_workload;
DROP PROCEDURE IF EXISTS sp_upcoming_projects;

DELIMITER $$

CREATE PROCEDURE sp_list_tasks_sorted()
SQL SECURITY INVOKER
BEGIN
  SELECT t.task_id, t.title, p.name AS project_name, e.name AS employee_name,
    t.priority, t.status, t.due_date
  FROM Task t
  JOIN Project p ON p.project_id = t.project_id
  LEFT JOIN Employee e ON e.emp_id = t.emp_id
  ORDER BY FIELD(t.priority, 'URGENT', 'HIGH', 'MEDIUM', 'LOW'), t.due_date, t.task_id;
END$$

CREATE PROCEDURE sp_overdue_tasks()
SQL SECURITY INVOKER
BEGIN
  SELECT task_id, title, project_name, employee_name, priority, status, due_date
  FROM vw_overdue_tasks
  ORDER BY due_date, FIELD(priority, 'URGENT', 'HIGH', 'MEDIUM', 'LOW');
END$$

CREATE PROCEDURE sp_employee_workload()
SQL SECURITY INVOKER
BEGIN
  SELECT e.emp_id, e.name, e.role, COUNT(t.task_id) AS total_tasks,
    COALESCE(SUM(t.status = 'DONE'), 0) AS completed_tasks,
    COALESCE(SUM(t.status IN ('TODO', 'IN_PROGRESS')), 0) AS pending_tasks
  FROM Employee e
  LEFT JOIN Task t ON t.emp_id = e.emp_id
  GROUP BY e.emp_id
  ORDER BY total_tasks DESC, e.name;
END$$

CREATE PROCEDURE sp_projects_with_more_than_three_pending_tasks()
SQL SECURITY INVOKER
BEGIN
  SELECT p.project_id, p.name, COUNT(*) AS pending_tasks
  FROM Project p
  JOIN Task t ON t.project_id = p.project_id
  WHERE t.status IN ('TODO', 'IN_PROGRESS')
  GROUP BY p.project_id
  HAVING COUNT(*) > 3
  ORDER BY pending_tasks DESC, p.name;
END$$

CREATE PROCEDURE sp_project_completion()
SQL SECURITY INVOKER
BEGIN
  SELECT p.project_id, p.name, p.start_date, p.deadline,
    COUNT(t.task_id) AS total_tasks,
    COALESCE(SUM(t.status = 'DONE'), 0) AS completed_tasks,
    COALESCE(SUM(t.status IN ('TODO', 'IN_PROGRESS')), 0) AS pending_tasks,
    CASE WHEN COUNT(t.task_id) = 0 THEN 0
      ELSE ROUND(100 * SUM(t.status = 'DONE') / COUNT(t.task_id), 1)
    END AS completion_percentage
  FROM Project p
  LEFT JOIN Task t ON t.project_id = p.project_id
  GROUP BY p.project_id
  ORDER BY p.deadline, p.name;
END$$

CREATE PROCEDURE sp_employee_ranking()
SQL SECURITY INVOKER
BEGIN
  SELECT e.emp_id, e.name,
    COUNT(CASE WHEN t.status = 'DONE' THEN 1 END) AS completed_tasks,
    RANK() OVER (ORDER BY COUNT(CASE WHEN t.status = 'DONE' THEN 1 END) DESC) AS employee_rank
  FROM Employee e
  LEFT JOIN Task t ON t.emp_id = e.emp_id
  GROUP BY e.emp_id
  ORDER BY employee_rank, e.name;
END$$

CREATE PROCEDURE sp_employees_without_tasks()
SQL SECURITY INVOKER
BEGIN
  SELECT e.emp_id, e.name, e.role
  FROM Employee e
  LEFT JOIN Task t ON t.emp_id = e.emp_id
  WHERE t.task_id IS NULL
  ORDER BY e.name;
END$$

CREATE PROCEDURE sp_employees_above_average_workload()
SQL SECURITY INVOKER
BEGIN
  SELECT e.emp_id, e.name, COUNT(t.task_id) AS total_tasks
  FROM Employee e
  LEFT JOIN Task t ON t.emp_id = e.emp_id
  GROUP BY e.emp_id
  HAVING COUNT(t.task_id) > (
    SELECT AVG(employee_task_count)
    FROM (
      SELECT COUNT(t2.task_id) AS employee_task_count
      FROM Employee e2
      LEFT JOIN Task t2 ON t2.emp_id = e2.emp_id
      GROUP BY e2.emp_id
    ) AS employee_counts
  )
  ORDER BY total_tasks DESC, e.name;
END$$

CREATE PROCEDURE sp_upcoming_projects()
SQL SECURITY INVOKER
BEGIN
  SELECT project_id, name, start_date, deadline
  FROM Project
  WHERE deadline BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
  ORDER BY deadline, name;
END$$

DELIMITER ;
