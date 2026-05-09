from decimal import Decimal

from app.schemas.query import ChartSuggestion


class ChartService:
    def suggest(self, rows: list[dict], columns: list[str]) -> list[ChartSuggestion]:
        if len(columns) < 2 or not rows:
            return []

        numeric_columns = [
            column
            for column in columns
            if isinstance(rows[0].get(column), (int, float, Decimal))
        ]
        categorical_columns = [
            column for column in columns if isinstance(rows[0].get(column), str)
        ]
        suggestions: list[ChartSuggestion] = []

        if categorical_columns and numeric_columns:
            suggestions.append(
                ChartSuggestion(
                    type="bar",
                    x_key=categorical_columns[0],
                    y_key=numeric_columns[0],
                    title=f"{numeric_columns[0]} by {categorical_columns[0]}",
                )
            )
            suggestions.append(
                ChartSuggestion(
                    type="pie",
                    x_key=categorical_columns[0],
                    y_key=numeric_columns[0],
                    title=f"Share of {numeric_columns[0]}",
                )
            )

        if len(numeric_columns) >= 1:
            timeish = next(
                (
                    column
                    for column in columns
                    if "date" in column.lower() or "time" in column.lower()
                ),
                None,
            )
            if timeish:
                suggestions.append(
                    ChartSuggestion(
                        type="line",
                        x_key=timeish,
                        y_key=numeric_columns[0],
                        title=f"{numeric_columns[0]} over {timeish}",
                    )
                )

        return suggestions[:3]


chart_service = ChartService()
