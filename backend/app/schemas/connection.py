from datetime import datetime

from pydantic import BaseModel, Field, field_validator


class ConnectionCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    host: str | None = None
    port: int = 5432
    database_name: str | None = None
    username: str | None = None
    password: str | None = None
    uri: str | None = None

    @field_validator("uri")
    @classmethod
    def validate_source(cls, value: str | None) -> str | None:
        return value.strip() if value else value


class ConnectionRead(BaseModel):
    id: int
    name: str
    host: str
    port: int
    database_name: str
    username: str
    health_status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ColumnMeta(BaseModel):
    name: str
    data_type: str
    nullable: bool
    is_primary_key: bool


class ForeignKeyMeta(BaseModel):
    constrained_columns: list[str]
    referred_table: str
    referred_columns: list[str]


class TableMeta(BaseModel):
    name: str
    columns: list[ColumnMeta]
    foreign_keys: list[ForeignKeyMeta]
    indexes: list[str]


class SchemaSnapshot(BaseModel):
    tables: list[TableMeta]
    relationships: list[str]
    schema_digest: str


class ConnectionTestResponse(BaseModel):
    ok: bool
    host: str
    port: int
    database_name: str
    username: str
    schema_digest: str
    tables_found: int
