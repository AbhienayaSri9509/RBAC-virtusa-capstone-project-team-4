# Gatehouse — Role-Based Access Portal

**SEC · Team 4** — Sanjay S, Raveen T, Rakesh R, Abhienaya Sri S, Afra Mariyam A

A portal with separate navigation and protected pages for **administrators** and **regular users**.
Frontend in **Vue.js 3**, backend in **Node.js + Express**.

| Requirement | Where it lives |
|---|---|
| **Frontend** — Role and permission data | `frontend/src/constants/roles.js`, `frontend/src/stores/auth.js` (Pinia) |
| **Frontend** — Navigation visibility rules | `frontend/src/config/navigation.js` + `components/AppSidebar.vue` |
| **Frontend** — Route guards | `frontend/src/router/guards.js` + route `meta` in `router/index.js` |
| **Frontend** — Unauthorized page handling | `views/errors/UnauthorizedView.vue` (403), `NotFoundView.vue` (404), axios interceptor in `api/http.js` |
| **Backend** — Roles and permissions | `backend/src/config/roles.js` |
| **Backend** — Authorization middleware | `backend/src/middleware/authenticate.js`, `backend/src/middleware/authorize.js` |

---

## 1. Run it

You need **Node.js 18 or newer** (`node -v` to check).

```bash
# from the project root
npm run setup        # installs root, backend and frontend packages
npm run dev          # starts backend (5000) + frontend (5173) together
```

Open **http://localhost:5173**

<details>
<summary>Prefer two terminals?</summary>

