from langchain_ollama import ChatOllama


MODEL_NAME = "gpt-oss:latest"


def get_llm() -> ChatOllama:
    return ChatOllama(
        model=MODEL_NAME,
        temperature=0.0,
    )
