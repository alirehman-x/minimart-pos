# Mini-Mart POS — Milestones

Later milestones are added only when we reach them.

## Decisions (locked)

- **Stack:** Spring Boot 4.2.0, Java 21, Maven, PostgreSQL, React (Vite + Tailwind, later)
- **Base package:** `com.ali.minimart`, organized **by feature** (`auth/`, `user/`, `product/`, ...) plus `common/` and `security/`
- **Migrations:** Flyway. Hibernate runs with `ddl-auto=validate` and never creates tables
- **Source of truth for the database:** `docs/schema.md`
- **Workflow:** Trunk-based. Short-lived branches, PRs into `main`, conventional commits (`feat:`, `fix:`, `chore:`)
- **Secrets:** DB password and JWT secret come from environment variables. Never committed

---

## Milestone 0: Project Setup (DONE)

- [x] Java 21, Boot 4.2.0
- [x] Package renamed to `com.ali.minimart`, groupId `com.ali`, artifactId `minimart-pos`
- [x] Placeholder files removed
- [x] Dependencies added: Security, Data JPA, Validation, PostgreSQL, Flyway
- [x] `.gitignore` hardened

---

## Milestone 1: Foundation, Auth & Roles

**Goal:** A user can log in with phone + password, receive a JWT, and access only the endpoints their role allows. ADMIN can manage users.

### Steps

1. **Database and config**
   - Postgres running locally via Docker Compose
   - Datasource and Flyway config in `application.properties`, using environment variables
   - Done when: the app starts and `contextLoads` passes

2. **Users table migration**
   - `V1__create_users.sql` built from `schema.md`
   - `role` CHECK constraint (`ADMIN`, `MANAGER`, `CASHIER`)
   - Unique `phone` and `cnic`
   - Done when: Flyway creates the table on startup

3. **User entity, Role enum, repository**
   - `Role` enum stored as a string
   - Entity matches the table exactly (Hibernate validation passes)
   - Done when: the app starts with `ddl-auto=validate`

4. **Password hashing and first admin**
   - BCrypt `PasswordEncoder`
   - Seed one ADMIN account on first run (credentials from environment variables)
   - Done when: the admin row exists with a hashed password

5. **Login and JWT**
   - `POST /api/auth/login` (phone + password)
   - JWT issued with user id and role
   - Stateless security filter chain, JWT validation filter
   - Done when: a valid login returns a token, and a bad login returns 401

6. **Role enforcement**
   - `@PreAuthorize` on endpoints
   - One test endpoint per role to prove the rules
   - Done when: each role can reach only what it should (403 otherwise)

7. **ADMIN user management**
   - Create user, update user, change role, deactivate (`active = false`)
   - ADMIN only
   - Deactivated users cannot log in
   - Done when: all four actions work and non-admins get 403

8. **Errors and tests**
   - `@RestControllerAdvice` with consistent JSON errors
   - Validation errors return clear messages
   - Tests for login, role checks, and user management
   - Done when: `mvnw clean verify` is green

### Milestone 1 rules

- Passwords never appear in responses or logs
- `password_hash` is never exposed through DTOs
- Entities are never returned directly from controllers. Use DTOs
- Each step is its own branch and PR

### Definition of done

- [ ] All 8 steps complete
- [ ] `mvnw clean verify` passes
- [ ] No secrets in Git history
- [ ] README updated with setup instructions
