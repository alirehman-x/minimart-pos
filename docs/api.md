# Mini-Mart POS — API Reference

Base URL (local): `http://localhost:8080`
All endpoints except `/api/auth/login` require:
```text
Authorization: Bearer <jwt-token>
```

---

## 1. Auth (`/api/auth`)

### `POST /api/auth/login`
- **Access:** Public
- **Request:**
  ```json
  {
    "phone": "923001234567",
    "password": "yourpassword"
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "token": "<jwt-token>",
    "role": "ADMIN",
    "name": "Store Admin"
  }
  ```

---

## 2. Users (`/api/users`)

### `GET /api/users`
- **Access:** `ADMIN`
- **Response (`200 OK`):** Array of `UserResponse`:
  ```json
  [
    {
      "id": 1,
      "name": "Store Admin",
      "phone": "923001234567",
      "cnic": "1234512345671",
      "role": "ADMIN",
      "active": true,
      "createdAt": "2026-12-15T18:40:36"
    }
  ]
  ```

### `POST /api/users`
- **Access:** `ADMIN`
- **Request (`201 Created`):**
  ```json
  {
    "name": "Test Cashier",
    "phone": "923001234569",
    "cnic": "1234512345673",
    "password": "password123",
    "role": "CASHIER"
  }
  ```

### `PUT /api/users/{id}`
- **Access:** `ADMIN`
- **Request (`200 OK`):**
  ```json
  {
    "name": "Updated Name",
    "role": "MANAGER"
  }
  ```

### `PATCH /api/users/{id}/deactivate`
- **Access:** `ADMIN`
- **Response (`200 OK`):** `UserResponse` with `"active": false`.

### `PATCH /api/users/{id}/activate`
- **Access:** `ADMIN`
- **Response (`200 OK`):** `UserResponse` with `"active": true`.

---

## 3. Products (`/api/products`)

### `GET /api/products`
- **Access:** `ADMIN`, `MANAGER`, `CASHIER`
- **Response (`200 OK`):** Array of active `ProductResponse`:
  ```json
  [
    {
      "id": 1,
      "sku": "SKU-001",
      "barcode": "890100100001",
      "name": "Basmati Rice 1kg",
      "costPrice": 280.00,
      "sellPrice": 340.00,
      "stockQty": 40,
      "reorderLevel": 10,
      "lowStock": false,
      "active": true
    }
  ]
  ```

### `POST /api/products`
- **Access:** `ADMIN`, `MANAGER`
- **Request (`201 Created`):**
  ```json
  {
    "sku": "SKU-001",
    "barcode": "890100100001",
    "name": "Basmati Rice 1kg",
    "costPrice": 280.00,
    "sellPrice": 340.00,
    "stockQty": 40,
    "reorderLevel": 10
  }
  ```

### `PATCH /api/products/{id}/restock`
- **Access:** `ADMIN`, `MANAGER`
- **Request (`200 OK`):**
  ```json
  {
    "quantity": 10
  }
  ```

### `PATCH /api/products/{id}/prices`
- **Access:** `ADMIN`
- **Request (`200 OK`):**
  ```json
  {
    "costPrice": 290.00,
    "sellPrice": 350.00
  }
  ```

### `PATCH /api/products/{id}/deactivate`
- **Access:** `ADMIN`, `MANAGER`
- **Response (`200 OK`):** `ProductResponse` with `"active": false`.

---

## 4. Customers & Store Credit (`/api/customers`)

### `GET /api/customers`
- **Access:** `ADMIN`, `MANAGER`, `CASHIER`
- **Response (`200 OK`):** Array of `CustomerResponse`:
  ```json
  [
    {
      "id": 1,
      "name": "Bilal Ahmed",
      "phone": "923001112233",
      "currentBalance": 500.00,
      "createdAt": "2026-12-16T01:00:00"
    }
  ]
  ```

### `POST /api/customers`
- **Access:** `ADMIN`, `MANAGER`, `CASHIER`
- **Request (`201 Created`):**
  ```json
  {
    "name": "Bilal Ahmed",
    "phone": "923001112233"
  }
  ```

### `POST /api/customers/{id}/repay`
- **Access:** `ADMIN`, `MANAGER`, `CASHIER`
- **Request (`200 OK`):**
  ```json
  {
    "amount": 200.00,
    "method": "CASH"
  }
  ```
  *(Methods: `CASH`, `CARD`, `TRANSFER`)*

---

## 5. Orders & Checkout (`/api/orders`)

### `GET /api/orders`
- **Access:** `ADMIN`, `MANAGER`, `CASHIER`
- **Response (`200 OK`):** Array of `OrderResponse` (newest first):
  ```json
  [
    {
      "id": 1,
      "cashierId": 1,
      "customerId": null,
      "subtotal": 680.00,
      "discountAmt": 0.00,
      "totalAmt": 680.00,
      "amountPaid": 680.00,
      "paymentStatus": "PAID",
      "createdAt": "2026-12-16T01:05:00"
    }
  ]
  ```

### `POST /api/orders`
- **Access:** `ADMIN`, `MANAGER`, `CASHIER`
- **Request (`201 Created`):**
  ```json
  {
    "customerId": null,
    "items": [
      { "productId": 1, "qty": 2 }
    ],
    "discountAmt": 0.00,
    "amountPaid": 680.00,
    "method": "CASH"
  }
  ```
  *(Set `customerId` when `amountPaid < totalAmt` for `PARTIAL` or `UNPAID` borrow orders.)*

---

## 6. Error Format (`GlobalExceptionHandler`)
- **Validation (`400 Bad Request`):**
  ```json
  {
    "status": 400,
    "error": "Validation failed",
    "fields": { "phone": "Phone must be exactly 12 digits" }
  }
  ```
- **Other errors (`401`, `403`, `404`, `409`):**
  ```json
  {
    "status": 404,
    "error": "Product not found"
  }
  ```
