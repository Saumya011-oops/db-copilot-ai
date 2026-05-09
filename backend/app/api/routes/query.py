from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.db_connection import DBConnection
from app.models.query_history import QueryHistory
from app.models.user import User
from app.schemas.query import QueryExecuteRequest, QueryExecuteResponse
from app.services.query_service import query_service

router = APIRouter()


@router.post("/execute", response_model=QueryExecuteResponse)
def execute_query(
    payload: QueryExecuteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    connection = db.scalar(
        select(DBConnection).where(
            DBConnection.id == payload.connection_id,
            DBConnection.user_id == current_user.id,
        )
    )
    if not connection:
        raise HTTPException(status_code=404, detail="Connection not found.")

    try:
        result = query_service.execute_nl_query(
            db=db,
            user=current_user,
            connection=connection,
            prompt=payload.prompt,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return result


@router.post("/history/{history_id}/favorite", response_model=dict[str, bool])
def toggle_favorite(
    history_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.scalar(
        select(QueryHistory).where(
            QueryHistory.id == history_id,
            QueryHistory.user_id == current_user.id,
        )
    )
    if not item:
        raise HTTPException(status_code=404, detail="History item not found.")

    item.is_favorite = not item.is_favorite
    db.commit()
    return {"is_favorite": item.is_favorite}
