import apiClient from './client'
import type { AuthResponse, LoginRequest, SignupRequest } from '@/types'

export const authApi = {
  login: (data: LoginRequest) =>
    apiClient.post<AuthResponse>('/auth/login', data).then((r) => r.data),

  signup: (data: SignupRequest) =>
    apiClient.post<AuthResponse>('/auth/signup', data).then((r) => r.data),
}
