// ─── Auth ──────────────────────────────────────────────────────────────────
export interface UserRead {
  id: number
  email: string
  full_name: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: UserRead
}

export interface LoginRequest {
  email: string
  password: string
}

export interface SignupRequest {
  full_name: string
  email: string
  password: string
}

// ─── Connections ───────────────────────────────────────────────────────────
export interface ConnectionCreate {
  name: string
  host?: string
  port?: number
  database_name?: string
  username?: string
  password?: string
  uri?: string
}

export interface ConnectionRead {
  id: number
  name: string
  host: string
  port: number
  database_name: string
  username: string
  health_status: string
  created_at: string
}

export interface ConnectionTestResponse {
  ok: boolean
  host: string
  port: number
  database_name: string
  username: string
  schema_digest: string
  tables_found: number
}

// ─── Schema ────────────────────────────────────────────────────────────────
export interface ColumnMeta {
  name: string
  data_type: string
  nullable: boolean
  is_primary_key: boolean
}

export interface ForeignKeyMeta {
  constrained_columns: string[]
  referred_table: string
  referred_columns: string[]
}

export interface TableMeta {
  name: string
  columns: ColumnMeta[]
  foreign_keys: ForeignKeyMeta[]
  indexes: string[]
}

export interface SchemaSnapshot {
  tables: TableMeta[]
  relationships: string[]
  schema_digest: string
}

// ─── Query ─────────────────────────────────────────────────────────────────
export interface QueryExecuteRequest {
  connection_id: number
  prompt: string
}

export interface QueryResultTable {
  columns: string[]
  rows: Record<string, unknown>[]
  row_count: number
}

export interface ChartSuggestion {
  type: string
  x_key: string
  y_key: string
  title: string
}

export interface QueryExecuteResponse {
  sql: string
  explanation: string
  execution_time_ms: number
  result: QueryResultTable
  chart_suggestions: ChartSuggestion[]
  optimization_tip: string
  history_id: number
}

export interface QueryHistoryRead {
  id: number
  prompt: string
  generated_sql: string
  explanation: string
  status: string
  error_message?: string
  execution_time_ms: number
  result_preview?: string
  is_favorite: boolean
  created_at: string
}
