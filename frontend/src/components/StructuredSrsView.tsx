import { useMemo, useState } from 'react'
import type { StructuredSRS } from '../types'

interface Props {
  srs: StructuredSRS
}

interface Section {
  number: string
  title: string
  content: string
  /** 1 = top-level (1, 2, 3, 4, 5), 2 = second (1.1, 1.2…), 3 = third (1.3.1…) */
  level: number
}

/**
 * Flatten the nested StructuredSRS into the exact 29148 outline used by
 * system_prompt.txt. Empty `content` means a parent heading with only children
 * (e.g. "1. Introduction", "1.3 Product overview", "3. Specific requirements",
 * "5. Appendices").
 */
function flatten(srs: StructuredSRS): Section[] {
  return [
    { number: '1', title: 'Introduction', content: '', level: 1 },
    { number: '1.1', title: 'Purpose', content: srs.introduction.purpose, level: 2 },
    { number: '1.2', title: 'Scope', content: srs.introduction.scope, level: 2 },
    { number: '1.3', title: 'Product overview', content: '', level: 2 },
    {
      number: '1.3.1',
      title: 'Product perspective',
      content: srs.introduction.product_overview.product_perspective,
      level: 3,
    },
    {
      number: '1.3.2',
      title: 'Product functions',
      content: srs.introduction.product_overview.product_functions,
      level: 3,
    },
    {
      number: '1.3.3',
      title: 'User characteristics',
      content: srs.introduction.product_overview.user_characteristics,
      level: 3,
    },
    {
      number: '1.3.4',
      title: 'Limitations',
      content: srs.introduction.product_overview.limitations,
      level: 3,
    },
    { number: '1.4', title: 'Definitions', content: srs.introduction.definitions, level: 2 },

    { number: '2', title: 'References', content: srs.references, level: 1 },

    { number: '3', title: 'Specific requirements', content: '', level: 1 },
    {
      number: '3.1',
      title: 'External interfaces',
      content: srs.specific_requirements.external_interfaces,
      level: 2,
    },
    { number: '3.2', title: 'Functions', content: srs.specific_requirements.functions, level: 2 },
    {
      number: '3.3',
      title: 'Usability requirements',
      content: srs.specific_requirements.usability_requirements,
      level: 2,
    },
    {
      number: '3.4',
      title: 'Performance requirements',
      content: srs.specific_requirements.performance_requirements,
      level: 2,
    },
    {
      number: '3.5',
      title: 'Logical database requirements',
      content: srs.specific_requirements.logical_database_requirements,
      level: 2,
    },
    {
      number: '3.6',
      title: 'Design constraints',
      content: srs.specific_requirements.design_constraints,
      level: 2,
    },
    {
      number: '3.7',
      title: 'Software system attributes',
      content: srs.specific_requirements.software_system_attributes,
      level: 2,
    },
    {
      number: '3.8',
      title: 'Supporting information',
      content: srs.specific_requirements.supporting_information,
      level: 2,
    },

    { number: '4', title: 'Verification', content: srs.verification, level: 1 },

    { number: '5', title: 'Appendices', content: '', level: 1 },
    {
      number: '5.1',
      title: 'Assumptions and dependencies',
      content: srs.appendices.assumptions_and_dependencies,
      level: 2,
    },
    {
      number: '5.2',
      title: 'Acronyms and abbreviations',
      content: srs.appendices.acronyms_and_abbreviations,
      level: 2,
    },
  ]
}

const NOT_SPECIFIED_PATTERN = /^not specified in the input srs\.?$/i

function srsToText(srs: StructuredSRS): string {
  return flatten(srs)
    .map((s) => (s.content ? `${s.number} ${s.title}\n\n${s.content}` : `${s.number} ${s.title}`))
    .join('\n\n')
}

function srsToMarkdown(srs: StructuredSRS): string {
  return flatten(srs)
    .map((s) => {
      const hashes = '#'.repeat(Math.min(s.level + 1, 6))
      const heading = `${hashes} ${s.number} ${s.title}`
      return s.content ? `${heading}\n\n${s.content}` : heading
    })
    .join('\n\n')
}

