import json

from google import genai
from google.genai import types

from app.core.config import settings


class LLMService:
    def __init__(self) -> None:
        self.client = genai.Client(api_key=settings.gemini_api_key) if settings.gemini_api_key else None

    def _ensure_client(self) -> genai.Client:
        if not self.client:
            raise ValueError("Missing GEMINI_API_KEY. Set it before running AI queries.")
        return self.client

    def generate_sql(
        self,
        prompt: str,
        schema_context: str,
        previous_sql: str | None = None,
        execution_error: str | None = None,
    ) -> dict[str, str]:
        client = self._ensure_client()
        system_instruction = (
            "You are an elite PostgreSQL analytics copilot. "
            "Return only valid JSON with keys sql, explanation, optimization_tip. "
            "Generate read-only PostgreSQL SQL only. Never use data-changing statements. "
            "Prefer readable aliases, explicit joins, sensible ordering, and LIMIT when useful."
        )
        repair_note = ""
        if previous_sql and execution_error:
            repair_note = (
                "\nPrevious SQL failed. Repair it while keeping the intent.\n"
                f"Previous SQL: {previous_sql}\n"
                f"Execution error: {execution_error}\n"
            )
        user_prompt = (
            "Database dialect: PostgreSQL\n"
            "Business rule: only SELECT statements are allowed.\n"
            "Relevant schema:\n"
            f"{schema_context}\n\n"
            "User question:\n"
            f"{prompt}\n"
            f"{repair_note}\n"
            "Return JSON only."
        )

        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.2,
                response_mime_type="application/json",
                thinking_config=types.ThinkingConfig(thinking_budget=0),
            ),
        )
        return json.loads(response.text)


llm_service = LLMService()
