# Mini-Mart POS

Full-stack, role-based mini-mart Point of Sale (POS) system with inventory management, store credit (borrow/repayment) tracking, order refunds, and profit analytics.

**Live Demo:** [https://frontend-rho-two-14.vercel.app](https://frontend-rho-two-14.vercel.app)

---

## Architecture & Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Backend (`backend/`)** | Java 21, Spring Boot 4.2.0, Spring Security (JWT), Spring Data JPA, Flyway, Bean Validation |
| **Database** | PostgreSQL 17 (Docker Compose locally, Docker on AWS EC2) |
| **Frontend (`frontend/`)** | React 19, TypeScript, Vite, React Router |
| **CI/CD & Hosting** | GitHub Actions CI, AWS EC2 (Backend + DB), Vercel (Frontend + `/api/*` edge proxy) |

---

## Features & Role Permissions

| Feature | `ADMIN` | `MANAGER` | `CASHIER` |
| :--- | :---: | :---: | :---: |
| POS Checkout (`PAID`, `PARTIAL`, `UNPAID`) | ✓ | ✓ | ✓ |
| Order Refunds & Automatic Restock | ✓ | ✓ | ✓ |
| Customer Store Credit & Loan Repayments | ✓ | ✓ | ✓ |
| Add / Restock Products & CSV Bulk Import | ✓ | ✓ | ✗ |
| Edit Product Cost & Sell Prices | ✓ | ✗ | ✗ |
| Sales & Profit Analytics Dashboard | ✓ | ✓ | ✗ |
| Staff / User Management (Create, Edit, Activate/Deactivate) | ✓ | ✗ | ✗ |

---

## Documentation

- **API Reference:** [docs/api.md](docs/api.md)
- **Database Schema & Permissions:** [docs/schema.md](docs/schema.md)
- **Recruiter Demo Walkthrough:** [docs/demo-walkthrough.md](docs/demo-walkthrough.md)
- **50-Item Sample Inventory CSV:** [docs/sample-inventory-50.csv](docs/sample-inventory-50.csv)
- **Contributor Guide:** [docs/contributing.md](docs/contributing.md)
- **Milestones:** [docs/milestones.md](docs/milestones.md)

---

## Local Setup

### 1. Backend (`http://localhost:8080`)
```powershell
cd backend
cp .env.example .env   # fill in DB, JWT_SECRET (32+ chars), and ADMIN credentials
docker compose up -d
.\mvnw.cmd spring-boot:run
```

### 2. Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

---

## Testing & Build

```powershell
# Backend unit tests (OrderServiceTest, AnalyticsServiceTest)
cd backend
.\mvnw.cmd test -Dtest="OrderServiceTest,AnalyticsServiceTest"

# Frontend production build
cd frontend
npm run build
```
