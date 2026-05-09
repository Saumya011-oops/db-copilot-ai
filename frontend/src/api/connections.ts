import apiClient from './client'
import type {
  ConnectionCreate,
  ConnectionRead,
  ConnectionTestResponse,
  SchemaSnapshot,
} from '@/types'

export const connectionsApi = {
  list: () =>
    apiClient.get<ConnectionRead[]>('/connections/').then((r) => r.data),

  create: (data: ConnectionCreate) =>
    apiClient.post<ConnectionRead>('/connections/', data).then((r) => r.data),

  test: (data: ConnectionCreate) =>
    apiClient
      .post<ConnectionTestResponse>('/connections/test', data)
      .then((r) => r.data),

  getSchema: (connectionId: number) =>
    apiClient
      .get<SchemaSnapshot>(`/connections/${connectionId}/schema`)
      .then((r) => r.data),
}
