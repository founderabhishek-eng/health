# Running Health Monitor with MedGemma (Local LLM)

MedGemma is Google's medical AI model — a Gemma variant fine-tuned on medical text and images.
See: https://deepmind.google/models/gemma/medgemma/

This app is built so you can swap in MedGemma as the analyzer with a single env var change,
no code changes required.

---

## Quick Switch

In `backend/.env`, set:

```
LLM_PROVIDER=medgemma
```

That's it. The rest of the config depends on which backend you choose below.

---

## Option 1: Ollama (Recommended — easiest local setup)

### 1. Install Ollama

```bash
# macOS
brew install ollama

# Linux
curl -fsSL https://ollama.com/install.sh | sh

# Windows: download from https://ollama.com
```

### 2. Pull MedGemma

Once MedGemma is available on the Ollama registry:

```bash
ollama pull medgemma          # 4B model (faster, needs ~8GB RAM)
ollama pull medgemma:27b      # 27B model (more accurate, needs ~32GB RAM)
```

> Check https://ollama.com/library for the exact model name when it's published.

### 3. Configure .env

```env
LLM_PROVIDER=medgemma
MEDGEMMA_BACKEND=ollama
MEDGEMMA_URL=http://localhost:11434
MEDGEMMA_MODEL=medgemma
```

### 4. Start Ollama and run the app

```bash
ollama serve   # keep this running in a separate terminal
```

Then start the backend normally:

```bash
cd backend
uvicorn app.main:app --reload
```

---

## Option 2: HuggingFace Transformers (GPU recommended)

### 1. Get HuggingFace access

- Create an account at https://huggingface.co
- Request access to `google/medgemma-4b-it` at https://huggingface.co/google/medgemma-4b-it
- Generate an access token at https://huggingface.co/settings/tokens

### 2. Install dependencies

```bash
pip install transformers torch accelerate bitsandbytes
```

### 3. Configure .env

```env
LLM_PROVIDER=medgemma
MEDGEMMA_BACKEND=huggingface
MEDGEMMA_HF_MODEL=google/medgemma-4b-it   # or google/medgemma-27b-it
HF_TOKEN=hf_your_token_here
```

### 4. Hardware requirements

| Model        | VRAM (GPU) | RAM (CPU-only) |
|-------------|-----------|----------------|
| medgemma-4b | ~8 GB     | ~16 GB (slow)  |
| medgemma-27b| ~40 GB    | not practical  |

For CPU-only inference, 4b is feasible but slow (~2-5 min per report).
Use `bitsandbytes` for 4-bit quantization to reduce memory:

```python
# The loader in medgemma_analyzer.py already uses device_map="auto"
# Add load_in_4bit=True for quantized loading if needed
```

---

## Model Comparison

| Provider   | Speed   | Cost          | Privacy   | Medical Accuracy |
|-----------|---------|---------------|-----------|-----------------|
| Claude     | Fast    | API cost      | Cloud     | High            |
| MedGemma   | Slower  | Free (local)  | 100% local| High (medical-tuned) |

MedGemma is specifically trained on medical literature and clinical data, making it
potentially more accurate for lab report interpretation than general-purpose models.

---

## Troubleshooting

**Ollama: model not found**
```
ollama list   # check available models
ollama pull medgemma
```

**HuggingFace: 403 access denied**
- Ensure you've requested model access on the HuggingFace model page
- Check your HF_TOKEN is correct

**Slow inference**
- Use the 4B model instead of 27B for faster results
- Use Ollama backend (more optimized than raw transformers)
- Consider a GPU if running locally

**JSON parse error from model**
- MedGemma may need prompt tuning — the prompt is in `backend/app/services/llm/base.py`
- Lower temperature (already set to 0.1) helps with structured output
- You can add few-shot examples to the prompt for better JSON adherence
