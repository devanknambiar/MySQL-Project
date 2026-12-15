USE project_management_db;

DROP TRIGGER IF EXISTS trg_task_validate_project_dates_insert;
DROP TRIGGER IF EXISTS trg_task_validate_project_dates_update;
DROP TRIGGER IF EXISTS trg_project_validate_task_dates_update;

DELIMITER $$

CREATE TRIGGER trg_task_validate_project_dates_insert
BEFORE INSERT ON Task
FOR EACH ROW
BEGIN
  DECLARE project_start DATE DEFAULT NULL;
  DECLARE project_deadline DATE DEFAULT NULL;

  SELECT start_date, deadline
    INTO project_start, project_deadline
    FROM Project
    WHERE project_id = NEW.project_id;

  IF project_start IS NULL OR project_deadline IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Task must reference an existing project.';
  END IF;

  IF NEW.due_date < project_start OR NEW.due_date > project_deadline THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Task due date must be within the project dates.';
  END IF;
END$$

CREATE TRIGGER trg_task_validate_project_dates_update
BEFORE UPDATE ON Task
FOR EACH ROW
BEGIN
  DECLARE project_start DATE DEFAULT NULL;
  DECLARE project_deadline DATE DEFAULT NULL;

  SELECT start_date, deadline
    INTO project_start, project_deadline
    FROM Project
    WHERE project_id = NEW.project_id;

  IF project_start IS NULL OR project_deadline IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Task must reference an existing project.';
  END IF;

  IF NEW.due_date < project_start OR NEW.due_date > project_deadline THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Task due date must be within the project dates.';
  END IF;
END$$

CREATE TRIGGER trg_project_validate_task_dates_update
BEFORE UPDATE ON Project
FOR EACH ROW
BEGIN
  DECLARE invalid_task_count INT DEFAULT 0;

  SELECT COUNT(*)
    INTO invalid_task_count
    FROM Task
    WHERE project_id = OLD.project_id
      AND (due_date < NEW.start_date OR due_date > NEW.deadline);

  IF invalid_task_count > 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Project dates cannot exclude existing task due dates.';
  END IF;
END$$

DELIMITER ;
