from dataclasses import dataclass
import logging
import time
from typing import Any

from langchain.agents import create_agent
from langchain_core.messages import AIMessage

from app.services.llm.model import MODEL_NAME, get_llm
from app.services.llm.output import StructuredSRSResponse
from app.schemas import LlmMetrics
from app.services.llm.prompts import (
    build_restructure_srs_message,
    get_system_prompt,
)

logger = logging.getLogger(__name__)


def get_agent():
    llm = get_llm()

    return create_agent(
        model=llm,
        tools=[],
        system_prompt=get_system_prompt(),
        response_format=StructuredSRSResponse,
    )


@dataclass
class AgentRunResult:
    structured_response: StructuredSRSResponse
    llm_metrics: LlmMetrics | None


def _extract_llm_metrics(result: dict[str, Any]) -> LlmMetrics | None:
    messages = result.get("messages") or []
    ai_messages = [message for message in messages if isinstance(message, AIMessage)]
    if not ai_messages:
        return None

    final_message = ai_messages[-1]
    usage_metadata = final_message.usage_metadata or {}
    response_metadata = getattr(final_message, "response_metadata", None) or {}

    return LlmMetrics(
        model_name=response_metadata.get("model_name") or response_metadata.get("model"),
        model_provider=response_metadata.get("model_provider"),
        done_reason=response_metadata.get("done_reason"),
        input_tokens=usage_metadata.get("input_tokens"),
        output_tokens=usage_metadata.get("output_tokens"),
        total_tokens=usage_metadata.get("total_tokens"),
        total_duration_ns=response_metadata.get("total_duration"),
        load_duration_ns=response_metadata.get("load_duration"),
        prompt_eval_duration_ns=response_metadata.get("prompt_eval_duration"),
        eval_duration_ns=response_metadata.get("eval_duration"),
    )


def run_agent(prompt: str) -> AgentRunResult:
    logger.info(
        "Preparing LLM agent call model=%s prompt_chars=%s",
        MODEL_NAME,
        len(prompt),
    )
    agent = get_agent()
    start = time.perf_counter()
    logger.info("Starting Ollama invocation model=%s", MODEL_NAME)
    result = agent.invoke(
        {
            "messages": [
                {
                    "role": "user",
                    "content": build_restructure_srs_message(prompt),
                }
            ]
        }
    )
    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    logger.info("Finished Ollama invocation model=%s duration_ms=%s", MODEL_NAME, duration_ms)
    return AgentRunResult(
        structured_response=result["structured_response"],
        llm_metrics=_extract_llm_metrics(result),
    )
