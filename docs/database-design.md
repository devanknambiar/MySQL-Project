# Database design

The database uses three InnoDB tables in `project_management_db`.

| Table | Purpose | Important rules |
|---|---|---|
| `Employee` | Team members and their roles | `emp_id` primary key; name and role required |
| `Project` | Project schedule | `project_id` primary key; deadline must be on or after start date |
| `Task` | Work items for a project | References one project and optionally an employee; priority and status constrained to supported values |

Deleting a project cascades to its tasks. Deleting an employee preserves tasks and clears their assignee. Updating referenced IDs cascades. The API and triggers in `database/triggers.sql` enforce task due dates against project dates and reject project date edits that would place existing tasks outside the project window.

`database/stored_procedures.sql` defines procedures for sorted task lists, overdue tasks, employee workload and ranking, project completion, upcoming deadlines, employees without tasks, above-average workload, and projects with more than three pending tasks. These use `SQL SECURITY INVOKER`.

```mermaid
erDiagram
  Employee ||--o{ Task : assigned_to
  Project ||--o{ Task : contains
  Employee {
    int emp_id PK
    varchar name
    varchar role
  }
  Project {
    int project_id PK
    varchar name
    date start_date
    date deadline
  }
  Task {
    int task_id PK
    int project_id FK
    int emp_id FK
    varchar title
    varchar priority
    varchar status
    date due_date
  }
```

`database/schema.sql` creates the schema and indexes. `database/sample_data.sql` inserts eight employees, five projects, and thirty tasks; all date expressions are relative to the day the script is run. `database/views.sql` defines the overdue task view. `database/queries.sql` contains the required reporting queries and bonus ranking example.
