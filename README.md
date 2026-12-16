# Access Revocation Management System

A full-stack access-control portal for managing user identities and revoking or granting protected resource access. The application uses role-based authorization and records every grant/revoke action in an audit log.

## Project Overview

The system supports two account roles:

- **Users** can sign in, view their access status, and open protected resources only while their access is active.
- **Admins** can view all accounts, grant or revoke access for standard users, and filter the authorization audit history.

## Tech Stack

### Frontend

- React 18
- Vite 5
- React Router DOM
- Axios
- CSS

### Backend

- Node.js
- Express
- Mongoose
- MongoDB
- JSON Web Tokens (JWT)
- bcrypt
- CORS
- dotenv

### Deployment and Development

- Docker
- Docker Compose
- MongoDB 7
- Nginx (frontend container)

## User Roles and Permissions

| Role | Permissions |
| --- | --- |
| `USER` | Register, log in, view the account dashboard, view profile and access status, and access protected resources only when `ACTIVE` |
| `ADMIN` | All user capabilities, view the identity directory, grant access to users, revoke access from users, and view/filter access history |

### Access States

| State | Meaning |
| --- | --- |
| `NOT_GRANTED` | The account exists, but access has not yet been approved |
| `ACTIVE` | The account may access protected resources |
| `REVOKED` | The account's protected resource access has been revoked |

Admins cannot have their access granted or revoked through the current admin management actions.

## API Endpoints

All protected endpoints require:

```http
Authorization: Bearer <jwt-token>
```

### Health

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Check whether the API is running |

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a `USER` or `ADMIN` account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT |

Example registration body:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "secure-password",
  "role": "USER",
  "adminCode": ""
}
```

Admin registration requires `role: "ADMIN"` and a matching `ADMIN_SIGNUP_CODE`.

### Current User

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/me` | Authenticated | Return the current user's profile and access status |
| `GET` | `/api/user/resource` | Active user | Return protected content |

### Administration

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/users` | Admin | List all user accounts |
| `PUT` | `/api/admin/users/:id/grant` | Admin | Grant access to a standard user |
| `PUT` | `/api/admin/users/:id/revoke` | Admin | Revoke access from a standard user |
| `GET` | `/api/admin/history` | Admin | List access history |
| `GET` | `/api/admin/history?userId=:id` | Admin | Filter access history by user ID |

Example grant/revoke body:

```json
{
  "reason": "Approved by administrator"
}
```

## Database Schema

The application uses MongoDB and Mongoose with two collections.

### `users`

| Field | Type | Constraints | Description |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Primary key | Unique user identifier |
| `name` | `String` | Required | User's display name |
| `email` | `String` | Required, unique, lowercase | Login email |
| `passwordHash` | `String` | Required | bcrypt password hash |
| `role` | `String` | `USER` or `ADMIN` | Account role |
| `accessStatus` | `String` | `NOT_GRANTED`, `ACTIVE`, or `REVOKED` | Authorization state |
| `createdAt` | `Date` | Defaults to current time | Account creation time |

New users default to `role: "USER"` and `accessStatus: "NOT_GRANTED"`.

### `accesslogs`

| Field | Type | Constraints | Description |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Primary key | Unique audit event identifier |
| `userId` | `ObjectId` | Required, indexed, references `users._id` | Affected user |
| `action` | `String` | `GRANTED` or `REVOKED` | Authorization action |
| `reason` | `String` | Optional | Administrator-provided reason |
| `performedBy` | `ObjectId` | References `users._id` | Administrator who performed the action |
| `createdAt` | `Date` | Indexed descending, defaults to current time | Event timestamp |

## Project Structure

```text
access-revocation-system/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   └── vite.config.js
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
└── docker-compose.yml
```

## Run Locally

### Prerequisites

- Node.js 18 or later
- npm
- MongoDB 7, or Docker Desktop

### Option 1: Docker Compose

From `access-revocation-system/`:

```bash
docker compose up --build
```

Open:

- Frontend: <http://localhost:3000>
- Backend health: <http://localhost:8080/api/health>

Stop the containers:

```bash
docker compose down
```

To also remove the MongoDB volume:

```bash
docker compose down -v
```

The Compose setup uses these service URLs and environment values:

- MongoDB: `mongodb://mongo:27017/access_revocation`
- Backend: `8080`
- Frontend: `3000`
- Admin signup code: `my-secret-code`
- JWT secret: replace `your-super-secret-key` before production use

### Option 2: Run Services Manually

1. Start MongoDB locally on port `27017`.

2. Configure `access-revocation-system/backend/.env`:

```env
PORT=8080
MONGODB_URI=mongodb://localhost:27017/access_revocation
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRY=86400000
ADMIN_SIGNUP_CODE=replace-with-a-private-admin-code
CLIENT_ORIGIN=http://localhost:5173
```

3. Start the backend:

```bash
cd access-revocation-system/backend
npm install
npm run dev
```

4. Start the frontend in a second terminal:

```bash
cd access-revocation-system/frontend
npm install
npm run dev
```

Open:

- Frontend: <http://localhost:5173>
- Backend health: <http://localhost:8080/api/health>

## Live Links

- **Source repository:** <https://github.com/Anikeshsaha18/access-revocation-management-system>
- **Deployed frontend:** Not yet configured in this repository
- **Deployed backend:** Not yet configured in this repository

After deploying, replace the final two entries with the live frontend and API URLs.
