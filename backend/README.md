# SRSGen API

Backend service for restructuring raw Software Requirements Specification (SRS) text into a fixed, structured outline.

The API accepts a single `prompt` string containing an input SRS, sends it to a local Ollama model through LangChain, and returns:

- `structured_srs`: the normalized SRS mapped into the target format
- `rationale`: notes about what was moved, rewritten, or left unspecified
- `llm_metrics`: basic model usage and timing metadata when available

This README is written as an operating guide for frontend or integration engineers so they can run the backend without handholding.

## What This Service Does

The app exposes a small FastAPI server with three routes:

- `GET /` for a basic status check
- `GET /health` for health verification
- `POST /srs` for SRS restructuring

The `/srs` endpoint:

1. Accepts an input body of shape `{ "prompt": "..." }`
2. Validates that `prompt` is not empty
3. Sends the text to a local Ollama chat model
4. Forces the model output into a structured response schema
5. Returns the transformed SRS plus rationale and model metrics

## Tech Stack

- Python `3.12`
- FastAPI
- Uvicorn
- LangChain
- LangChain Ollama integration
- Local Ollama model: `qwen3.5:0.8b`
- Dependency management: `uv`

## Project Structure

```text
srsgen-app/
├── app/
│   ├── api/routes.py                 # HTTP routes
│   ├── errors.py                     # Custom application errors
│   ├── main.py                       # FastAPI app entrypoint
│   ├── schemas.py                    # Request/response models
│   └── services/llm/
│       ├── agent.py                  # LangChain agent orchestration
│       ├── model.py                  # Ollama model configuration
│       ├── output.py                 # Structured response schema
│       ├── prompts.py                # Prompt builders
│       └── system_prompt.txt         # System prompt for restructuring
├── data/
│   ├── *.md                          # Sample source SRS files
│   ├── chat_payloads.jsonl           # Example payload dataset
│   └── md_to_chat_json.py            # Helper to convert markdown to payloads
├── log/                              # Example responses / request logs
├── requests.http                     # Ready-made API requests for IDE clients
├── pyproject.toml                    # Project metadata and dependencies
└── uv.lock                           # Locked dependency graph
```

## Prerequisites

You need all of the following installed locally:

### 1. Python 3.12

This project is configured for Python `>=3.12`.

Check:

```bash
python3 --version
```

Expected major/minor version:

```text
Python 3.12.x
```

### 2. `uv`

This project uses `uv` for dependency installation and environment management.

Check:

```bash
uv --version
```

Install if missing:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### 3. Ollama

The backend depends on a **locally running Ollama instance**. This is not optional with the current codebase.

Check:

```bash
ollama --version
```

Install if missing:

- macOS: install from the Ollama app or package
- Linux: follow Ollama install instructions for your distro

### 4. Required model in Ollama

The code is hardcoded to use:

```text
qwen3.5:0.8b
```

This value is defined in [`app/services/llm/model.py`](/Users/ragibayon/Code/srsgen-app/app/services/llm/model.py:4).

Pull the model before starting the API:

```bash
ollama pull qwen3.5:0.8b
```

Optional verification:

```bash
ollama list
```

You should see `qwen3.5:0.8b` in the local model list.

## First-Time Setup

From the repository root:

```bash
cd /Users/ragibayon/Code/srsgen-app
```

Install dependencies:

```bash
uv sync
```

This will create or update the local virtual environment and install the packages pinned by `uv.lock`.

## Starting Ollama

Ollama must be running before the API can serve `/srs` requests.

Depending on your installation:

- If you use the desktop app, launch Ollama normally.
- If you use CLI/background mode, make sure the Ollama service is up.

Quick smoke test:

```bash
ollama run qwen3.5:0.8b "Say hello"
```

If that command fails, the API will also fail for `/srs`.

## Running the API

### Preferred command

From the project root:

```bash
uv run uvicorn app.main:app --reload
```

