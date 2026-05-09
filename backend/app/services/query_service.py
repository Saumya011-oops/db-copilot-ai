import json
import time

from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.db_connection import DBConnection
from app.models.query_history import QueryHistory
from app.models.user import User
from app.schemas.query import QueryExecuteResponse, QueryResultTable
from app.services.chart_service import chart_service
from app.services.db_connection_service import connection_service
from app.services.llm_service import llm_service
from app.services.schema_service import schema_service
from app.services.sql_validator import sql_validator


class QueryService:
    def execute_nl_query(
        self,
        db: Session,
        user: User,
        connection: DBConnection,
        prompt: str,
    ) -> QueryExecuteResponse:
        uri = connection_service.decrypt_uri(connection.encrypted_uri)
        snapshot = schema_service.inspect_schema(uri)
        relevant_schema = schema_service.select_relevant_schema(snapshot, prompt)
        schema_context = schema_service.format_for_prompt(relevant_schema)

        last_error = None
        generated_sql = ""
        explanation = ""
        optimization_tip = ""
        rows: list[dict] = []
        columns: list[str] = []
        execution_time_ms = 0

        for attempt in range(settings.query_retry_limit + 1):
            llm_payload = llm_service.generate_sql(
                prompt=prompt,
                schema_context=schema_context,
                previous_sql=generated_sql or None,
                execution_error=last_error,
            )
            generated_sql = sql_validator.validate(llm_payload["sql"])
            explanation = llm_payload.get("explanation", "")
            optimization_tip = llm_payload.get(
                "optimization_tip", "Consider adding indexes to heavy join keys."
            )
            try:
                started_at = time.perf_counter()
                rows, columns = self._run_sql(uri, generated_sql)
                execution_time_ms = int((time.perf_counter() - started_at) * 1000)
                history = QueryHistory(
                    user_id=user.id,
                    connection_id=connection.id,
                    prompt=prompt,
                    generated_sql=generated_sql,
                    explanation=explanation,
                    status="success",
                    execution_time_ms=execution_time_ms,
                    result_preview=json.dumps(rows[:5], default=str),
                )
                db.add(history)
                db.commit()
                db.refresh(history)
                result = QueryResultTable(columns=columns, rows=rows, row_count=len(rows))
                return QueryExecuteResponse(
                    sql=generated_sql,
                    explanation=explanation,
                    execution_time_ms=execution_time_ms,
                    result=result,
                    chart_suggestions=chart_service.suggest(rows, columns),
                    optimization_tip=optimization_tip,
                    history_id=history.id,
                )
            except (SQLAlchemyError, ValueError) as exc:
                last_error = str(exc)
                if attempt >= settings.query_retry_limit:
                    history = QueryHistory(
                        user_id=user.id,
                        connection_id=connection.id,
                        prompt=prompt,
                        generated_sql=generated_sql,
                        explanation=explanation,
                        status="failed",
                        error_message=last_error,
                    )
                    db.add(history)
                    db.commit()
                    raise ValueError(last_error) from exc

        raise ValueError("Query generation failed unexpectedly.")

    def _run_sql(self, uri: str, sql: str) -> tuple[list[dict], list[str]]:
        engine = create_engine(uri, pool_pre_ping=True)
        try:
            with engine.connect() as conn:
                result = conn.execute(text(sql))
                rows = [dict(row._mapping) for row in result.fetchmany(settings.query_row_limit)]
                return rows, list(result.keys())
        finally:
            engine.dispose()


query_service = QueryService()
