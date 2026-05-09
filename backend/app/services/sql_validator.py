import re

try:
    import sqlglot
    from sqlglot import exp
except ImportError:  # pragma: no cover
    sqlglot = None
    exp = None

BLOCKED_KEYWORDS = {
    "DROP",
    "DELETE",
    "UPDATE",
    "INSERT",
    "ALTER",
    "TRUNCATE",
    "CREATE",
    "GRANT",
    "REVOKE",
    "MERGE",
    "CALL",
}


class SQLValidator:
    def validate(self, sql: str) -> str:
        cleaned = sql.strip().strip("`")
        if not cleaned:
            raise ValueError("No SQL was generated.")

        normalized = re.sub(r"\s+", " ", cleaned).upper()
        if any(keyword in normalized for keyword in BLOCKED_KEYWORDS):
            raise ValueError("Unsafe SQL detected and blocked.")

        if ";" in cleaned.rstrip(";"):
            raise ValueError("Multiple statements are not allowed.")

        if sqlglot and exp:
            parsed = sqlglot.parse_one(cleaned, dialect="postgres")
            allowed = (exp.Select, exp.With, exp.Union, exp.Subquery, exp.Paren)
            if not isinstance(parsed, allowed):
                raise ValueError("Only SELECT queries are allowed.")

            for node in parsed.walk():
                if isinstance(
                    node,
                    (exp.Delete, exp.Update, exp.Insert, exp.Create, exp.Drop, exp.Alter),
                ):
                    raise ValueError("Unsafe SQL operation detected.")
        else:
            if not re.match(r"^\s*(WITH\b.+\bSELECT\b|SELECT\b)", cleaned, flags=re.IGNORECASE | re.DOTALL):
                raise ValueError("Only SELECT queries are allowed.")

        return cleaned.rstrip(";")


sql_validator = SQLValidator()
