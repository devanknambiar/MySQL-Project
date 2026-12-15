# Orbit - Project Management and Task Tracking

A full-stack project and task management dashboard backed by MySQL. Managers can maintain employees and projects, assign prioritized work, review project progress, and inspect workload, overdue tasks, upcoming deadlines, and employee performance.

## Features

- Database-backed employee, project, and task CRUD.
- Optional task assignees; employee removal preserves tasks as unassigned.
- Project and task date validation, input validation, foreign keys, and CHECK constraints.
- Task filtering by employee, project, priority, and status; priority/due-date ordering.
- Live dashboard summary, task status and priority charts, employee workload, project progress, and upcoming deadlines.
- Workload, project completion, overdue, above-average workload, unassigned employee, busy-project, and ranking reports.
- MySQL overdue-task view, three integrity triggers, nine reporting procedures, and scripts for the required SQL operations.
- Responsive layouts for desktop, tablet, and mobile.

## Technology

- Frontend: React 18, Vite, React Router, Axios, Recharts, Lucide icons, custom responsive CSS.
- Backend: Node.js ES modules, Express, mysql2, dotenv, express-validator.
- Database: MySQL 8.0+.

## Architecture

The frontend is a Vite single-page application. It calls a REST API hosted by Express. Express routes validate input and call controllers; controllers coordinate models; models use parameterized SQL with a MySQL connection pool. Dashboard calculations and reports are calculated by MySQL, not hardcoded in the browser.

## Database schema

The `project_management_db` database has `Employee`, `Project`, and `Task` tables. Tasks require a project, can have a nullable employee, and use constrained priority/status values. See [docs/database-design.md](./docs/database-design.md) for the ER diagram and relationship behavior.

## Folder structure

```text
backend/       Express API, MVC controllers/models, validation, and tests
database/      schema, sample data, reporting queries, view, triggers, stored procedures
docs/          database, API, and workflow documentation
frontend/      React/Vite dashboard, services, pages, components, styles
```

## Requirements

- Node.js 20 or later and npm.
- MySQL 8.0.16 or later (CHECK constraints are enforced from 8.0.16).
- MySQL Workbench is optional; the scripts can also be run with the MySQL CLI.

## Installation and database setup

Open PowerShell at the project root (`E:\mysqlproject`).

1. Configure `backend/.env` with your local MySQL connection values. This ignored file is created for your credentials; do not paste passwords or access keys into chat. `backend/.env.example` documents the variables.

   ```dotenv
   PORT=5000
   CLIENT_ORIGIN=http://localhost:5173
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your-local-mysql-password
   DB_NAME=project_management_db
   DB_CONNECTION_LIMIT=10
   ```

   MySQL public-key retrieval is enabled only for loopback hosts (`localhost`, `127.0.0.1`, or `::1`). For a remote MySQL server, configure TLS or a trusted server public key.

   If your local MySQL account has no password, leave `DB_PASSWORD` empty. No third-party access key is needed.

2. From the backend directory, run the initialization script:

   ```powershell
   cd backend
   npm run db:init
   ```

   The command creates the schema, adds sample data only when the database is empty, and creates the view, stored procedures, and triggers.

   Alternatively, in MySQL Workbench, run `database/schema.sql`, `database/sample_data.sql`, `database/views.sql`, `database/stored_procedures.sql`, and `database/triggers.sql`, in that order. If `mysql.exe` is on PATH, you can run these from Command Prompt at the project root:

   ```cmd
   mysql -u root -p < database\schema.sql
   mysql -u root -p project_management_db < database\sample_data.sql
   mysql -u root -p project_management_db < database\views.sql
   mysql -u root -p project_management_db < database\stored_procedures.sql
   mysql -u root -p project_management_db < database\triggers.sql
   ```

## Install and run

Use two terminals from the project root:

```powershell
cd backend
npm install
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the frontend terminal (normally `http://127.0.0.1:5173`). The API allows both `localhost:5173` and `127.0.0.1:5173` for local development. The frontend API URL is configured in the ignored `frontend/.env.local` file; its example is `frontend/.env.example`.

The API listens at `http://localhost:5000`. Check `http://localhost:5000/api/health` for database connectivity. The API returns an explicit connection error if MySQL is not reachable or configured.

## API

The API base URL is `http://localhost:5000/api`. The API includes employee, project, task, dashboard, and reporting routes. See [docs/api-documentation.md](./docs/api-documentation.md) for the route table and request bodies.

## SQL query examples

Run `database/queries.sql` for the required examples:

1. Priority/due-date sorting using `ORDER BY`.
2. Overdue task selection with `CURDATE()`.
3. Employee workload with `GROUP BY`.
4. Projects with more than three pending tasks using `HAVING`.
5. Task/project/employee `INNER JOIN`.
6. Employees without tasks using `LEFT JOIN` and `IS NULL`.
7. Per-project task completion counts and percentage.
8. Above-average workload subquery that includes employees with no tasks.
9. Projects due within the next 30 days.
10. `vw_overdue_tasks`.
11. Bonus employee completion ranking using `RANK()`.

## Triggers and stored procedures

The triggers in [database/triggers.sql](./database/triggers.sql) enforce the date rules directly in MySQL, including when records are changed outside the API:

| Trigger | Event | Rule |
|---|---|---|
| `trg_task_validate_project_dates_insert` | Before task insert | Rejects a task whose due date is outside its project's dates. |
| `trg_task_validate_project_dates_update` | Before task update | Applies the same due-date rule when a task is edited or reassigned. |
| `trg_project_validate_task_dates_update` | Before project update | Rejects project date changes that would exclude an existing task's due date. |

The procedures in [database/stored_procedures.sql](./database/stored_procedures.sql) use `SQL SECURITY INVOKER`:

| Procedure | Purpose |
|---|---|
| `sp_list_tasks_sorted()` | Lists tasks by urgency, then due date. |
| `sp_overdue_tasks()` | Lists incomplete overdue tasks from `vw_overdue_tasks`. |
| `sp_employee_workload()` | Returns assigned, completed, and pending counts for every employee. |
| `sp_projects_with_more_than_three_pending_tasks()` | Finds projects with more than three TODO or IN_PROGRESS tasks. |
| `sp_project_completion()` | Returns task counts and completion percentage by project. |
| `sp_employee_ranking()` | Ranks all employees by completed tasks, including employees with zero. |
| `sp_employees_without_tasks()` | Finds employees with no assigned tasks. |
| `sp_employees_above_average_workload()` | Finds employees above the average workload, including zero-task employees in the average. |
| `sp_upcoming_projects()` | Lists project deadlines from today through the next 30 days. |

Run a procedure in MySQL Workbench or the MySQL CLI, for example:

```sql
CALL sp_employee_workload();
CALL sp_employee_ranking();
```

`npm run db:init` creates or refreshes these database objects without deleting project data. `npm run db:verify` executes the required SQL queries, calls all nine procedures, and confirms that all three triggers reject invalid date changes.

## Testing and build

```powershell
cd backend
npm test
npm run db:verify
npm run smoke
```

```powershell
cd frontend
npm test
npm run build
```

The tests cover date rules and frontend formatting helpers. `npm run db:verify` runs the ten required SQL examples plus the bonus rank query against the configured database. `npm run smoke` probes the API and exercises employee, project, and task CRUD (including employee unassignment and project cascade deletion), then cleans up its test records.

## Screenshots

No screenshots are included yet. Add application captures under `docs/screenshots/` and link them here when available.

## Project workflow

See [docs/project-workflow.md](./docs/project-workflow.md) for the database setup and end-to-end application flow.
