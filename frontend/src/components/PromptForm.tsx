import { useState } from 'react'
import { SAMPLES } from '../samples'

interface Props {
  onSubmit: (prompt: string) => void
  isLoading: boolean
  onCancel: () => void
}

export function PromptForm({ onSubmit, isLoading, onCancel }: Props) {
  const [prompt, setPrompt] = useState('')

  const trimmed = prompt.trim()
  const charCount = prompt.length
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0
  const canSubmit = !isLoading && trimmed.length > 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (canSubmit) onSubmit(trimmed)
  }

  const loadSample = (id: string) => {
    const sample = SAMPLES.find((s) => s.id === id)
    if (sample) setPrompt(sample.text)
  }

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-ink-100 bg-surface px-5 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-400">Input</span>
            <span className="h-1 w-1 rounded-full bg-ink-200" />
            <span className="font-mono text-[11px] text-ink-400">unstructured SRS</span>
          </div>
          <h2 className="mt-0.5 text-sm font-semibold text-ink-800">Source document</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <select
            onChange={(e) => {
              if (e.target.value) {
                loadSample(e.target.value)
                e.target.value = ''
              }
            }}
            defaultValue=""
            disabled={isLoading}
            className="cursor-pointer rounded border border-ink-200 bg-surface px-2 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-600 shadow-crisp transition hover:border-ink-300 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Load sample SRS"
          >
            <option value="" disabled>
              Load sample…
            </option>
            {SAMPLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setPrompt('')}
            disabled={isLoading || !prompt}
            className="rounded border border-ink-200 bg-surface px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-600 shadow-crisp transition hover:border-ink-300 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="relative flex-1">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={`Paste your SRS here.

Markdown headings (#, ##) are fine — the model handles
restructuring on its own.

Use the sample loader above to try a known input.`}
          disabled={isLoading}
          spellCheck={false}
          className="scrollbar-thin h-full w-full resize-none border-0 bg-surface p-5 font-mono text-[13px] leading-6 text-ink-800 placeholder:text-ink-300 focus:outline-none focus:ring-0 disabled:bg-ink-50/50"
        />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-ink-100 bg-paper px-5 py-3">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-ink-400">
          <span>
            <span className="text-ink-700">{charCount.toLocaleString()}</span> chars
          </span>
          <span className="h-1 w-1 rounded-full bg-ink-200" />
          <span>
            <span className="text-ink-700">{wordCount.toLocaleString()}</span> words
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isLoading && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded border border-ink-200 bg-surface px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-700 shadow-crisp transition hover:border-ink-300 hover:bg-ink-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 rounded bg-teal-600 px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-paper shadow-crisp transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-ink-300"
          >
            {isLoading ? (
              <>
                <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-30" />
                  <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                Restructuring
              </>
            ) : (
              <>
                Restructure
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-3 w-3"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                    clipRule="evenodd"
                  />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  )
}
