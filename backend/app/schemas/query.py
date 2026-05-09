from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class QueryExecuteRequest(BaseModel):
    connection_id: int
    prompt: str = Field(min_length=5, max_length=2000)


class QueryResultTable(BaseModel):
    columns: list[str]
    rows: list[dict[str, Any]]
    row_count: int


class ChartSuggestion(BaseModel):
    type: str
    x_key: str
    y_key: str
    title: str


class QueryExecuteResponse(BaseModel):
    sql: str
    explanation: str
    execution_time_ms: int
    result: QueryResultTable
    chart_suggestions: list[ChartSuggestion]
    optimization_tip: str
    history_id: int


class QueryHistoryRead(BaseModel):
    id: int
    prompt: str
    generated_sql: str
    explanation: str
    status: str
    error_message: str | None
    execution_time_ms: int
    result_preview: str | None
    is_favorite: bool
    created_at: datetime

    model_config = {"from_attributes": True}
