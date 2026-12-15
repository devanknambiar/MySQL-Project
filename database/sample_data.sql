USE project_management_db;

INSERT IGNORE INTO Employee (emp_id, name, role) VALUES
  (1, 'Aarav Sharma', 'Project Manager'),
  (2, 'Diya Patel', 'Frontend Developer'),
  (3, 'Kabir Rao', 'Backend Developer'),
  (4, 'Ananya Iyer', 'UX Designer'),
  (5, 'Ishaan Mehta', 'QA Engineer'),
  (6, 'Meera Nair', 'Data Analyst'),
  (7, 'Rohan Das', 'DevOps Engineer'),
  (8, 'Sara Khan', 'Business Analyst');

INSERT IGNORE INTO Project (project_id, name, start_date, deadline) VALUES
  (1, 'Customer Portal Refresh', DATE_SUB(CURDATE(), INTERVAL 120 DAY), DATE_ADD(CURDATE(), INTERVAL 15 DAY)),
  (2, 'Inventory Intelligence', DATE_SUB(CURDATE(), INTERVAL 120 DAY), DATE_ADD(CURDATE(), INTERVAL 25 DAY)),
  (3, 'Mobile Onboarding', DATE_SUB(CURDATE(), INTERVAL 120 DAY), DATE_ADD(CURDATE(), INTERVAL 60 DAY)),
  (4, 'Platform Reliability', DATE_SUB(CURDATE(), INTERVAL 120 DAY), DATE_ADD(CURDATE(), INTERVAL 90 DAY)),
  (5, 'Legacy Billing Cleanup', DATE_SUB(CURDATE(), INTERVAL 120 DAY), DATE_SUB(CURDATE(), INTERVAL 2 DAY));

INSERT IGNORE INTO Task (task_id, project_id, emp_id, title, priority, status, due_date) VALUES
  (1, 1, 2, 'Build account overview page', 'HIGH', 'IN_PROGRESS', DATE_ADD(CURDATE(), INTERVAL 4 DAY)),
  (2, 1, 3, 'Add profile API endpoints', 'URGENT', 'TODO', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
  (3, 1, 4, 'Review accessibility states', 'MEDIUM', 'TODO', DATE_ADD(CURDATE(), INTERVAL 8 DAY)),
  (4, 1, 5, 'Create portal regression suite', 'HIGH', 'TODO', DATE_ADD(CURDATE(), INTERVAL 10 DAY)),
  (5, 1, 1, 'Approve navigation design', 'LOW', 'DONE', DATE_SUB(CURDATE(), INTERVAL 12 DAY)),
  (6, 1, 2, 'Implement saved preferences', 'MEDIUM', 'TODO', DATE_ADD(CURDATE(), INTERVAL 12 DAY)),
  (7, 1, NULL, 'Confirm analytics events', 'LOW', 'TODO', DATE_ADD(CURDATE(), INTERVAL 14 DAY)),
  (8, 2, 6, 'Define inventory metrics', 'HIGH', 'DONE', DATE_SUB(CURDATE(), INTERVAL 10 DAY)),
  (9, 2, 3, 'Create stock summary query', 'URGENT', 'IN_PROGRESS', DATE_SUB(CURDATE(), INTERVAL 2 DAY)),
  (10, 2, 2, 'Build replenishment chart', 'MEDIUM', 'TODO', DATE_ADD(CURDATE(), INTERVAL 7 DAY)),
  (11, 2, 5, 'Validate import edge cases', 'HIGH', 'TODO', DATE_ADD(CURDATE(), INTERVAL 16 DAY)),
  (12, 2, 1, 'Review supplier workflow', 'LOW', 'DONE', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
  (13, 2, NULL, 'Document stock thresholds', 'LOW', 'TODO', DATE_ADD(CURDATE(), INTERVAL 20 DAY)),
  (14, 3, 4, 'Prototype onboarding steps', 'HIGH', 'DONE', DATE_SUB(CURDATE(), INTERVAL 20 DAY)),
  (15, 3, 2, 'Implement welcome screens', 'URGENT', 'IN_PROGRESS', DATE_ADD(CURDATE(), INTERVAL 12 DAY)),
  (16, 3, 3, 'Add identity verification API', 'HIGH', 'TODO', DATE_ADD(CURDATE(), INTERVAL 20 DAY)),
  (17, 3, 5, 'Test signup on small screens', 'MEDIUM', 'TODO', DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
  (18, 3, 1, 'Confirm legal copy', 'LOW', 'DONE', DATE_SUB(CURDATE(), INTERVAL 8 DAY)),
  (19, 3, NULL, 'Prepare release checklist', 'LOW', 'TODO', DATE_ADD(CURDATE(), INTERVAL 45 DAY)),
  (20, 4, 7, 'Add service health probes', 'URGENT', 'DONE', DATE_SUB(CURDATE(), INTERVAL 15 DAY)),
  (21, 4, 3, 'Configure API rate metrics', 'HIGH', 'IN_PROGRESS', DATE_ADD(CURDATE(), INTERVAL 18 DAY)),
  (22, 4, 7, 'Automate staging deployment', 'HIGH', 'TODO', DATE_ADD(CURDATE(), INTERVAL 28 DAY)),
  (23, 4, 5, 'Run resilience test plan', 'MEDIUM', 'TODO', DATE_ADD(CURDATE(), INTERVAL 42 DAY)),
  (24, 4, 6, 'Review incident trends', 'LOW', 'DONE', DATE_SUB(CURDATE(), INTERVAL 3 DAY)),
  (25, 4, 1, 'Publish operations handoff', 'MEDIUM', 'TODO', DATE_ADD(CURDATE(), INTERVAL 55 DAY)),
  (26, 5, 3, 'Identify duplicate invoices', 'HIGH', 'TODO', DATE_SUB(CURDATE(), INTERVAL 12 DAY)),
  (27, 5, 6, 'Reconcile tax code mapping', 'URGENT', 'IN_PROGRESS', DATE_SUB(CURDATE(), INTERVAL 8 DAY)),
  (28, 5, 5, 'Verify historical adjustments', 'MEDIUM', 'DONE', DATE_SUB(CURDATE(), INTERVAL 15 DAY)),
  (29, 5, 2, 'Remove unused billing flags', 'LOW', 'TODO', DATE_SUB(CURDATE(), INTERVAL 4 DAY)),
  (30, 5, 1, 'Sign off cleanup report', 'MEDIUM', 'DONE', DATE_SUB(CURDATE(), INTERVAL 3 DAY));
