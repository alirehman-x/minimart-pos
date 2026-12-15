# Mini-Mart POS — Contributor Guide (Frontend & Backend)

Welcome! This document explains **what we are building**, **how the repository is split**, and **what your contribution will be** as the frontend contributor.

---

## 1. What We Are Building

**Mini-Mart POS** is a full-stack, role-based Point of Sale system for a real mini-mart. It covers:
- **POS Checkout:** Fast billing with barcode/name search, cart discounts, walk-in or repeat customers, split/partial payments (`PAID`, `PARTIAL`, `UNPAID`), and order refunds with automatic restocking.
- **Inventory Management:** Product catalog (`sku`, `barcode`, `cost_price`, `sell_price`, `stock_qty`), restocking, and low-stock alerts (`reorder_level`).
- **Store Credit (Borrow / Udhaar):** Tracking repeat customers' unpaid balances (`current_balance`) and recording loan repayments (`CASH`, `CARD`, `TRANSFER`).
- **Sales & Profit Analytics:** Revenue and profit reporting (`unit_price - unit_cost` snapshots per order).
- **Role-Based Access Control:** Three roles — `ADMIN`, `MANAGER`, and `CASHIER` — each seeing only what they are allowed to do.

---

## 2. Tech Stack & Repository Split

| Folder | Owner | Stack |
| :--- | :--- | :--- |
| `backend/` | **Ali (Backend)** | Java 21, Spring Boot 4.2.0, PostgreSQL 17, Flyway, Spring Security (JWT) |
| `frontend/` | **You (Frontend)** | React, Vite, Tailwind CSS |
| `docs/` | **Shared** | [schema.md](schema.md), [milestones.md](milestones.md), and this guide |

> **Rule:** Only edit files in your own folder (`frontend/` or `backend/`). Discuss changes to `docs/` first.

---

## 3. Your Contribution (Frontend Scope)

You will build the entire React UI inside `frontend/`, organized around the roles and features defined in [schema.md](schema.md):

### A. Authentication & Role-Based Access
- **Login Page:** Phone + password form calling `POST /api/auth/login`.
- **Session Handling:** Store the returned JWT, `role`, and `name`; attach `Authorization: Bearer <token>` to all API requests; redirect unauthorized/expired (`401`) sessions back to login.
- **Role-Gated Navigation:** Hide or disable pages/actions the logged-in role cannot access.

### B. POS Checkout Screen (`ADMIN`, `MANAGER`, `CASHIER`)
- Product search by name, SKU, or barcode scanner input.
- Cart with quantity controls, line totals, and cart-level discount.
- Optional customer selection (for repeat/borrowing customers) or walk-in checkout.
- Payment modal supporting `PAID`, `PARTIAL`, and `UNPAID` (store credit) with `CASH`, `CARD`, or `TRANSFER`.
- Order lookup & refund flow (restocks returned items).

### C. Customers & Store Credit (`ADMIN`, `MANAGER`, `CASHIER`)
- Customer list and lookup by phone.
- View each customer's `current_balance` and record credit/loan repayments.

### D. Inventory & Products (`ADMIN`, `MANAGER`)
- Product table with low-stock indicators (`stock_qty <= reorder_level`).
- Add new products and restock existing ones.
- **Admin-only:** Edit `cost_price` and `sell_price` (`MANAGER` and `CASHIER` cannot).

### E. Analytics Dashboard (`ADMIN`, `MANAGER`)
- Revenue, order volume, and profit analytics (`CASHIER` cannot access).

### F. Staff / User Management (`ADMIN` only)
- Create staff accounts (`name`, `phone`, `cnic`, `role`, `password`).
- Update user details, change roles (`ADMIN` / `MANAGER` / `CASHIER`), and deactivate accounts (`active = false`).

---

## 4. Important Data Formats
- **Phone:** 12 digits, digits only with country code (e.g. `923001234567`).
- **CNIC:** 13 digits, digits only without dashes (e.g. `1234512345671`).

---

## 5. Git Workflow

1. **Always branch off `main`** — never commit directly to `main`:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/your-feature-name
   ```
2. **Use conventional commits:** `feat:`, `fix:`, `chore:` (e.g. `feat: build login page`).
3. **Open a Pull Request** into `main` on GitHub when a feature is ready.
4. **Never commit secrets or build artifacts:** `.env`, `.env.local`, `node_modules/`, `dist/`, `target/`.

---

## 6. Running Locally

### Backend (`backend/` — runs on `http://localhost:8080`)
```powershell
cd backend
# Copy .env.example to .env and fill in DB & ADMIN values
docker compose up -d
.\mvnw.cmd spring-boot:run
```

### Frontend (`frontend/`)
- Initialize and run the React + Vite app inside `frontend/`.
- Point API requests to `http://localhost:8080` (via Vite proxy or `VITE_API_URL=http://localhost:8080` in `frontend/.env.local`).
