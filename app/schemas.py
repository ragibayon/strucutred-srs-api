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
    total_duration_ns: int | None = None
    load_duration_ns: int | None = None
    prompt_eval_duration_ns: int | None = None
    eval_duration_ns: int | None = None


class ChatResponse(BaseModel):
    structured_srs: StructuredSRS
    rationale: list[str]
    llm_metrics: LlmMetrics | None = None