function SectionContent({ content }: { content: string }) {
  if (!content.trim()) return null
  if (NOT_SPECIFIED_PATTERN.test(content.trim())) {
    return (
      <p className="mt-1.5 inline-flex items-center gap-1.5 rounded bg-amber-50 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-amber-700">
        <span className="h-1 w-1 rounded-full bg-amber-600" />
        Not specified in the input SRS
      </p>
    )
  }
  return (
    <div className="mt-2 whitespace-pre-wrap text-[13px] leading-6 text-ink-700">{content}</div>
  )
}

function SectionRow({ section }: { section: Section }) {
  const isTop = section.level === 1
  const isMid = section.level === 2

  const numberClasses = isTop
    ? 'text-base text-teal-700'
    : isMid
      ? 'text-sm text-teal-600'
      : 'text-[13px] text-ink-500'

  const titleClasses = isTop
    ? 'text-base font-semibold text-ink-900'
    : isMid
      ? 'text-sm font-semibold text-ink-800'
      : 'text-[13px] font-medium text-ink-700'

  const indent = isTop ? 'pl-0' : isMid ? 'pl-6' : 'pl-12'
  const spacing = isTop ? 'pt-5 pb-2 first:pt-0' : 'py-2'

  return (
    <section className={`${indent} ${spacing}`} id={`section-${section.number}`}>
      <div className="flex items-baseline gap-3">
        <span className={`font-mono tabular-nums ${numberClasses}`}>{section.number}</span>
        <h3 className={titleClasses}>{section.title}</h3>
      </div>
      {section.content && <SectionContent content={section.content} />}
    </section>
  )
}

export function StructuredSrsView({ srs }: Props) {
  const [copied, setCopied] = useState<'text' | 'markdown' | null>(null)
  const sections = useMemo(() => flatten(srs), [srs])

  const stats = useMemo(() => {
    const filled = sections.filter((s) => {
      if (!s.content.trim()) return false
      return !NOT_SPECIFIED_PATTERN.test(s.content.trim())
    }).length
    const unspecified = sections.filter((s) => NOT_SPECIFIED_PATTERN.test(s.content.trim())).length
    return { filled, unspecified, total: sections.filter((s) => s.level > 1).length }
  }, [sections])

  const copy = async (kind: 'text' | 'markdown') => {
    const content = kind === 'markdown' ? srsToMarkdown(srs) : srsToText(srs)
    try {
      await navigator.clipboard.writeText(content)
      setCopied(kind)
      window.setTimeout(() => setCopied(null), 1500)
    } catch {
      // clipboard unavailable — silently ignore
    }
  }

  const download = (kind: 'txt' | 'md') => {
    const content = kind === 'md' ? srsToMarkdown(srs) : srsToText(srs)
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `restructured-srs.${kind}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-ink-100 bg-surface px-5 py-3">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-400">
            <span>Output</span>
            <span className="h-1 w-1 rounded-full bg-ink-200" />
            <span>ISO/IEC/IEEE 29148</span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-3">
            <h2 className="text-sm font-semibold text-ink-800">Restructured SRS</h2>
            <span className="font-mono text-[11px] text-ink-400">
              <span className="text-teal-700">{stats.filled}</span> filled ·{' '}
              <span className="text-amber-700">{stats.unspecified}</span> unspecified ·{' '}
              <span className="text-ink-600">{stats.total}</span> sections
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => copy('text')}
            className="rounded border border-ink-200 bg-surface px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-600 shadow-crisp transition hover:border-ink-300 hover:bg-ink-50"
          >
            {copied === 'text' ? 'Copied' : 'Copy txt'}
          </button>
          <button
            onClick={() => copy('markdown')}
            className="rounded border border-ink-200 bg-surface px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-600 shadow-crisp transition hover:border-ink-300 hover:bg-ink-50"
          >
            {copied === 'markdown' ? 'Copied' : 'Copy md'}
          </button>
          <span className="mx-1 h-4 w-px bg-ink-200" aria-hidden="true" />
          <button
            onClick={() => download('txt')}
            className="rounded border border-ink-200 bg-surface px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-600 shadow-crisp transition hover:border-ink-300 hover:bg-ink-50"
          >
            .txt
          </button>
          <button
            onClick={() => download('md')}
            className="rounded border border-ink-200 bg-surface px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-600 shadow-crisp transition hover:border-ink-300 hover:bg-ink-50"
          >
            .md
          </button>
        </div>
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto bg-surface px-6 py-4">
        {sections.map((section) => (
          <SectionRow key={section.number} section={section} />
        ))}
      </div>
    </div>
  )
}
