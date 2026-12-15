# API documentation

Base URL: `http://localhost:5000/api`

All responses use JSON except successful deletes, which return `204 No Content`. Validation errors return `400` with an `error` and field-specific `details`. Missing records return `404`; duplicate records return `409`.

## Employees

| Method | Path | Purpose |
|---|---|---|
| GET | `/employees` | List employees with assigned task counts |
| GET | `/employees/:id` | Employee details and task count |
| POST | `/employees` | Create `{ "name": "Alex Doe", "role": "Engineer" }` |
| PUT | `/employees/:id` | Replace employee name and role |
| DELETE | `/employees/:id` | Delete employee; assigned tasks become unassigned |
| GET | `/employees/:id/tasks` | List tasks assigned to employee |

## Projects

| Method | Path | Purpose |
|---|---|---|
| GET | `/projects` | List projects with task counts, completion, and upcoming-deadline indicator |
| GET | `/projects/:id` | Project details and task counts |
| POST | `/projects` | Create `{ "name": "Website", "start_date": "2026-01-01", "deadline": "2026-02-01" }` |
| PUT | `/projects/:id` | Update project; dates cannot exclude existing task due dates |
| DELETE | `/projects/:id` | Delete project and its tasks |
| GET | `/projects/:id/tasks` | List project tasks |

## Tasks

| Method | Path | Purpose |
|---|---|---|
| GET | `/tasks` | List tasks ordered by priority then due date |
| GET | `/tasks/filter` | Same listing with optional `project_id`, `emp_id`, `priority`, and `status` query parameters |
| GET | `/tasks/:id` | Task details |
| POST | `/tasks` | Create a task |
| PUT | `/tasks/:id` | Update all task fields |
| PATCH | `/tasks/:id/status` | Update `{ "status": "IN_PROGRESS" }` |
| DELETE | `/tasks/:id` | Delete a task |
| GET | `/tasks/overdue` | List incomplete tasks with past due dates |

Task create/update JSON fields: `project_id`, nullable `emp_id`, `title`, `priority` (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), `status` (`TODO`, `IN_PROGRESS`, `DONE`), and `due_date`. The API confirms the employee/project exist and ensures due date falls within the project schedule.

## Dashboard and reports

| Method | Path | Purpose |
|---|---|---|
| GET | `/dashboard/summary` | Employee, project, task, completed, pending, and overdue totals |
| GET | `/dashboard/workload` | Per-employee task counts |
| GET | `/dashboard/completion` | Per-project completion counts and percentage |
| GET | `/dashboard/priority` | Task counts per priority |
| GET | `/reports/employee-workload` | Employee workload report |
| GET | `/reports/project-completion` | Project completion and deadline report |
| GET | `/reports/overdue` | Overdue view report |
| GET | `/reports/employee-ranking` | Completed-task ranking using SQL `RANK()` |
| GET | `/reports/additional` | Employees without tasks, above-average workload, busy projects, upcoming projects, and task status counts |
| GET | `/health` | Database connectivity probe |
