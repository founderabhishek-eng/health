"""
Claude (Anthropic API) implementation of LLMAnalyzer.
Requires: pip install anthropic
Set ANTHROPIC_API_KEY in your .env file.
"""
import json
import os
from .base import LLMAnalyzer


class ClaudeAnalyzer(LLMAnalyzer):

    def __init__(self):
        try:
            import anthropic
            self.client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        except ImportError:
            raise RuntimeError("anthropic package not installed. Run: pip install anthropic")

    def provider_name(self) -> str:
        return "claude"

    def analyze(self, text: str) -> dict:
        import anthropic

        message = self.client.messages.create(
            model="claude-opus-4-8",
            max_tokens=4096,
            messages=[
                {
                    "role": "user",
                    "content": self.build_prompt(text)
                }
            ]
        )

        raw = message.content[0].text.strip()

        # Strip markdown code fences if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
            raw = raw.strip()

        return json.loads(raw)
