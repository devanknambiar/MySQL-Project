# Application workflow

1. Set the local MySQL connection values in `backend/.env`.
2. From `backend`, run `npm run db:init`. It applies the schema, adds sample data only to an empty database, and creates the view, stored procedures, and triggers.
   - In MySQL Workbench, run `database/schema.sql`, `database/sample_data.sql`, `database/views.sql`, `database/stored_procedures.sql`, and `database/triggers.sql` in that order.
3. Run `npm run db:verify` to execute all SQL examples and check procedure/trigger behavior against MySQL.
4. Start the API. It exposes `/api/health` to verify the database connection.
5. Start the Vite frontend. It reads `VITE_API_URL` from `frontend/.env.local`.
6. Add employees and projects, then create tasks with an optional assignee.
7. Use task filters or change status directly in the task list. MySQL remains the source of truth.
8. Dashboard charts and reports load from database-backed API endpoints.

Task due dates must fall on or between the selected project's start and deadline. Updating a project to exclude existing task dates is rejected. Employee deletion unassigns tasks, while project deletion removes its tasks.