This starts the FastAPI server with autoreload enabled.

Default local address:

```text
http://127.0.0.1:8000
```

### If `uv run` gives you trouble locally

You can run directly from the virtual environment after `uv sync`:

```bash
.venv/bin/uvicorn app.main:app --reload
```

### Production-style run

If you do not want reload:

```bash
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Verifying the Server Is Up

### Root endpoint

```bash
curl http://127.0.0.1:8000/
```

Expected response:

```json
{
  "status": "ok",
  "message": "SRSGen API is running"
}
```

### Health endpoint

```bash
curl http://127.0.0.1:8000/health
```

Expected response:

```json
{
  "status": "healthy"
}
```

## Interactive API Docs

Once the server is running, FastAPI exposes:

- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

Frontend engineers can use Swagger UI to manually test the `/srs` payload and inspect the response schema.

## Main API Contract

### `POST /srs`

Restructures a raw SRS into the backend's fixed outline.

#### Request body

```json
{
  "prompt": "Raw SRS text here"
}
```

#### Required field

- `prompt`: string, must not be empty after trimming whitespace

#### Example request

```bash
curl -X POST http://127.0.0.1:8000/srs \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "# 1. Introduction\n\nThis document specifies the requirements for the development of a Smart House called DigitalHome (DH). The system allows residents to manage security, environmental controls, lighting, and small appliances through a web interface.\n\n# 2. Users\n\nGeneral users can monitor and control the home environment. A technician can configure the system, establish user accounts, and start or stop system operation.\n\n# 3. Functional Requirements\n\nThe system shall support thermostats, humidistats, contact sensors, alarms, and programmable power switches. Users shall be able to monitor and control temperature, humidity, security, and appliance state from a web-ready device.\n\n# 4. Non-Functional Requirements\n\nThe system shall update environmental displays at least every two seconds, support authentication, provide daily backups, and restore data from the most recent backup after failures.\n\n# 5. References\n\nThe system shall follow relevant IEEE standards and use Transport Layer Security for secure communications."
  }'
