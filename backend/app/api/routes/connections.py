from sqlalchemy import create_engine
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.db_connection import DBConnection
from app.models.user import User
from app.schemas.connection import (
    ConnectionCreate,
    ConnectionRead,
    ConnectionTestResponse,
    SchemaSnapshot,
)
from app.services.db_connection_service import connection_service
from app.services.sample_seed_service import sample_seed_service
from app.services.schema_service import schema_service

router = APIRouter()


@router.get("/", response_model=list[ConnectionRead])
def list_connections(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    result = db.scalars(
        select(DBConnection)
        .where(DBConnection.user_id == current_user.id)
        .order_by(DBConnection.created_at.desc())
    ).all()
    return result


@router.post("/test", response_model=ConnectionTestResponse)
def test_connection(
    payload: ConnectionCreate,
    current_user: User = Depends(get_current_user),
):
    del current_user
    return connection_service.test_connection(payload)


@router.post("/", response_model=ConnectionRead, status_code=status.HTTP_201_CREATED)
def create_connection(
    payload: ConnectionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        test = connection_service.test_connection(payload)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    encrypted_uri = connection_service.encrypt_uri(
        connection_service.build_uri(payload)
    )
    seed_engine = create_engine(connection_service.build_uri(payload), pool_pre_ping=True)
    try:
        sample_seed_service.seed_once(seed_engine)
    finally:
        seed_engine.dispose()
    connection = DBConnection(
        user_id=current_user.id,
        name=payload.name,
        host=test.host,
        port=test.port,
        database_name=test.database_name,
        username=test.username,
        encrypted_uri=encrypted_uri,
        schema_cache=test.schema_digest,
        health_status="healthy",
    )
    db.add(connection)
    db.commit()
    db.refresh(connection)
    return connection


@router.get("/{connection_id}/schema", response_model=SchemaSnapshot)
def get_schema_snapshot(
    connection_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    connection = db.scalar(
        select(DBConnection).where(
            DBConnection.id == connection_id,
            DBConnection.user_id == current_user.id,
        )
    )
    if not connection:
        raise HTTPException(status_code=404, detail="Connection not found.")

    uri = connection_service.decrypt_uri(connection.encrypted_uri)
    return schema_service.inspect_schema(uri)
