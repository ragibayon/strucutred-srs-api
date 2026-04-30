from pydantic import BaseModel, Field


class IntroductionProductOverview(BaseModel):
    product_perspective: str = Field(description="Section 1.3.1 Product perspective.")
    product_functions: str = Field(description="Section 1.3.2 Product functions.")
    user_characteristics: str = Field(description="Section 1.3.3 User characteristics.")
    limitations: str = Field(description="Section 1.3.4 Limitations.")


class IntroductionSection(BaseModel):
    purpose: str = Field(description="Section 1.1 Purpose.")
    scope: str = Field(description="Section 1.2 Scope.")
    product_overview: IntroductionProductOverview = Field(
        description="Section 1.3 Product overview."
    )
    definitions: str = Field(description="Section 1.4 Definitions.")


class SpecificRequirementsSection(BaseModel):
    external_interfaces: str = Field(description="Section 3.1 External interfaces.")
    functions: str = Field(description="Section 3.2 Functions.")
    usability_requirements: str = Field(
        description="Section 3.3 Usability Requirements."
    )
    performance_requirements: str = Field(
        description="Section 3.4 Performance requirements."
    )
    logical_database_requirements: str = Field(
        description="Section 3.5 Logical database requirements."
    )
    design_constraints: str = Field(description="Section 3.6 Design constraints.")
    software_system_attributes: str = Field(
        description="Section 3.7 Software system attributes."
    )
    supporting_information: str = Field(
        description="Section 3.8 Supporting information."
    )


class AppendicesSection(BaseModel):
    assumptions_and_dependencies: str = Field(
        description="Section 5.1 Assumptions and dependencies."
    )
    acronyms_and_abbreviations: str = Field(
        description="Section 5.2 Acronyms and abbreviations."
    )


class StructuredSRS(BaseModel):
    introduction: IntroductionSection = Field(description="Section 1. Introduction.")
    references: str = Field(description="Section 2. References.")
    specific_requirements: SpecificRequirementsSection = Field(
        description="Section 3. Specific requirements."
    )
    verification: str = Field(description="Section 4. Verification.")
    appendices: AppendicesSection = Field(description="Section 5. Appendices.")


class StructuredSRSResponse(BaseModel):
    structured_srs: StructuredSRS = Field(
        description="The restructured SRS mapped into the fixed outline."
    )
    rationale: list[str] = Field(
        description=(
            "A list of concise change notes. Each item must state what was changed, "
            "moved, rewritten, or left unspecified, and where it appears in the "
            "target SRS sections."
        )
    )
