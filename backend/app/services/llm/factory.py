"""
Factory: returns the configured LLM analyzer.
Set LLM_PROVIDER=claude (default) or medgemma in your .env file.
"""
import os
from .base import LLMAnalyzer


def get_analyzer() -> LLMAnalyzer:
    provider = os.getenv("LLM_PROVIDER", "claude").lower()

    if provider == "medgemma":
        from .medgemma_analyzer import MedGemmaAnalyzer
        return MedGemmaAnalyzer()

    # Default: Claude
    from .claude_analyzer import ClaudeAnalyzer
    return ClaudeAnalyzer()
