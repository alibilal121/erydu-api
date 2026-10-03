# Teacher access map

Date: 2026-10-03

Scope: repository code only. Live server, live database, and runtime behavior are not verified.

## Backend teacher endpoints

| Endpoint | Protection | Access check | Status |
|---|---|---|---|
| GET /school/teacher/classes | `auth` + `teacherOnly` | `teacherOnly` reads `users.role` from the database on every request and permits `teacher`, `admin`, `developer` | OK |
| GET /school/teacher/classes/:id | `auth` + `teacherOnly` | Teachers may read only their own class; `admin` and `developer` may read any class | OK |

Source: `routes/school/teacherRoutes.js`.

## Admin teacher-facing page

| Page | Route protection | Feature gate | Status |
|---|---|---|---|
| Teacher dashboard | `PrivateRoute` with no `roles` restriction in `src/App.jsx` | `/teacher` maps to `curriculum` in `src/config/routeFeatures.js`; `Layout.jsx` checks the user's feature access | GAP |

The navigation item for `/teacher` is labelled “Teacher dashboard” and is also gated by the `curriculum` feature in `src/components/navConfig.js`. However, the actual route is registered as `<PrivateRoute><Layout><TeacherDashboard /></Layout></PrivateRoute>`, unlike `/my-content`, which explicitly uses `roles={['teacher']}`.

The route-feature guard therefore establishes feature access, but the route itself does not establish that only teachers can reach the page. The checked code does not prove that the `curriculum` feature is teacher-only, and the route is directly reachable by any authenticated user who has that feature.

## Admin-only exposure review

No teacher access to an API admin-only endpoint was established from the checked backend teacher routes. The teacher API routes enforce the database role on every request and do not weaken the documented auth model.

The frontend teacher dashboard is a GAP because its route lacks an explicit teacher-role restriction. This needs security/access review before any change.

## Recommended owner action

Review `daybook-admin/src/App.jsx` for the `/teacher` route and ensure the page is reachable only by the intended teacher role and appropriate feature access. This file is outside this agent's allowed code-file scope, so this agent must not modify it.

## Verification limits

- Read from repository code; no app or tests were run.
- Live server and live database are not verified.
- The complete implementation of `TeacherDashboard` was not independently verified because the repository path search did not return a readable page file in this run.
- Runtime behavior of feature access is not verified.
