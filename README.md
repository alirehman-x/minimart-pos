# Mini-Mart POS

Full-stack, role-based mini-mart Point of Sale system with inventory tracking, store credit (borrow/repayment) management, and sales checkout.

## Stack
- **Backend (`backend/`):** Java 21, Spring Boot 4.2.0, PostgreSQL 17, Flyway, Spring Security (JWT)
- **Frontend (`frontend/`):** React, TypeScript, Vite
- **Docs (`docs/`):** [schema.md](docs/schema.md), [milestones.md](docs/milestones.md), [contributing.md](docs/contributing.md)

## Features
- **Auth & Roles:** JWT login (`ADMIN`, `MANAGER`, `CASHIER`) + Admin staff management
- **Inventory:** Product CRUD, CSV bulk import, restocking, low-stock alerts, Admin-only price edits
- **POS Checkout:** Barcode/SKU/name search, cart, discounts, `PAID` / `PARTIAL` / `UNPAID` orders
- **Store Credit:** Customer balances and loan repayments (`CASH`, `CARD`, `TRANSFER`)

## Local Setup

### Backend
```powershell
cd backend
cp .env.example .env   # fill in DB, JWT, and ADMIN credentials
docker compose up -d
.\mvnw.cmd spring-boot:run
```

### Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.
