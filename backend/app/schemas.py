from pydantic import BaseModel

from app.services.llm.output import StructuredSRS


class ChatRequest(BaseModel):
    prompt: str


class LlmMetrics(BaseModel):
    model_name: str | None = None
    model_provider: str | None = None
    done_reason: str | None = None
    input_tokens: int | None = None
    output_tokens: int | None = None
    total_tokens: int | None = None
    total_duration_seconds: float | None = None
    load_duration_seconds: float | None = None
    prompt_eval_duration_seconds: float | None = None
    eval_duration_seconds: float | None = None


class ChatResponse(BaseModel):
    structured_srs: StructuredSRS
    rationale: list[str]
    llm_metrics: LlmMetrics | None = None


class RawChatResponse(BaseModel):
    model_name: str
    content: str
    llm_metrics: LlmMetrics | None = None
