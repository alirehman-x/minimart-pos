export type Role = 'ADMIN' | 'MANAGER' | 'CASHIER'

export interface LoginResponse {
  token: string
  role: Role
  name: string
}

export interface UserResponse {
  id: number
  name: string
  phone: string
  cnic: string
  role: Role
  active: boolean
  createdAt: string
}

export interface CreateUserRequest {
  name: string
  phone: string
  cnic: string
  password: string
  role: Role
}

export interface UpdateUserRequest {
  name: string
  role: Role
}

export interface ApiErrorPayload {
  status?: number
  error?: string
  fields?: Record<string, string>
}

export interface ProductResponse {
  id: number
  sku: string
  barcode: string | null
  name: string
  costPrice: number
  sellPrice: number
  stockQty: number
  reorderLevel: number
  lowStock: boolean
  active: boolean
}

export interface CreateProductRequest {
  sku: string
  barcode?: string
  name: string
  costPrice: number
  sellPrice: number
  stockQty: number
  reorderLevel: number
}

export interface UpdatePriceRequest {
  costPrice: number
  sellPrice: number
}

export type PaymentMethod = 'CASH' | 'CARD' | 'TRANSFER'
export type PaymentStatus = 'PAID' | 'PARTIAL' | 'UNPAID'

export interface CustomerResponse {
  id: number
  name: string
  phone: string
  currentBalance: number
  createdAt: string
}

export interface CreateCustomerRequest {
  name: string
  phone: string
}

export interface CreateOrderRequest {
  customerId?: number | null
  items: { productId: number; qty: number }[]
  discountAmt: number
  amountPaid: number
  method: PaymentMethod
}

export interface OrderResponse {
  id: number
  cashierId: number
  customerId: number | null
  subtotal: number
  discountAmt: number
  totalAmt: number
  amountPaid: number
  paymentStatus: PaymentStatus
  refunded: boolean
  createdAt: string
}

export interface AnalyticsResponse {
  totalOrders: number
  totalRevenue: number
  totalCost: number
  totalProfit: number
  totalUnpaidCredit: number
  lowStockCount: number
}
