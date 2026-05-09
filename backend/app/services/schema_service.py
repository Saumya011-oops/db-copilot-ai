import hashlib
import re
from collections import defaultdict

from sqlalchemy import create_engine, inspect

from app.schemas.connection import (
    ColumnMeta,
    ForeignKeyMeta,
    SchemaSnapshot,
    TableMeta,
)


class SchemaService:
    def inspect_schema(self, uri: str) -> SchemaSnapshot:
        engine = create_engine(uri, pool_pre_ping=True)
        inspector = inspect(engine)
        tables: list[TableMeta] = []
        relationships: list[str] = []

        try:
            for table_name in inspector.get_table_names(schema="public"):
                columns_info = inspector.get_columns(table_name, schema="public")
                pk_columns = set(
                    inspector.get_pk_constraint(table_name, schema="public").get(
                        "constrained_columns", []
                    )
                )
                columns = [
                    ColumnMeta(
                        name=column["name"],
                        data_type=str(column["type"]),
                        nullable=column.get("nullable", True),
                        is_primary_key=column["name"] in pk_columns,
                    )
                    for column in columns_info
                ]
                foreign_keys = []
                for fk in inspector.get_foreign_keys(table_name, schema="public"):
                    foreign_keys.append(
                        ForeignKeyMeta(
                            constrained_columns=fk.get("constrained_columns", []),
                            referred_table=fk.get("referred_table", ""),
                            referred_columns=fk.get("referred_columns", []),
                        )
                    )
                    relationships.append(
                        f"{table_name}.{','.join(fk.get('constrained_columns', []))}"
                        f" -> {fk.get('referred_table', '')}.{','.join(fk.get('referred_columns', []))}"
                    )

                indexes = [
                    index["name"]
                    for index in inspector.get_indexes(table_name, schema="public")
                ]
                tables.append(
                    TableMeta(
                        name=table_name,
                        columns=columns,
                        foreign_keys=foreign_keys,
                        indexes=indexes,
                    )
                )
        finally:
            engine.dispose()

        digest_source = "|".join(
            f"{table.name}:{','.join(column.name for column in table.columns)}"
            for table in tables
        )
        schema_digest = hashlib.sha256(digest_source.encode()).hexdigest()[:16]
        return SchemaSnapshot(
            tables=tables,
            relationships=relationships,
            schema_digest=schema_digest,
        )

    def select_relevant_schema(self, snapshot: SchemaSnapshot, prompt: str, limit: int = 6) -> SchemaSnapshot:
        normalized_prompt = re.findall(r"[a-zA-Z_]+", prompt.lower())
        scores = defaultdict(int)

        for token in normalized_prompt:
            for table in snapshot.tables:
                if token in table.name.lower():
                    scores[table.name] += 5
                for column in table.columns:
                    if token in column.name.lower():
                        scores[table.name] += 3

        ranked = sorted(
            snapshot.tables,
            key=lambda table: (scores[table.name], len(table.foreign_keys), -len(table.columns)),
            reverse=True,
        )
        selected_names = {table.name for table in ranked[:limit] if scores[table.name] > 0}

        if not selected_names:
            selected_names = {table.name for table in snapshot.tables[: min(limit, len(snapshot.tables))]}

        expanded = []
        for table in snapshot.tables:
            if table.name in selected_names:
                expanded.append(table)
                for fk in table.foreign_keys:
                    selected_names.add(fk.referred_table)

        relationships = [
            relation
            for relation in snapshot.relationships
            if relation.split(" -> ")[0].split(".")[0] in selected_names
        ]
        return SchemaSnapshot(
            tables=[table for table in snapshot.tables if table.name in selected_names],
            relationships=relationships,
            schema_digest=snapshot.schema_digest,
        )

    def format_for_prompt(self, snapshot: SchemaSnapshot) -> str:
        lines = []
        for table in snapshot.tables:
            lines.append(f"Table {table.name}")
            for column in table.columns:
                pk_marker = " primary_key" if column.is_primary_key else ""
                null_marker = " nullable" if column.nullable else " required"
                lines.append(
                    f"  - {column.name}: {column.data_type}{pk_marker}{null_marker}"
                )
            for fk in table.foreign_keys:
                lines.append(
                    f"  - FK {','.join(fk.constrained_columns)} -> {fk.referred_table}({','.join(fk.referred_columns)})"
                )
        if snapshot.relationships:
            lines.append("Relationships")
            lines.extend(f"  - {item}" for item in snapshot.relationships)
        return "\n".join(lines)


schema_service = SchemaService()
