from pathlib import Path


_SYSTEM_PROMPT_PATH = Path(__file__).with_name("system_prompt.txt")


def get_system_prompt() -> str:
    return _SYSTEM_PROMPT_PATH.read_text(encoding="utf-8").strip()


def build_restructure_srs_message(srs_text: str) -> str:
    return (
        "Restructure the following input SRS into the required fixed SRS outline.\n\n"
        "Rules:\n"
        "- Preserve the original meaning.\n"
        "- Do not add new requirements or technical details.\n"
        "- For any section not covered by the input, write: Not specified in the input SRS.\n"
        "- In rationale, explain what content was moved, rewritten, or left unspecified, and cite the target sections.\n\n"
        "Return:\n"
        "1. structured_srs: the rewritten SRS\n"
        "2. rationale: what you changed and where\n\n"
        "Input SRS:\n"
        f"{srs_text.strip()}"
    )
