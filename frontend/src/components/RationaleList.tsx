interface Props {
  rationale: string[]
}

export function RationaleList({ rationale }: Props) {
  if (!rationale.length) {
    return (
      <div className="flex h-full items-center justify-center px-6">
        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-400">No rationale</p>
          <p className="mt-1 text-sm text-ink-500">The model didn't return any change notes.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-ink-100 bg-surface px-5 py-3">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-400">
          <span>Output</span>
          <span className="h-1 w-1 rounded-full bg-ink-200" />
          <span>change notes</span>
        </div>
        <div className="mt-0.5 flex items-baseline gap-3">
          <h2 className="text-sm font-semibold text-ink-800">Rationale</h2>
          <span className="font-mono text-[11px] text-ink-400">
            <span className="text-ink-700">{rationale.length}</span> {rationale.length === 1 ? 'note' : 'notes'}
          </span>
        </div>
      </div>

      <ol className="scrollbar-thin flex-1 space-y-3 overflow-y-auto bg-paper px-5 py-4">
        {rationale.map((entry, idx) => (
          <li
            key={idx}
            className="border border-ink-100 bg-surface p-4 text-[13px] leading-6 text-ink-700 shadow-crisp"
          >
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-teal-50 font-mono text-[10px] font-semibold text-teal-700">
                {idx + 1}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-400">change note</span>
            </div>
            <p className="whitespace-pre-wrap">{entry}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
