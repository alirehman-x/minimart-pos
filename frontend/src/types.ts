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
