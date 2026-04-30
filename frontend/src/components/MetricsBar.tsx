import type { LlmMetrics } from '../types'

interface Props {
  metrics: LlmMetrics | null
}

function formatNs(ns: number | null | undefined): string {
  if (ns == null) return '—'
  const ms = ns / 1_000_000
  if (ms < 1) return `${ms.toFixed(2)} ms`
  if (ms < 1000) return `${ms.toFixed(0)} ms`
  return `${(ms / 1000).toFixed(2)} s`
}

function formatNumber(n: number | null | undefined): string {
  if (n == null) return '—'
  return n.toLocaleString()
}

export function MetricsBar({ metrics }: Props) {
  if (!metrics) return null

  const items: Array<{ label: string; value: string; group: 'model' | 'tokens' | 'time' }> = [
    { label: 'Model', value: metrics.model_name ?? '—', group: 'model' },
    { label: 'Provider', value: metrics.model_provider ?? '—', group: 'model' },
    { label: 'Reason', value: metrics.done_reason ?? '—', group: 'model' },
    { label: 'In', value: formatNumber(metrics.input_tokens), group: 'tokens' },
    { label: 'Out', value: formatNumber(metrics.output_tokens), group: 'tokens' },
    { label: 'Total', value: formatNumber(metrics.total_tokens), group: 'tokens' },
    { label: 'Total time', value: formatNs(metrics.total_duration_ns), group: 'time' },
    { label: 'Load', value: formatNs(metrics.load_duration_ns), group: 'time' },
    { label: 'Prompt eval', value: formatNs(metrics.prompt_eval_duration_ns), group: 'time' },
    { label: 'Eval', value: formatNs(metrics.eval_duration_ns), group: 'time' },
  ]

  return (
    <div className="border-t border-ink-100 bg-paper px-5 py-2">
      <div className="scrollbar-thin flex items-center gap-x-5 gap-y-1 overflow-x-auto whitespace-nowrap">
        {items.map((item, idx) => {
          const prevGroup = idx > 0 ? items[idx - 1].group : null
          const showDivider = prevGroup !== null && prevGroup !== item.group
          return (
            <div key={item.label} className="flex items-center gap-x-5">
              {showDivider && <span className="h-3 w-px bg-ink-200" aria-hidden="true" />}
              <div className="flex items-baseline gap-1.5 font-mono text-[11px]">
                <span className="uppercase tracking-wider text-ink-400">{item.label}</span>
                <span className="font-medium text-ink-800">{item.value}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
