import apiClient from './client'
import type {
  QueryExecuteRequest,
  QueryExecuteResponse,
  QueryHistoryRead,
} from '@/types'

export const queryApi = {
  execute: (data: QueryExecuteRequest) =>
    apiClient
      .post<QueryExecuteResponse>('/query/execute', data)
      .then((r) => r.data),

  toggleFavorite: (historyId: number) =>
    apiClient
      .post<{ is_favorite: boolean }>(`/query/history/${historyId}/favorite`)
      .then((r) => r.data),

  listHistory: () =>
    apiClient.get<QueryHistoryRead[]>('/history/').then((r) => r.data),
}
