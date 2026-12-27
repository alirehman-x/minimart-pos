# Mini-Mart POS — Recruiter Demo Walkthrough

Use this script to demo the live **Mini-Mart POS** (`https://frontend-rho-two-14.vercel.app`) end-to-end, showcasing role-based access control, inventory management, store credit, refunds, and profit analytics.

---

## 1. Pre-Demo Checklist
- **Backend (EC2):** `13.126.97.216:8080` running with PostgreSQL (`minimart-db`) healthy.
- **Frontend (Vercel):** `https://frontend-rho-two-14.vercel.app` deployed from `main`.
- **Sample Data:** Have [sample-inventory-50.csv](sample-inventory-50.csv) ready on your machine.

---

## 2. Step 1 — Admin Setup (Staff + 50 Products)
1. **Log in as `ADMIN`:**
   - Phone: `923001234567` | Password: `<your ADMIN_PASSWORD>`
2. **Create Staff Bots (`/users`):**
   - **Manager Bot:** Name `Sara Manager`, Phone `923001234568`, CNIC `1234512345672`, Role `MANAGER`, Password `password123`
   - **Cashier Bot:** Name `Bilal Cashier`, Phone `923001234569`, CNIC `1234512345673`, Role `CASHIER`, Password `password123`
3. **Import 50 Products (`/products`):**
   - Click **Add through CSV** and upload `docs/sample-inventory-50.csv`.
   - Verify all 50 items load, and note the **Edit Price** button (visible only to `ADMIN`).
4. **Log out.**

---

## 3. Step 2 — Manager Interaction (Inventory & Analytics)
1. **Log in as `MANAGER`** (`923001234568` / `password123`).
2. **Verify Role Boundaries:**
   - Notice **Users** is hidden from the navbar (navigating to `/users` shows `403 — Forbidden`).
   - Go to **Inventory (`/products`)**: click **Restock** on `Basmati Rice 1kg` (+10 units), and confirm **Edit Price** is hidden.
3. **Log out.**

---

## 4. Step 3 — Cashier Interaction (POS Checkout, Store Credit & Refund)
1. **Log in as `CASHIER`** (`923001234569` / `password123`).
2. **Verify Role Boundaries:**
   - Notice **Inventory**, **Analytics**, and **Users** are hidden (only **POS** and **Customers** are accessible).
3. **Create a Customer Bot (`/customers`):**
   - Name: `Usman Customer`, Phone: `923009998877`.
4. **Walk-in Full Payment (`/pos`):**
   - Search `Milk`, add `2` to cart, leave Customer as **Walk-in Customer**, leave Amount Paid blank, click **Complete Order** → status **`PAID`**.
5. **Partial Store Credit / Borrow (`/pos`):**
   - Add `Cooking Oil 1L` (`560.00`), select `Usman Customer`, enter Amount Paid `200`, method `CASH`, click **Complete Order** → status **`PARTIAL`**.
   - Go to **Customers (`/customers`)** → `Usman Customer` now shows **`360.00`** unpaid balance.
6. **Record Loan Repayment (`/customers`):**
   - Click **Record Repayment** on `Usman Customer`, enter `160`, method `TRANSFER` → balance drops to **`200.00`**.
7. **Order Refund & Auto-Restock (`/pos`):**
   - In **Recent Orders**, click **Refund** on the walk-in `Milk` order → status becomes **`REFUNDED`** and `Milk` stock automatically increases by `2`.
8. **Log out.**

---

## 5. Step 4 — Profit Analytics (`/analytics`)
1. **Log back in as `ADMIN`** (or `MANAGER`).
2. Open **Analytics (`/analytics`)** and point out:
   - **Completed Orders** (excludes refunded orders)
   - **Total Revenue**, **Total Cost**, and **Total Profit** (computed from `unit_price - unit_cost` snapshots)
   - **Total Unpaid Store Credit** (`200.00` from `Usman Customer`)
   - **Low-Stock Products** count
