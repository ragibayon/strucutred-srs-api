class AppError(Exception):
    status_code = 500
    detail = "Internal server error."

    def __init__(self, detail: str | None = None):
        self.detail = detail or self.detail
        super().__init__(self.detail)


class InvalidPromptError(AppError):
    status_code = 400
    detail = "`prompt` must not be empty."


class ModelTimeoutError(AppError):
    status_code = 504
    detail = "The SRS generation request timed out."


class MalformedModelResponseError(AppError):
    status_code = 502
    detail = "The model returned an invalid structured response."


class SrsGenerationError(AppError):
    status_code = 500
    detail = "Failed to generate SRS."
