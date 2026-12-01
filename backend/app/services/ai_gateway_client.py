import httpx

from app.config import settings


class AIGatewayClient:
    @property
    def is_configured(self) -> bool:
        return bool(settings.ai_gateway_base_url.strip() and settings.ai_gateway_api_key.strip())

    def get_chat_completion(self, messages: list[dict[str, str]]) -> str:
        if not self.is_configured:
            raise RuntimeError("AI gateway is not configured")

        url = f"{settings.ai_gateway_base_url.rstrip('/')}/chat/completions"
        headers = {"Authorization": f"Bearer {settings.ai_gateway_api_key}"}
        payload = {
            "model": settings.ai_model,
            "messages": messages,
            "temperature": 0.3,
            "max_tokens": 500,
        }

        with httpx.Client(timeout=settings.ai_timeout_seconds) as client:
            response = client.post(url, headers=headers, json=payload)
            response.raise_for_status()
            data = response.json()

        try:
            content = data["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as error:
            raise ValueError("AI gateway returned an invalid response") from error
        if not isinstance(content, str) or not content.strip():
            raise ValueError("AI gateway returned an empty message")
        return content.strip()
