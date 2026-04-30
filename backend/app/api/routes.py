import logging

from fastapi import APIRouter
from app.errors import (
    InvalidPromptError,
    MalformedModelResponseError,
    ModelTimeoutError,
    SrsGenerationError,
)
from app.schemas import ChatRequest, ChatResponse, RawChatResponse
from app.services.llm.agent import run_agent, run_raw_llm
from app.services.llm.model import MODEL_NAME

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/")
def root():
    logger.info("API request received method=GET path=/")
    return {"status": "ok", "message": "SRSGen API is running"}


@router.get("/health")
def health():
    logger.info("API request received method=GET path=/health")
    return {"status": "healthy"}


@router.post("/srs", response_model=ChatResponse)
def chat(req: ChatRequest):
    prompt = req.prompt.strip()
    logger.info(
        "API request received method=POST path=/srs model=%s raw_prompt_chars=%s trimmed_prompt_chars=%s",
        MODEL_NAME,
        len(req.prompt),
        len(prompt),
    )
    if not prompt:
        logger.warning("Rejected /srs request because prompt was empty after trimming")
        raise InvalidPromptError()

    try:
        result = run_agent(prompt)
    except TimeoutError as exc:
        logger.warning("LLM request timed out for /srs", exc_info=exc)
        raise ModelTimeoutError() from exc
    except KeyError as exc:
        logger.exception("LLM response was missing structured output")
        raise MalformedModelResponseError() from exc
    except Exception as exc:
        logger.exception("Unhandled error while generating SRS")
        raise SrsGenerationError() from exc

    logger.info("Completed API request method=POST path=/srs model=%s", MODEL_NAME)
    return ChatResponse(
        structured_srs=result.structured_response.structured_srs,
        rationale=result.structured_response.rationale,
        llm_metrics=result.llm_metrics,
    )


@router.post("/srs/raw", response_model=RawChatResponse)
def raw_chat(req: ChatRequest):
    prompt = req.prompt.strip()
    logger.info(
        "API request received method=POST path=/srs/raw model=%s raw_prompt_chars=%s trimmed_prompt_chars=%s",
        MODEL_NAME,
        len(req.prompt),
        len(prompt),
    )
    if not prompt:
        logger.warning(
            "Rejected /srs/raw request because prompt was empty after trimming"
        )
        raise InvalidPromptError()

    try:
        result = run_raw_llm(prompt)
    except TimeoutError as exc:
        logger.warning("LLM request timed out for /srs/raw", exc_info=exc)
        raise ModelTimeoutError() from exc
    except Exception as exc:
        logger.exception("Unhandled error while generating raw SRS output")
        raise SrsGenerationError() from exc

    logger.info("Completed API request method=POST path=/srs/raw model=%s", MODEL_NAME)
    return RawChatResponse(
        model_name=MODEL_NAME,
        content=result.content,
        llm_metrics=result.llm_metrics,
    )
