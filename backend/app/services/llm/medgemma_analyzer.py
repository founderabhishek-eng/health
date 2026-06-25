"""
MedGemma local LLM implementation of LLMAnalyzer.

MedGemma is Google's medical AI model (Gemma fine-tuned on medical data).
See: https://deepmind.google/models/gemma/medgemma/

Two supported backends:
  1. Ollama (recommended for local use):
     - Install Ollama: https://ollama.com
     - Pull model: ollama pull medgemma (once available on Ollama registry)
     - Set MEDGEMMA_BACKEND=ollama, MEDGEMMA_URL=http://localhost:11434

  2. HuggingFace Transformers (GPU required for good performance):
     - pip install transformers torch accelerate
     - Set MEDGEMMA_BACKEND=huggingface
     - Set MEDGEMMA_HF_MODEL=google/medgemma-4b-it (or 27b-it)
     - Requires HF_TOKEN for gated model access

Set LLM_PROVIDER=medgemma in your .env to activate.
"""
import json
import os
from .base import LLMAnalyzer, ANALYSIS_PROMPT


MEDGEMMA_BACKEND = os.getenv("MEDGEMMA_BACKEND", "ollama")
MEDGEMMA_URL = os.getenv("MEDGEMMA_URL", "http://localhost:11434")
MEDGEMMA_MODEL = os.getenv("MEDGEMMA_MODEL", "medgemma")
MEDGEMMA_HF_MODEL = os.getenv("MEDGEMMA_HF_MODEL", "google/medgemma-4b-it")


class MedGemmaAnalyzer(LLMAnalyzer):

    def provider_name(self) -> str:
        return f"medgemma-{MEDGEMMA_BACKEND}"

    def analyze(self, text: str) -> dict:
        if MEDGEMMA_BACKEND == "ollama":
            return self._analyze_ollama(text)
        elif MEDGEMMA_BACKEND == "huggingface":
            return self._analyze_huggingface(text)
        else:
            raise ValueError(f"Unknown MEDGEMMA_BACKEND: {MEDGEMMA_BACKEND}")

    def _analyze_ollama(self, text: str) -> dict:
        """Call local Ollama server running MedGemma."""
        import requests

        prompt = self.build_prompt(text)

        response = requests.post(
            f"{MEDGEMMA_URL}/api/generate",
            json={
                "model": MEDGEMMA_MODEL,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.1,   # Low temp for structured extraction
                    "num_predict": 4096,
                }
            },
            timeout=120
        )
        response.raise_for_status()

        raw = response.json()["response"].strip()
        return self._parse_json(raw)

    def _analyze_huggingface(self, text: str) -> dict:
        """Run MedGemma locally via HuggingFace transformers."""
        try:
            from transformers import AutoTokenizer, AutoModelForCausalLM
            import torch
        except ImportError:
            raise RuntimeError(
                "HuggingFace backend requires: pip install transformers torch accelerate"
            )

        hf_token = os.getenv("HF_TOKEN")
        if not hf_token:
            raise RuntimeError("HF_TOKEN env var required for gated MedGemma model access")

        tokenizer = AutoTokenizer.from_pretrained(MEDGEMMA_HF_MODEL, token=hf_token)
        model = AutoModelForCausalLM.from_pretrained(
            MEDGEMMA_HF_MODEL,
            token=hf_token,
            torch_dtype=torch.bfloat16,
            device_map="auto"
        )

        messages = [
            {"role": "user", "content": self.build_prompt(text)}
        ]
        inputs = tokenizer.apply_chat_template(
            messages, return_tensors="pt", return_dict=True
        ).to(model.device)

        with torch.inference_mode():
            outputs = model.generate(**inputs, max_new_tokens=4096, temperature=0.1)

        raw = tokenizer.decode(outputs[0][inputs["input_ids"].shape[-1]:], skip_special_tokens=True)
        return self._parse_json(raw.strip())

    def _parse_json(self, raw: str) -> dict:
        # Strip markdown fences
        if raw.startswith("```"):
            parts = raw.split("```")
            raw = parts[1] if len(parts) > 1 else raw
            if raw.startswith("json"):
                raw = raw[4:]
            raw = raw.strip()

        return json.loads(raw)
