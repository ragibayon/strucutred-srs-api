import type { ChatResponse, ApiErrorBody } from './types'

// In dev, Vite proxies /api/* to http://127.0.0.1:8000/* (see vite.config.ts).
// In production, set VITE_API_BASE_URL to point directly at the FastAPI host.
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'

export class SrsApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
    this.name = 'SrsApiError'
  }
}

/**
 * POST /srs — restructure the given SRS prompt.
 * Throws SrsApiError on HTTP 4xx/5xx (the message is the FastAPI `detail`).
 * Throws DOMException(AbortError) when the caller aborts.
 */
export async function generateSrs(
  prompt: string,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}/srs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
      signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err
    }
    throw new SrsApiError(
      'Could not reach the SRSGen API. Make sure the FastAPI backend is running on http://127.0.0.1:8000.',
      0,
    )
  }

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`
    try {
      const body = (await response.json()) as Partial<ApiErrorBody>
      if (body && typeof body.detail === 'string') {
        detail = body.detail
      }
    } catch {
      // Non-JSON error body — keep the generic message.
    }
    throw new SrsApiError(detail, response.status)
  }

  return (await response.json()) as ChatResponse
}

/**
 * GET /health — lightweight check used to render the connection indicator.
 */
export async function checkHealth(signal?: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal })
    return res.ok
  } catch {
    return false
  }
}