```

### Response shape

Successful responses follow this schema:

```json
{
  "structured_srs": {
    "introduction": {
      "purpose": "string",
      "scope": "string",
      "product_overview": {
        "product_perspective": "string",
        "product_functions": "string",
        "user_characteristics": "string",
        "limitations": "string"
      },
      "definitions": "string"
    },
    "references": "string",
    "specific_requirements": {
      "external_interfaces": "string",
      "functions": "string",
      "usability_requirements": "string",
      "performance_requirements": "string",
      "logical_database_requirements": "string",
      "design_constraints": "string",
      "software_system_attributes": "string",
      "supporting_information": "string"
    },
    "verification": "string",
    "appendices": {
      "assumptions_and_dependencies": "string",
      "acronyms_and_abbreviations": "string"
    }
  },
  "rationale": [
    "string"
  ],
  "llm_metrics": {
    "model_name": "string or null",
    "model_provider": "string or null",
    "done_reason": "string or null",
    "input_tokens": 0,
    "output_tokens": 0,
    "total_tokens": 0,
    "total_duration_seconds": 0.0,
    "load_duration_seconds": 0.0,
    "prompt_eval_duration_seconds": 0.0,
    "eval_duration_seconds": 0.0
  }
}
```

### Response semantics

- `structured_srs` is the normalized output mapped to the backend schema
- `rationale` explains how the original text was reorganized or where information was missing
- `llm_metrics` may be `null` if model metadata is unavailable

## Error Responses

The app uses custom HTTP errors defined in [`app/errors.py`](/Users/ragibayon/Code/srsgen-app/app/errors.py:1).

### `400 Bad Request`

Returned when `prompt` is empty or only whitespace.

Example:

```json
{
  "detail": "`prompt` must not be empty."
}
```

### `504 Gateway Timeout`

Returned when the LLM call times out.

Example:

```json
{
  "detail": "The SRS generation request timed out."
}
```

### `502 Bad Gateway`

Returned when the model response is missing expected structured output.

Example:

```json
{
  "detail": "The model returned an invalid structured response."
}
```

### `500 Internal Server Error`

Returned for other generation failures.

Example:

```json
{
  "detail": "Failed to generate SRS."
}
```

## How the Model Is Configured

The LLM integration currently lives in [`app/services/llm/model.py`](/Users/ragibayon/Code/srsgen-app/app/services/llm/model.py:1).

Current settings:

- Provider: Ollama
- Model: `qwen3.5:0.8b`
- Temperature: `0.0`

Important implication:

- This backend is currently tied to local Ollama.
- There is no environment-variable based model selection yet.
- There is no OpenAI-backed runtime path in the current implementation even though the dependency exists in `pyproject.toml`.

If you change the model name in code, the same model must also exist in Ollama locally.

## Prompting Behavior

The system prompt is stored in [`app/services/llm/system_prompt.txt`](/Users/ragibayon/Code/srsgen-app/app/services/llm/system_prompt.txt:1).

High-level behavior:

- Preserve meaning from the source SRS
- Improve organization and readability
- Do not invent missing requirements
- Explicitly mark missing sections as `Not specified in the input SRS.`
- Return content in a fixed outline

The per-request prompt builder lives in [`app/services/llm/prompts.py`](/Users/ragibayon/Code/srsgen-app/app/services/llm/prompts.py:9).

## Useful Local Files for Frontend / QA

### Ready-made request file

[`requests.http`](/Users/ragibayon/Code/srsgen-app/requests.http:1) contains request examples for editors that support HTTP client files, such as VS Code or JetBrains IDEs.

Included requests:

- `GET /`
- `GET /health`
- `POST /srs`

### Sample input data

The `data/` directory contains example SRS markdown files:

- [`data/home_cleaned.md`](/Users/ragibayon/Code/srsgen-app/data/home_cleaned.md:1)
- [`data/get_real_cleaned.md`](/Users/ragibayon/Code/srsgen-app/data/get_real_cleaned.md:1)

These are useful for manual testing or frontend integration tests.

### Example logged model output

The `log/` directory contains example backend responses, such as:

- [`log/Response-1777511662059.json`](/Users/ragibayon/Code/srsgen-app/log/Response-1777511662059.json:1)

Use these files if the frontend team wants to mock the API before running Ollama locally.

## Helper Script for Payload Generation

There is a small helper script at [`data/md_to_chat_json.py`](/Users/ragibayon/Code/srsgen-app/data/md_to_chat_json.py:1).

It scans markdown files under `data/` and appends JSONL payloads containing:

```json
{
  "source_file": "example.md",
  "prompt": "..."
}
```

Run it with:

```bash
.venv/bin/python data/md_to_chat_json.py
```

Optional arguments:

```bash
.venv/bin/python data/md_to_chat_json.py --data-dir data --output data/chat_payloads.jsonl
```

Notes:

- The script appends new entries only for source markdown files not already recorded
- It is useful for creating replayable request fixtures

## Local Development Workflow

Recommended day-to-day flow:

1. Start Ollama
2. Confirm the model exists with `ollama list`
3. Start the API with `uv run uvicorn app.main:app --reload`
4. Verify `GET /health`
5. Test `/srs` from Swagger UI, `curl`, or `requests.http`

## Troubleshooting

### Problem: `POST /srs` returns 500

Likely causes:

- Ollama is not running
- The required model was not pulled
- The local model crashed or returned malformed output

Checks:

```bash
ollama list
```

```bash
ollama run qwen3.5:0.8b "test"
```

### Problem: `POST /srs` returns 504

Cause:

- The model invocation timed out

Typical fixes:

- Retry the request
- Use a lighter/faster model
- Reduce input size
- Check whether Ollama is overloaded

### Problem: `POST /srs` returns 502

Cause:

- The LLM did not return the structured object expected by the backend

Typical fixes:

- Retry the request
- Verify the local model is healthy
- Review prompt or model changes if someone modified the backend

### Problem: `uv run` fails locally

Possible causes:

- `uv` is not installed
- dependencies were not synced yet
- local cache or environment issues

Try:

```bash
uv sync
```

Then:

```bash
.venv/bin/uvicorn app.main:app --reload
```

### Problem: `ModuleNotFoundError` on startup

Cause:

- dependencies are not installed into the environment being used

Fix:

```bash
uv sync
```

Then run the app again from the repo root.

### Problem: frontend receives CORS errors

Important:

- The current backend does **not** configure CORS middleware.
- If the frontend runs on a different origin, browser calls may fail.

Current status:

- Server-to-server calls are fine
- Browser-based local dev from another port may need CORS added in FastAPI

If needed, add FastAPI CORS middleware in [`app/main.py`](/Users/ragibayon/Code/srsgen-app/app/main.py:1).

## Known Limitations

- No authentication
- No persistence layer or database
- No streaming responses
- No background queue
- No configurable model selection via environment variables
- No CORS setup yet
- No automated tests currently present in the repository

## Suggested Frontend Integration Assumptions

Until the backend changes, the frontend should assume:

- base URL is `http://127.0.0.1:8000` in local development
- request payload is exactly `{ prompt: string }`
- response is synchronous
- generation may take noticeably longer than a normal CRUD API call
- errors can be `400`, `500`, `502`, or `504`
- `llm_metrics` may be present and can be displayed for debugging, but should not be required for UI correctness

