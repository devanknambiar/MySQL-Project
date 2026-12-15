CREATE DATABASE IF NOT EXISTS project_management_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
USE project_management_db;

CREATE TABLE IF NOT EXISTS Employee (
  emp_id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL,
  PRIMARY KEY (emp_id),
  INDEX idx_employee_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Project (
  project_id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  start_date DATE NOT NULL,
  deadline DATE NOT NULL,
  PRIMARY KEY (project_id),
  CONSTRAINT chk_project_date_range CHECK (deadline >= start_date),
  INDEX idx_project_deadline (deadline)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Task (
  task_id INT NOT NULL AUTO_INCREMENT,
  project_id INT NOT NULL,
  emp_id INT NULL,
  title VARCHAR(200) NOT NULL,
  priority VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  due_date DATE NOT NULL,
  PRIMARY KEY (task_id),
  CONSTRAINT fk_task_project FOREIGN KEY (project_id)
    REFERENCES Project (project_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_task_employee FOREIGN KEY (emp_id)
    REFERENCES Employee (emp_id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_task_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  CONSTRAINT chk_task_status CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE')),
  INDEX idx_task_project_status (project_id, status),
  INDEX idx_task_employee_status (emp_id, status),
  INDEX idx_task_due_status (due_date, status),
  INDEX idx_task_priority_due (priority, due_date)
) ENGINE=InnoDB;
