# Admin-only To-Do List (SMS)

## Scope
- Implemented as an **Admin-only** experimental feature on branch `experiment/origin-main` (based on latest `origin/main`).
- No Student/Faculty To-Do routes, UI, APIs, or DB behavior were added.
- Existing cookie-based JWT auth (`sms_token` HttpOnly), CSRF, CORS, and Axios `withCredentials` flow were preserved.

## What was added
- Admin-owned task table: `admin_todo_task` (MySQL), linked to `admin_credentials(username)`.
- Backend native-Hibernate flow:
  - `Model` -> `Hibernate XML Mapping` -> `DAO` -> `DAOImpl` -> `Service` -> `ServiceImpl` -> `Controller`
- Admin UI page: `Admin To-Do List` (create/edit/delete/list/filter, mark pending/completed).
- Admin navigation + route + dashboard card entry.

## Ownership / Security
- Task owner is **never** taken from frontend payload/query.
- Backend reads authenticated admin identity from Spring Security context (`Authentication.getName()`).
- All DAO operations are scoped by `todo_id + admin_username`.
- Endpoints are under `/admin/todos` and protected by existing `/admin/**` ADMIN rule.
- CSRF remains enabled for unsafe requests (frontend Axios already sends `X-XSRF-TOKEN`).

## API Endpoints
- `GET /admin/todos?status=PENDING|COMPLETED` (optional status)
- `POST /admin/todos`
- `GET /admin/todos/{todoId}`
- `PUT /admin/todos/{todoId}`
- `PATCH /admin/todos/{todoId}/status`
- `DELETE /admin/todos/{todoId}`

### Create/Update body
```json
{
  "title": "Prepare CA marks review",
  "description": "Check pending uploads",
  "priority": "HIGH",
  "status": "PENDING",
  "dueDate": "2026-12-20"
}
```

### Status body
```json
{ "status": "COMPLETED" }
```

## SQL (executed by user after confirmation)
The final SQL (collation-corrected to match `admin_credentials.username` = `utf8mb4_unicode_ci`) was executed by the user in MySQL CLI. It is also recorded in `SMS_Backend/SQLQuery.md`.

## Files added/updated (feature)
### Backend
- `SMS_Backend/src/main/java/com/example/demo/model/AdminTodoTask.java`
- `SMS_Backend/src/main/resources/AdminTodoTask.hbm.xml`
- `SMS_Backend/src/main/java/com/example/demo/dao/AdminTodoTaskDao.java`
- `SMS_Backend/src/main/java/com/example/demo/daoimpl/AdminTodoTaskDaoImpl.java`
- `SMS_Backend/src/main/java/com/example/demo/service/AdminTodoTaskService.java`
- `SMS_Backend/src/main/java/com/example/demo/serviceimpl/AdminTodoTaskServiceImpl.java`
- `SMS_Backend/src/main/java/com/example/demo/Controller/AdminTodoController.java`
- `SMS_Backend/src/main/java/com/example/demo/dto/request/AdminTodoRequest.java`
- `SMS_Backend/src/main/java/com/example/demo/dto/request/AdminTodoStatusRequest.java`
- `SMS_Backend/src/main/java/com/example/demo/dto/response/AdminTodoResponse.java`
- `SMS_Backend/src/main/java/com/example/demo/config/HibernateConfig.java` (registered mapping)
- `SMS_Backend/src/main/java/com/example/demo/exception/GlobalExceptionHandler.java` (clear 400/403 handling for request/permission errors)

### Frontend
- `SMS_Frontend/src/pages/admin/AdminTodoList.jsx`
- `SMS_Frontend/src/App.jsx` (admin route)
- `SMS_Frontend/src/pages/admin/AdminLayout.jsx` (nav item)
- `SMS_Frontend/src/pages/admin/AdminDashboard.jsx` (dashboard card)

### Docs
- `SMS_Backend/SQLQuery.md` (SQL appended)
- `SMS_Backend/URL.md` (endpoints appended)
- `SMS_Backend/SMS_Backend_Hierarchy.md` (updated hierarchy/notes)
- `Admin_Todo_List.md` (this file)
- `done by opencode.md` (changelog/report)

## Testing / Verification
- SQL execution: **confirmed by user** (table + indexes created successfully; verification output shared).
- Backend compile: `./mvnw -q -DskipTests compile` ✅ (PASS) in `SMS_Backend`.
- Frontend build: `npm run build` ✅ (PASS) in `SMS_Frontend`.
- Live runtime API/UI smoke test: **not executed by agent** in this turn (requires running backend+frontend against configured DB with auth session). Recommended manual smoke test:
  1. Login as Admin.
  2. Open Admin > To-Do List.
  3. Create, edit, mark completed/pending, delete a task.
  4. Confirm only logged-in admin's tasks are returned.

## Notes / Constraints preserved
- `hibernate.hbm2ddl.auto=none` unchanged.
- No JWT in browser storage.
- No schema changes to existing tables.
- No Student/Faculty To-Do functionality added.