## Minimal Frontend Example

```ts
const response = await fetch("http://127.0.0.1:8000/srs", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    prompt: rawSrsText,
  }),
});

if (!response.ok) {
  const error = await response.json();
  throw new Error(error.detail ?? "Request failed");
}

const data = await response.json();
console.log(data.structured_srs);
```

## Command Cheat Sheet

Install dependencies:

```bash
uv sync
```

Pull the Ollama model:

```bash
ollama pull qwen3.5:0.8b
```

Start the API:

```bash
uv run uvicorn app.main:app --reload
```

Health check:

```bash
curl http://127.0.0.1:8000/health
```

Test the main endpoint:

```bash
curl -X POST http://127.0.0.1:8000/srs \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Example SRS text"}'
```

## Current Implementation References

- App entrypoint: [`app/main.py`](/Users/ragibayon/Code/srsgen-app/app/main.py:1)
- Routes: [`app/api/routes.py`](/Users/ragibayon/Code/srsgen-app/app/api/routes.py:1)
- Request/response models: [`app/schemas.py`](/Users/ragibayon/Code/srsgen-app/app/schemas.py:1)
- Error mapping: [`app/errors.py`](/Users/ragibayon/Code/srsgen-app/app/errors.py:1)
- Agent orchestration: [`app/services/llm/agent.py`](/Users/ragibayon/Code/srsgen-app/app/services/llm/agent.py:1)
- Model config: [`app/services/llm/model.py`](/Users/ragibayon/Code/srsgen-app/app/services/llm/model.py:1)
- Output schema: [`app/services/llm/output.py`](/Users/ragibayon/Code/srsgen-app/app/services/llm/output.py:1)
- Prompt builder: [`app/services/llm/prompts.py`](/Users/ragibayon/Code/srsgen-app/app/services/llm/prompts.py:1)
- System prompt: [`app/services/llm/system_prompt.txt`](/Users/ragibayon/Code/srsgen-app/app/services/llm/system_prompt.txt:1)

## One-Line Startup Summary

If you only need the shortest path:

```bash
uv sync
ollama pull qwen3.5:0.8b
uv run uvicorn app.main:app --reload
```

Then open:

```text
http://127.0.0.1:8000/docs
```
