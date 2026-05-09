from urllib.parse import parse_qs, urlparse

from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError

from app.core.security import fernet
from app.schemas.connection import ConnectionCreate, ConnectionTestResponse
from app.services.schema_service import schema_service


class DBConnectionService:
    def _normalize_uri(self, uri: str) -> str:
        if uri.startswith("postgresql+psycopg://"):
            return uri
        if uri.startswith("postgresql://"):
            return uri.replace("postgresql://", "postgresql+psycopg://", 1)
        return uri

    def build_uri(self, payload: ConnectionCreate) -> str:
        if payload.uri:
            return self._normalize_uri(payload.uri)
        if not all([payload.host, payload.port, payload.database_name, payload.username]):
            raise ValueError("Provide either a PostgreSQL URI or all required connection fields.")
        
        auth = f"{payload.username}:{payload.password}" if payload.password else payload.username
        uri = (
            f"postgresql+psycopg://{auth}"
            f"@{payload.host}:{payload.port}/{payload.database_name}"
        )
        return self._normalize_uri(uri)

    def encrypt_uri(self, uri: str) -> str:
        return fernet.encrypt(uri.encode()).decode()

    def decrypt_uri(self, encrypted_uri: str) -> str:
        return fernet.decrypt(encrypted_uri.encode()).decode()

    def _parsed_parts(self, uri: str) -> tuple[str, int, str, str]:
        parsed = urlparse(uri.replace("postgresql+psycopg://", "postgresql://"))
        username = parsed.username or parse_qs(parsed.query).get("user", ["readonly"])[0]
        return parsed.hostname or "localhost", parsed.port or 5432, parsed.path.lstrip("/"), username

    def test_connection(self, payload: ConnectionCreate) -> ConnectionTestResponse:
        uri = self.build_uri(payload)
        engine = create_engine(uri, pool_pre_ping=True)
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
        except SQLAlchemyError as exc:
            raise ValueError(f"Database connection failed: {exc}") from exc
        finally:
            engine.dispose()

        host, port, database_name, username = self._parsed_parts(uri)
        snapshot = schema_service.inspect_schema(uri)
        return ConnectionTestResponse(
            ok=True,
            host=host,
            port=port,
            database_name=database_name,
            username=username,
            schema_digest=snapshot.schema_digest,
            tables_found=len(snapshot.tables),
        )


connection_service = DBConnectionService()
