# Dayflow Backend

This backend serves the assistant API for the Dayflow frontend.

## Local Ollama Development

The backend can forward assistant requests to a local Ollama instance, so you can develop without a cloud API key.

### Setup

1. Install Ollama locally.
   - Windows: download and install from https://ollama.com/docs/installation.
   - macOS/Linux: follow the official install instructions on the Ollama website.
2. Make sure the Ollama CLI is available in your terminal and/or the Ollama server is running at `http://localhost:11434`.
   - If `ollama` is not recognized, add it to your PATH or reopen your terminal after installation.
3. Make sure Ollama is accessible at `http://localhost:11434`.
4. Configure `dayflow-backend/.env`:

```env
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL_DEFAULT=llama3.2:1b
OLLAMA_MODEL_SMALL=tinyllama:1.1b
OLLAMA_MODEL_MEDIUM=smollm:1.7b
OLLAMA_MODEL_LARGE=phi3:3.8b
OLLAMA_MODEL_BRIEFING=llama3.2:1b
PORT=3001
```

The backend can choose a smaller model for simple data edits and a larger model for reasoning or planning. If you see `model not found`, use `ollama list` and set the matching installed model name.

If your machine has low RAM (under 6 GB free), choose a lighter local model such as:

```bash
ollama pull llama3.2:1b
ollama pull smollm:1.7b
```

The current configuration uses `tinyllama:1.1b` as the default model for fastest response times (637MB).

### Run

```bash
cd dayflow-backend
npm install
npm start
```

The backend uses Ollama's `/api/generate` endpoint for compatibility with local models.

## Performance Notes

For fastest responses, the system uses smaller models:
- `tinyllama:1.1b` (637MB) - Fastest for simple tasks
- `llama3.2:1b` (1.3GB) - Good balance for briefings
- `smollm:1.7b` (990MB) - Medium performance for analysis
- `phi3:3.8b` (2.2GB) - Slower but best instruction following
