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
