import 'dotenv/config';
import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
import { getMysqlConnectionOptions } from '../config/mysqlConnectionOptions.js';

const connection = await mysql.createConnection({
  ...getMysqlConnectionOptions(),
  database: process.env.DB_NAME || 'project_management_db',
  multipleStatements: true
});

try {
  const sql = await readFile(new URL('../../database/queries.sql', import.meta.url), 'utf8');
  const [results] = await connection.query(sql);
  const resultSets = Array.isArray(results) && results.length > 1 ? results.filter(Array.isArray) : [];
  if (resultSets.length !== 11) {
    throw new Error(`Expected 11 SQL query result sets; received ${resultSets.length}.`);
  }

  const [employees] = await connection.execute('SELECT COUNT(*) AS count FROM Employee');
  const [projects] = await connection.execute('SELECT COUNT(*) AS count FROM Project');
  const [tasks] = await connection.execute('SELECT COUNT(*) AS count FROM Task');
  const [overdue] = await connection.execute(
    `SELECT COUNT(*) AS invalid_rows FROM vw_overdue_tasks WHERE status = 'DONE' OR due_date >= CURDATE()`
  );
  if (Number(employees[0].count) < 8 || Number(projects[0].count) < 5 || Number(tasks[0].count) < 30) {
    throw new Error('Sample data check failed: expected at least 8 employees, 5 projects, and 30 tasks.');
  }
  if (Number(overdue[0].invalid_rows) !== 0) {
    throw new Error('Overdue view check failed: it contains completed or non-overdue tasks.');
  }

  const procedures = [
    'sp_list_tasks_sorted',
    'sp_overdue_tasks',
    'sp_employee_workload',
    'sp_projects_with_more_than_three_pending_tasks',
    'sp_project_completion',
    'sp_employee_ranking',
    'sp_employees_without_tasks',
    'sp_employees_above_average_workload',
    'sp_upcoming_projects'
  ];
  for (const procedure of procedures) {
    const [callResults] = await connection.query(`CALL ${procedure}()`);
    const rows = Array.isArray(callResults) ? callResults.find(Array.isArray) : null;
    if (!rows || rows.length === 0) throw new Error(`${procedure} returned no rows.`);
  }

  async function expectTriggerRejection(label, query, values) {
    try {
      await connection.execute(query, values);
      throw new Error(`${label} trigger did not reject invalid dates.`);
    } catch (error) {
      if (error.sqlState !== '45000') throw error;
    }
  }

  const [taskRows] = await connection.execute(
    'SELECT task_id, project_id FROM Task ORDER BY task_id LIMIT 1'
  );
  if (!taskRows.length) throw new Error('Trigger checks need a task with a project.');
  const { task_id: taskId, project_id: projectId } = taskRows[0];
  await expectTriggerRejection(
    'Task insert',
    `INSERT INTO Task (project_id, emp_id, title, priority, status, due_date)
     SELECT project_id, NULL, 'Trigger validation probe', 'LOW', 'TODO', DATE_SUB(start_date, INTERVAL 1 DAY)
     FROM Project WHERE project_id = ?`,
    [projectId]
  );
  await expectTriggerRejection(
    'Task update',
    `UPDATE Task
     SET due_date = (SELECT DATE_SUB(start_date, INTERVAL 1 DAY) FROM Project WHERE project_id = ?)
     WHERE task_id = ?`,
    [projectId, taskId]
  );
  await expectTriggerRejection(
    'Project update',
    `UPDATE Project
     SET start_date = DATE_ADD(deadline, INTERVAL 1 DAY),
       deadline = DATE_ADD(deadline, INTERVAL 1 DAY)
     WHERE project_id = ?`,
    [projectId]
  );

  console.log(`Verified ${resultSets.length} SQL query result sets.`);
  console.log(`Verified ${procedures.length} stored procedures.`);
  console.log('Task insert/update and project update triggers rejected invalid date changes.');
  console.log(`Rows present: ${employees[0].count} employees, ${projects[0].count} projects, ${tasks[0].count} tasks.`);
  console.log('Overdue view constraints passed.');
} catch (error) {
  console.error(`Database verification failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await connection.end();
}
