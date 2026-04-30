import argparse
import json
from pathlib import Path


DEFAULT_OUTPUT_NAME = "chat_payloads.josnl"


def load_existing_sources(output_path: Path) -> set[str]:
    if not output_path.exists():
        return set()

    existing_sources: set[str] = set()
    for line in output_path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        try:
            record = json.loads(line)
        except json.JSONDecodeError:
            continue
        source = record.get("source_file")
        if isinstance(source, str):
            existing_sources.add(source)

    return existing_sources


def main() -> None:
    parser = argparse.ArgumentParser(
        description=(
            "Convert markdown files under data/ into appended JSON lines payloads for /chat."
        )
    )
    parser.add_argument(
        "--data-dir",
        default=Path(__file__).parent,
        type=Path,
        help="Directory containing .md files to convert.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        help="Output .josnl file path. Defaults to <data-dir>/chat_payloads.josnl.",
    )
    args = parser.parse_args()

    data_dir = args.data_dir.resolve()
    output_path = args.output.resolve() if args.output else data_dir / DEFAULT_OUTPUT_NAME
    existing_sources = load_existing_sources(output_path)

    appended_count = 0
    with output_path.open("a", encoding="utf-8") as output_file:
        for input_path in sorted(data_dir.glob("*.md")):
            source_name = input_path.name
            if source_name in existing_sources:
                continue

            content = input_path.read_text(encoding="utf-8")
            payload = {
                "source_file": source_name,
                "prompt": content,
            }
            output_file.write(json.dumps(payload, ensure_ascii=False) + "\n")
            appended_count += 1

    print(
        json.dumps(
            {
                "output_file": str(output_path),
                "appended_count": appended_count,
                "skipped_count": len(existing_sources),
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
