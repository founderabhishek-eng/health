"""
Abstract base class for LLM blood report analyzers.
Implement this interface to add new providers (Claude, MedGemma, etc.)
"""
from abc import ABC, abstractmethod
from typing import Optional


ANALYSIS_PROMPT = """You are a medical lab report analyst. Extract all biomarkers and test results from the following blood test report text.

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation):
{
  "summary": "2-3 sentence plain-language summary of the overall health picture",
  "overall_status": "normal" | "attention_needed" | "critical",
  "biomarkers": [
    {
      "name": "Full biomarker name",
      "short_name": "Abbreviation (e.g. HGB, WBC)",
      "value": 12.5,
      "unit": "g/dL",
      "reference_min": 12.0,
      "reference_max": 17.5,
      "status": "normal" | "high" | "low" | "critical_high" | "critical_low",
      "category": "CBC" | "Lipid Panel" | "Liver Function" | "Kidney Function" | "Thyroid" | "Metabolic" | "Iron Studies" | "Vitamins" | "Other",
      "interpretation": "One sentence clinical interpretation"
    }
  ],
  "recommendations": ["actionable recommendation 1", "..."],
  "flags": ["any critical findings that need immediate attention"]
}

If a field is not found in the report, use null. Return only the JSON, nothing else.

REPORT TEXT:
"""


class LLMAnalyzer(ABC):
    """Base interface for all LLM report analyzers."""

    @abstractmethod
    def analyze(self, text: str) -> dict:
        """
        Analyze extracted blood test text.
        Returns parsed dict matching the schema above.
        """
        pass

    @abstractmethod
    def provider_name(self) -> str:
        """Return a string identifier for this provider."""
        pass

    def build_prompt(self, text: str) -> str:
        return ANALYSIS_PROMPT + text
