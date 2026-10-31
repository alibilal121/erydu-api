# Daybook API Documentation

## Authentication
Most endpoints require a JWT token passed in the `Authorization` header as `Bearer <token>`.

## Endpoints

### Users
- `POST /api/users/register` – Register a new user
- `POST /api/users/login` – Login and receive a token
- `GET /api/users/profile` – Get current user info (auth required)

### Widgets
- `GET /api/widgets` – List approved widgets
- `GET /api/widgets/:id` – Get a specific widget
- `POST /api/widgets/:id/install` – Install a widget (auth)
- `DELETE /api/widgets/:id/uninstall` – Uninstall (auth)
- `GET /api/widgets/user/installed` – Get installed widgets (auth)

### Submissions
- `POST /api/submissions` – Submit a new widget (auth)
- `GET /api/submissions/pending` – List pending submissions (admin)
- `PUT /api/submissions/:id/approve` – Approve submission (admin)
- `PUT /api/submissions/:id/reject` – Reject submission (admin)

### Points
- `POST /api/points/sync` – Sync points for a day (auth)
- `GET /api/points` – Get points for a date range (auth)
- `GET /api/points/total` – Get total points (auth)

### Admin
- `GET /api/admin/users` – List users (admin)
- `PUT /api/admin/users/role` – Update user role (admin)
- `GET /api/admin/widgets` – List all widgets (admin)
- `GET /api/admin/submissions` – List all submissions (admin)
- `GET /api/admin/activity` – Get activity logs (admin)

### Settings
- `GET /api/settings` – Get user settings (auth)
- `POST /api/settings` – Set a user setting (auth)

## Error Responses
All errors follow the format: `{ "error": "message" }`