```bash
# terminal 1
cd backend
cp .env.example .env      # Windows: copy .env.example .env
npm install
npm run dev

# terminal 2
cd frontend
npm install
npm run dev
```
</details>

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@sec.edu` | `Admin@123` |
| Regular user | `user@sec.edu` | `User@123` |
| Regular user | `raveen@sec.edu`, `rakesh@sec.edu` | `User@123` |
| Administrator | `afra@sec.edu` | `User@123` |
| Suspended user | `suspended@sec.edu` | `User@123` (login is refused) |

The login page has one-click buttons that fill the first two.
Reset all data any time with `npm run seed` (inside `backend/`) or `npm run reset` (root).

---

## 2. What each role sees

| | Administrator | Regular user |
|---|---|---|
| Lands on | `/admin` — Admin overview | `/dashboard` — Workspace |
| Sidebar | Overview · Users · Roles & permissions · Audit log · Profile | Dashboard · My tasks · Profile |
| Accent colour | Amber | Green |
| Can open `/tasks` | No → 403 page | Yes |
| Can open `/admin/*` | Yes | No → 403 page |

Admins manage people, not their private data — so admins can't see users' tasks either.

---

## 3. How the protection works

```
Browser                                   Server
───────                                   ──────
Login ───────── POST /api/auth/login ───▶ bcrypt check → JWT { sub, role }
                ◀── token + user + permissions

Every page change
  router.beforeEach  ── checks meta.roles / meta.permission
     ├─ not signed in   → /login?redirect=…
     ├─ wrong role/perm → /unauthorized   (403 page)
     └─ ok              → page loads

Every API call (axios adds Bearer token)
                         ─────────────▶  authenticate   → 401 if no / bad token
                                         authorizeRoles → 403 + audit log
                                         requirePermission → 403 + audit log
  axios interceptor ◀── 401 → back to login
                    ◀── 403 → /unauthorized
```

**Why two layers?** The Vue guard is for user experience — people never see a page they can't use.
The Express middleware is the real security — even someone calling the API with Postman or curl is
blocked, and the attempt shows up in the admin's **Audit log**.

### Details worth mentioning in a review

- **One rule, two uses.** `utils/access.js → checkAccess()` is called by the router guard *and* the
  sidebar. A menu item shows only if its route would let you in, so the menu and the guard can never disagree.
- **Roles vs permissions.** Roles (`admin`, `user`) bundle permissions (`users:manage`, `tasks:view`, …).
  Routes and endpoints check permissions, so adding e.g. a `moderator` role is one entry in `roles.js` on each side.
- **Role changes are instant.** `authenticate` re-reads the user from the database on every request
  instead of trusting the role inside the token. Promote/demote/suspend takes effect on the next click.
- **No self-promotion.** `/api/auth/register` ignores any `role` in the body — new sign-ups are always `user`.
- **Safety rails.** Admins can't change their own role, suspend or delete themselves, and the last active admin can't be removed.
- **Element-level checks.** `v-can="'users:manage'"` hides buttons the user isn't allowed to use (see `directives/can.js`).
- **Redirect after login.** Visiting `/admin/users` while signed out → login → back to `/admin/users` (if your role allows it).

---

## 4. Try it (2-minute demo)

1. Sign in as **user@sec.edu** → green workspace, only 3 menu items.
2. On the dashboard, click **Open admin page** → blocked by the **route guard**, 403 page explains why.
3. Back on the dashboard, click **Call admin API** → the raw `HTTP 403` JSON from the **Express middleware**.
4. Type `/admin/roles` in the address bar → same 403 page. Type `/anything` → 404 page.
5. Sign out, sign in as **admin@sec.edu** → amber admin console.
6. **Audit log** → filter "Access denied" → both of the user's attempts are there.
7. **Users** → change Abhienaya's role to Administrator. Sign in as her again → admin menu.
8. Suspend a user → their next request kicks them back to the login page.

---

## 5. API reference

All routes are under `/api`. 🔒 = needs `Authorization: Bearer <token>`.

| Method | Path | Guard | Purpose |
|---|---|---|---|
| POST | `/auth/login` | — | Sign in, returns token + permissions |
| POST | `/auth/register` | — | Create a regular user |
| GET | `/auth/me` | 🔒 | Current user + permissions |
| GET | `/profile` | 🔒 `profile:view` | Own profile |
| PUT | `/profile` | 🔒 `profile:edit` | Update name / department |
| PUT | `/profile/password` | 🔒 `profile:edit` | Change password |
| GET | `/tasks` | 🔒 `tasks:view` | Own tasks |
| POST / PATCH / DELETE | `/tasks[/:id]` | 🔒 `tasks:manage` | Manage own tasks |
| GET | `/users` | 🔒 `users:view` | List users (`?search=&role=&status=`) |
| POST / PATCH / DELETE | `/users[/:id]` | 🔒 `users:manage` | Create, change role/status, delete |
| GET | `/admin/stats` | 🔒 role `admin` + `stats:view` | Dashboard numbers |
| GET | `/admin/audit-logs` | 🔒 role `admin` + `audit:view` | Security log (`?type=`) |
| GET | `/admin/roles` | 🔒 role `admin` + `roles:view` | Role/permission matrix |

Error shape (every error):

```json
{ "error": "Forbidden", "code": "FORBIDDEN", "message": "This action needs the admin role.",
  "required": { "roles": ["admin"] }, "yourRole": "user" }
```

---

## 6. Project structure

```
gatehouse/
├── package.json                 root scripts (setup, dev, build, start)
├── backend/
│   ├── .env.example
│   ├── data/                    db.json is created here on first run
│   └── src/
│       ├── server.js            Express app, mounts routes
│       ├── config/roles.js      ROLES, PERMISSIONS, ROLE_PERMISSIONS
│       ├── data/store.js        JSON-file data layer
│       ├── data/seed.js         demo accounts
│       ├── middleware/
│       │   ├── authenticate.js  JWT → req.user (401)
│       │   ├── authorize.js     authorizeRoles / requirePermission (403 + audit)
│       │   └── errorHandler.js
│       └── routes/              auth, users, admin, tasks, profile
└── frontend/
    ├── vite.config.js           /api proxy → :5000
    └── src/
        ├── main.js
        ├── api/                 axios instance + 401/403 interceptors, services
        ├── constants/roles.js   role & permission data
        ├── config/navigation.js sidebar definition
        ├── stores/auth.js       Pinia: user, permissions, hasRole(), can()
        ├── router/              routes with meta + guards.js
        ├── utils/access.js      checkAccess() — shared by guard & sidebar
        ├── directives/can.js    v-can
        ├── layouts/             AuthLayout, AppLayout
        ├── components/          Sidebar, RoleBadge, Icon, Toasts, PageHeader
        └── views/
            ├── auth/            Login, Register
            ├── admin/           Dashboard, Users, Roles, AuditLog
            ├── user/            Dashboard, Tasks
            ├── shared/          Profile
            └── errors/          403 Unauthorized, 404 Not found
```

## 7. Production build

```bash
npm run build     # builds the Vue app into frontend/dist
npm start         # Express serves the API and the built app on http://localhost:5000
```

## Tech stack

Vue 3 (Composition API, `<script setup>`) · Vue Router 4 · Pinia · Axios · Vite ·
Node.js · Express 4 · JSON Web Tokens · bcryptjs · dotenv · CORS

Data is stored in `backend/data/db.json` so the project runs with zero database setup.
`store.js` is the only file that touches it — swap it for MongoDB or MySQL without changing any route.
# RBAC-virtusa-capstone-project-team-4
