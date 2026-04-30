import { useEffect, useRef, useState } from 'react'
import { PromptForm } from './components/PromptForm'
import { StructuredSrsView } from './components/StructuredSrsView'
import { RationaleList } from './components/RationaleList'
import { MetricsBar } from './components/MetricsBar'
import { ErrorBanner } from './components/ErrorBanner'
import { generateSrs, checkHealth, SrsApiError } from './api'
import type { ChatResponse } from './types'

type RightTab = 'srs' | 'rationale'
type HealthState = 'unknown' | 'healthy' | 'down'

function HealthIndicator({ state }: { state: HealthState }) {
  const dot =
    state === 'healthy' ? 'bg-teal-500' : state === 'down' ? 'bg-crimson-500' : 'bg-ink-300'
  const label =
    state === 'healthy' ? 'API healthy' : state === 'down' ? 'API unreachable' : 'Checking…'
  return (
    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-500">
      <span className="relative flex h-2 w-2">
        {state === 'healthy' && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-50" />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${dot}`} />
      </span>
      <span>{label}</span>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="bg-grid relative flex flex-1 items-center justify-center bg-paper">
      <div className="absolute inset-0 bg-gradient-to-br from-paper via-paper/80 to-transparent" />
      <div className="relative max-w-sm px-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center border border-ink-200 bg-surface shadow-crisp">
          <span className="font-mono text-xs font-semibold text-teal-700">29148</span>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-400">Awaiting input</p>
        <h3 className="mt-1 text-base font-semibold text-ink-800">No SRS generated yet</h3>
        <p className="mt-2 text-[13px] leading-6 text-ink-500">
          Paste an SRS on the left or pick a sample, then press{' '}
          <span className="font-mono text-ink-700">Restructure</span>. The model returns a
          document mapped onto the IEEE outline along with a rationale for each change.
        </p>
      </div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="flex flex-1 items-center justify-center bg-paper">
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center">
          <svg className="h-8 w-8 animate-spin text-teal-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" className="opacity-25" />
            <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-400">Inference running</p>
        <p className="mt-1 text-sm font-medium text-ink-800">Calling the model…</p>
        <p className="mt-1 text-[12px] text-ink-500">10–60 s depending on prompt size and model load.</p>
      </div>
    </div>
  )
}

function App() {
  const [response, setResponse] = useState<ChatResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rightTab, setRightTab] = useState<RightTab>('srs')
  const [health, setHealth] = useState<HealthState>('unknown')
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    let cancelled = false
    const ping = async () => {
      const ok = await checkHealth()
      if (!cancelled) setHealth(ok ? 'healthy' : 'down')
    }
    ping()
    const interval = window.setInterval(ping, 15_000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [])

  const handleSubmit = async (prompt: string) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setError(null)
    setIsLoading(true)
    try {
      const data = await generateSrs(prompt, controller.signal)
      setResponse(data)
      setRightTab('srs')
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // user cancelled — no error to show
      } else if (err instanceof SrsApiError) {
        setError(err.message)
      } else {
        setError('Unexpected error. Check the browser console for details.')
        console.error(err)
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null
      }
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    abortRef.current?.abort()
  }

  return (
    <div className="flex h-screen flex-col bg-paper">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-ink-200 bg-surface px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center bg-ink-900 text-paper">
            <span className="font-mono text-[10px] font-semibold tracking-wider">SRS</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-ink-900">SRSGen</h1>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-500">
              Automatic SRS Restructuring · ISO/IEC/IEEE 29148
            </p>
          </div>
        </div>
        <HealthIndicator state={health} />
      </header>

      {/* Body — two panes */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left — input */}
        <div className="flex w-1/2 flex-col border-r border-ink-200 bg-surface">
          <PromptForm onSubmit={handleSubmit} isLoading={isLoading} onCancel={handleCancel} />
        </div>

        {/* Right — output */}
        <div className="flex w-1/2 flex-col bg-surface">
          {error && (
            <div className="border-b border-ink-100">
              <ErrorBanner message={error} onDismiss={() => setError(null)} />
            </div>
          )}

          {!response && !isLoading && <EmptyState />}
          {!response && isLoading && <LoadingState />}

          {response && (
            <>
              <div className="flex border-b border-ink-100 bg-surface">
                <button
                  onClick={() => setRightTab('srs')}
                  className={`relative px-5 py-2.5 font-mono text-[11px] uppercase tracking-wider transition ${
                    rightTab === 'srs'
                      ? 'text-teal-700'
                      : 'text-ink-500 hover:text-ink-800'
                  }`}
                >
                  Structured SRS
                  {rightTab === 'srs' && (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 bg-teal-600" />
                  )}
                </button>
                <button
                  onClick={() => setRightTab('rationale')}
                  className={`relative flex items-center gap-1.5 px-5 py-2.5 font-mono text-[11px] uppercase tracking-wider transition ${
                    rightTab === 'rationale'
                      ? 'text-teal-700'
                      : 'text-ink-500 hover:text-ink-800'
                  }`}
                >
                  Rationale
                  <span className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-700">
                    {response.rationale.length}
                  </span>
                  {rightTab === 'rationale' && (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 bg-teal-600" />
                  )}
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                {rightTab === 'srs' ? (
                  <StructuredSrsView srs={response.structured_srs} />
                ) : (
                  <RationaleList rationale={response.rationale} />
                )}
              </div>
              <MetricsBar metrics={response.llm_metrics} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
