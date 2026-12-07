# Mini-Mart POS — Database Schema & Permissions (v1)

## Entity-Relationship Overview
- **users** `1 ──<` **orders** (`cashier_id` — one cashier processes many orders)
- **users** `1 ──<` **payments** (`received_by` — one staff member receives many payments)
- **customers** `1 ──<` **orders** (`customer_id` nullable — walk-ins have no customer row; repeat borrowers link here)
- **customers** `1 ──<` **payments** (`customer_id` nullable — links when settling customer credit/loan balance)
- **orders** `1 ──<` **order_items** `>── 1` **products** (each order has many line items; each product appears in many line items)
- **orders** `1 ──<` **payments** (`order_id` nullable — links payment to a specific order when applicable)

---

## Stored Formats (apply everywhere)
- **Phone:** digits only, country code included, no `+`, spaces, or dashes. Example: `923001234567` (12 digits). The app normalizes input (`0300...`, `+92...`) to this form before saving and before login lookup.
- **CNIC:** 13 digits only, dashes stripped. Example: `1234512345671`.
- Validation layers: Java DTO `@Pattern` (clear error message) → normalization in code → database `CHECK` (last line of defense).

---

## Tables

### 1. `users`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PRIMARY KEY` | |
| `name` | `VARCHAR(100)` | `NOT NULL` | |
| `phone` | `VARCHAR(12)` | `UNIQUE NOT NULL CHECK (phone ~ '^[0-9]{12}$')` | Login / contact identifier. Digits only, e.g. `923001234567` |
| `cnic` | `VARCHAR(13)` | `UNIQUE NOT NULL CHECK (cnic ~ '^[0-9]{13}$')` | National ID for staff record. Digits only, no dashes |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hashed password |
| `role` | `VARCHAR(20)` | `NOT NULL CHECK (role IN ('ADMIN','MANAGER','CASHIER'))` | `ADMIN`, `MANAGER`, `CASHIER` |
| `active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Soft delete (keeps order/payment history) |
| `created_at` | `TIMESTAMP` | `NOT NULL DEFAULT NOW()` | |

### 2. `products`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PRIMARY KEY` | |
| `sku` | `VARCHAR(50)` | `UNIQUE NOT NULL` | Internal stock code |
| `barcode` | `VARCHAR(64)` | `NULL` | Optional scanner code (unique when present) |
| `name` | `VARCHAR(150)` | `NOT NULL` | |
| `cost_price` | `DECIMAL(10,2)` | `NOT NULL` | Purchase cost per unit |
| `sell_price` | `DECIMAL(10,2)` | `NOT NULL` | Tax-inclusive selling price per unit |
| `stock_qty` | `INT` | `NOT NULL DEFAULT 0` | Decremented on sale; incremented on return/restock |
| `reorder_level` | `INT` | `NOT NULL DEFAULT 5` | Low-stock alert threshold |
| `active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Soft delete for discontinued items |

### 3. `customers`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PRIMARY KEY` | |
| `name` | `VARCHAR(100)` | `NOT NULL` | |
| `phone` | `VARCHAR(12)` | `UNIQUE NOT NULL CHECK (phone ~ '^[0-9]{12}$')` | Lookup for repeat/borrowing customers. Digits only, e.g. `923001234567` |
| `current_balance` | `DECIMAL(10,2)` | `NOT NULL DEFAULT 0.00` | Unpaid borrowed amount (no credit limit) |
| `created_at` | `TIMESTAMP` | `NOT NULL DEFAULT NOW()` | |

### 4. `orders`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PRIMARY KEY` | |
| `cashier_id` | `BIGINT` | `NOT NULL FK -> users(id)` | |
| `customer_id` | `BIGINT` | `NULL FK -> customers(id)` | `NULL` for walk-ins; set for repeat/borrowers |
| `subtotal` | `DECIMAL(10,2)` | `NOT NULL` | Sum of `line_total` before discount |
| `discount_amt` | `DECIMAL(10,2)` | `NOT NULL DEFAULT 0.00` | |
| `total_amt` | `DECIMAL(10,2)` | `NOT NULL` | `subtotal - discount_amt` |
| `amount_paid` | `DECIMAL(10,2)` | `NOT NULL` | Amount paid upfront |
| `payment_status` | `VARCHAR(20)` | `NOT NULL` | `PAID`, `PARTIAL`, `UNPAID` |
| `created_at` | `TIMESTAMP` | `NOT NULL DEFAULT NOW()` | |

### 5. `order_items`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PRIMARY KEY` | |
| `order_id` | `BIGINT` | `NOT NULL FK -> orders(id)` | |
| `product_id` | `BIGINT` | `NOT NULL FK -> products(id)` | |
| `qty` | `INT` | `NOT NULL` | Must be greater than 0 |
| `unit_cost` | `DECIMAL(10,2)` | `NOT NULL` | Cost snapshot at time of order |
| `unit_price` | `DECIMAL(10,2)` | `NOT NULL` | Sell price snapshot at time of order |
| `line_total` | `DECIMAL(10,2)` | `NOT NULL` | `qty * unit_price` |

### 6. `payments`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | `PRIMARY KEY` | |
| `customer_id` | `BIGINT` | `NULL FK -> customers(id)` | Set when tied to a customer/borrow balance |
| `order_id` | `BIGINT` | `NULL FK -> orders(id)` | Optional link to a specific order |
| `received_by` | `BIGINT` | `NOT NULL FK -> users(id)` | |
| `amount` | `DECIMAL(10,2)` | `NOT NULL` | Must be greater than 0 |
| `method` | `VARCHAR(20)` | `NOT NULL` | `CASH`, `CARD`, `TRANSFER` |
| `created_at` | `TIMESTAMP` | `NOT NULL DEFAULT NOW()` | |

---

## Role Permissions Matrix

| Action | `ADMIN` | `MANAGER` | `CASHIER` |
|---|:---:|:---:|:---:|
| Process checkout (`PAID`) | ✓ | ✓ | ✓ |
| Issue borrow / partial credit (`PARTIAL` / `UNPAID`) | ✓ | ✓ | ✓ |
| Record customer loan repayment | ✓ | ✓ | ✓ |
| Apply cart discount | ✓ | ✓ | ✓ |
| Refund order & restock returned items | ✓ | ✓ | ✓ |
| Add / restock products | ✓ | ✓ | ✗ |
| Edit `cost_price` / `sell_price` | ✓ | ✗ | ✗ |
| View full revenue & profit analytics | ✓ | ✓ | ✗ |
| Manage users & roles | ✓ | ✗ | ✗ |