# Session Log — 2026-12-15

Summary of all changes made on `feat/user-management` (and `feat/role-checks` earlier in the session):

## 18:42 – 19:34 (PKT) — Role Enforcement (`feat/role-checks`, merged to `main` in `ba4dfdb`)
- Added `@EnableMethodSecurity` to `SecurityConfig.java`.
- Created and tested temporary `RoleTestController.java` (`/api/test/any`, `/manager`, `/admin`) against `ADMIN`, `MANAGER`, and `CASHIER` accounts.
- Synced `main` with `origin/main` and merged PR #10.

## 19:35 – 19:38 (PKT) — Admin User Management & Error Handling (`9d5167f`)
- Created `CreateUserRequest.java`, `UpdateUserRequest.java`, `UserResponse.java`, `UserService.java`, and `UserController.java` (`@PreAuthorize("hasRole('ADMIN')")` on `/api/users`).
- Added `GlobalExceptionHandler.java` (`@RestControllerAdvice`) for consistent JSON validation (`400`), status, and access-denied (`403`) responses.
- Updated `SecurityConfig.java` with CORS (`http://localhost:5173`) and `403` `accessDeniedHandler`.
- Deleted throwaway `RoleTestController.java` and verified `.\mvnw.cmd clean compile`.

## 21:33 – 21:44 (PKT) — Minimal React Frontend & User Reactivation
- Scaffolded React + TypeScript + Vite app in `frontend/` (`package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/`).
- Implemented `LoginPage.tsx`, `DashboardPage.tsx`, `UsersPage.tsx`, `api.ts`, and `auth.tsx` (JWT auth, role-gated routes, and Admin user CRUD).
- Updated `.gitignore` to ignore `.env.local`, `node_modules/`, and `dist/`.
- Added `activateUser` (`PATCH /api/users/{id}/activate`) in `UserService.java` / `UserController.java` and the **Activate** button in `UsersPage.tsx`.
- Added `MANAGER_*` and `CASHIER_*` test credentials to local `backend/.env` (gitignored).

## 21:48 – 21:55 (PKT) — Deployment & CI/CD
- Added `backend/Dockerfile` (multi-stage Java 21 Maven build for Render).
- Updated `backend/src/main/resources/application.properties` with `PORT` and `DB_URL` env overrides.
- Updated `SecurityConfig.java` to read `FRONTEND_URL` for CORS.
- Updated `frontend/src/api.ts` to use `VITE_API_URL` and added `frontend/src/vite-env.d.ts`.
- Added `.github/workflows/ci.yml` (GitHub Actions CI for backend `test-compile` and frontend `npm run build`).
