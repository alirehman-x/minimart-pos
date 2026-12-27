import type {
  AnalyticsResponse,
  ApiErrorPayload,
  CreateCustomerRequest,
  CreateOrderRequest,
  CreateProductRequest,
  CreateUserRequest,
  CustomerResponse,
  LoginResponse,
  OrderResponse,
  PaymentMethod,
  ProductResponse,
  UpdatePriceRequest,
  UpdateUserRequest,
  UserResponse,
} from './types'

export class ApiError extends Error {
  status: number
  fields?: Record<string, string>

  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

const API_BASE = import.meta.env.VITE_API_URL ?? ''

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('pos_token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (!res.ok) {
    let payload: ApiErrorPayload = {}
    try {
      payload = (await res.json()) as ApiErrorPayload
    } catch {
      // ignore non-JSON error body
    }
    if (res.status === 401 && !path.endsWith('/api/auth/login')) {
      throw new ApiError(res.status, payload.error || 'Session expired or unauthorized (401)', payload.fields)
    }
    throw new ApiError(res.status, payload.error || `Request failed (${res.status})`, payload.fields)
  }

  return (await res.json()) as T
}

export function login(phone: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  })
}

export function listUsers(): Promise<UserResponse[]> {
  return apiFetch<UserResponse[]>('/api/users')
}

export function createUser(data: CreateUserRequest): Promise<UserResponse> {
  return apiFetch<UserResponse>('/api/users', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateUser(id: number, data: UpdateUserRequest): Promise<UserResponse> {
  return apiFetch<UserResponse>(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deactivateUser(id: number): Promise<UserResponse> {
  return apiFetch<UserResponse>(`/api/users/${id}/deactivate`, {
    method: 'PATCH',
  })
}

export function activateUser(id: number): Promise<UserResponse> {
  return apiFetch<UserResponse>(`/api/users/${id}/activate`, {
    method: 'PATCH',
  })
}

export function listProducts(): Promise<ProductResponse[]> {
  return apiFetch<ProductResponse[]>('/api/products')
}

export function createProduct(data: CreateProductRequest): Promise<ProductResponse> {
  return apiFetch<ProductResponse>('/api/products', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function restockProduct(id: number, quantity: number): Promise<ProductResponse> {
  return apiFetch<ProductResponse>(`/api/products/${id}/restock`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  })
}

export function updateProductPrices(id: number, data: UpdatePriceRequest): Promise<ProductResponse> {
  return apiFetch<ProductResponse>(`/api/products/${id}/prices`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export function deactivateProduct(id: number): Promise<ProductResponse> {
  return apiFetch<ProductResponse>(`/api/products/${id}/deactivate`, {
    method: 'PATCH',
  })
}

export function listCustomers(): Promise<CustomerResponse[]> {
  return apiFetch<CustomerResponse[]>('/api/customers')
}

export function createCustomer(data: CreateCustomerRequest): Promise<CustomerResponse> {
  return apiFetch<CustomerResponse>('/api/customers', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function repayCustomer(
  id: number,
  amount: number,
  method: PaymentMethod,
): Promise<CustomerResponse> {
  return apiFetch<CustomerResponse>(`/api/customers/${id}/repay`, {
    method: 'POST',
    body: JSON.stringify({ amount, method }),
  })
}

export function listOrders(): Promise<OrderResponse[]> {
  return apiFetch<OrderResponse[]>('/api/orders')
}

export function createOrder(data: CreateOrderRequest): Promise<OrderResponse> {
  return apiFetch<OrderResponse>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function refundOrder(id: number): Promise<OrderResponse> {
  return apiFetch<OrderResponse>(`/api/orders/${id}/refund`, {
    method: 'POST',
  })
}

export function getAnalyticsSummary(): Promise<AnalyticsResponse> {
  return apiFetch<AnalyticsResponse>('/api/analytics/summary')
}
