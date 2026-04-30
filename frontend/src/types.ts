// Mirrors app/services/llm/output.py and app/schemas.py exactly.
// If the Pydantic models change, update this file in lockstep.

export interface IntroductionProductOverview {
  product_perspective: string // 1.3.1
  product_functions: string // 1.3.2
  user_characteristics: string // 1.3.3
  limitations: string // 1.3.4
}

export interface IntroductionSection {
  purpose: string // 1.1
  scope: string // 1.2
  product_overview: IntroductionProductOverview // 1.3
  definitions: string // 1.4
}

export interface SpecificRequirementsSection {
  external_interfaces: string // 3.1
  functions: string // 3.2
  usability_requirements: string // 3.3
  performance_requirements: string // 3.4
  logical_database_requirements: string // 3.5
  design_constraints: string // 3.6
  software_system_attributes: string // 3.7
  supporting_information: string // 3.8
}

export interface AppendicesSection {
  assumptions_and_dependencies: string // 5.1
  acronyms_and_abbreviations: string // 5.2
}

export interface StructuredSRS {
  introduction: IntroductionSection // 1
  references: string // 2
  specific_requirements: SpecificRequirementsSection // 3
  verification: string // 4
  appendices: AppendicesSection // 5
}

export interface LlmMetrics {
  model_name: string | null
  model_provider: string | null
  done_reason: string | null
  input_tokens: number | null
  output_tokens: number | null
  total_tokens: number | null
  total_duration_ns: number | null
  load_duration_ns: number | null
  prompt_eval_duration_ns: number | null
  eval_duration_ns: number | null
}

export interface ChatResponse {
  structured_srs: StructuredSRS
  rationale: string[]
  llm_metrics: LlmMetrics | null
}

// Shape of FastAPI / AppError JSON responses (status 4xx / 5xx)
export interface ApiErrorBody {
  detail: string
}
