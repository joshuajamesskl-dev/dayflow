import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { existsSync } from "fs";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "data.json");
const FRONTEND_DIST = process.env.FRONTEND_DIST || path.join(__dirname, "..", "dayflow-frontend", "dist");

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL;
const OLLAMA_MODEL_DEFAULT = OLLAMA_MODEL || process.env.OLLAMA_MODEL_DEFAULT;
const OLLAMA_MODEL_SMALL = process.env.OLLAMA_MODEL_SMALL || "tinyllama:1.1b";
const OLLAMA_MODEL_MEDIUM = process.env.OLLAMA_MODEL_MEDIUM || "smollm:1.7b";
const OLLAMA_MODEL_LARGE = process.env.OLLAMA_MODEL_LARGE || "phi3:3.8b";
const OLLAMA_MODEL_BRIEFING = process.env.OLLAMA_MODEL_BRIEFING || "llama3.2:1b";

if (!OLLAMA_MODEL_DEFAULT) {
  console.error("Error: no default Ollama model is configured. Set OLLAMA_MODEL or OLLAMA_MODEL_DEFAULT in dayflow-backend/.env.");
  process.exit(1);
}

function chooseOllamaModel(taskType) {
  const type = String(taskType || "").toLowerCase();

  if (type === "briefing" || type === "daily_briefing") {
    return OLLAMA_MODEL_BRIEFING;
  }

  if (type === "data_update" || type === "update" || type === "edit") {
    return OLLAMA_MODEL_SMALL;
  }

  if (type === "analysis" || type === "planning" || type === "insight") {
    return OLLAMA_MODEL_MEDIUM;
  }

  if (type === "reasoning" || type === "complex" || type === "planning_long") {
    return OLLAMA_MODEL_LARGE;
  }

  return OLLAMA_MODEL_DEFAULT;
}

async function readStorage() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function writeStorage(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

const app = express();
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean)
  : true;

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/api/data", async (req, res) => {
  try {
    const data = await readStorage();
    res.json(data || { tasks: [], expenses: [], timeline: [], reminders: [], weeklyBudget: 200, currency: "$" });
  } catch (error) {
    res.status(500).json({ error: "Failed to read stored data.", details: error.message });
  }
});

app.post("/api/data", async (req, res) => {
  const { tasks, expenses, timeline, reminders, weeklyBudget, currency, aiBrain } = req.body;

  if (!Array.isArray(tasks) || !Array.isArray(expenses) || !Array.isArray(timeline)) {
    return res.status(400).json({ error: "Invalid data payload. Expected tasks, expenses, and timeline arrays." });
  }

  if (reminders !== undefined && !Array.isArray(reminders)) {
    return res.status(400).json({ error: "Invalid data payload. Expected reminders to be an array when provided." });
  }

  try {
    const previous = (await readStorage()) || {};
    const next = {
      ...previous,
      tasks,
      expenses,
      timeline,
      reminders: Array.isArray(reminders) ? reminders : (Array.isArray(previous.reminders) ? previous.reminders : [])
    };

    if (typeof weeklyBudget === "number" && Number.isFinite(weeklyBudget)) {
      next.weeklyBudget = weeklyBudget;
    }

    if (typeof currency === "string" && currency.trim()) {
      next.currency = currency;
    }

    if (typeof aiBrain === "string" && aiBrain.trim()) {
      next.aiBrain = aiBrain;
    }

    await writeStorage(next);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to save data.", details: error.message });
  }
});

app.post("/api/assistant", async (req, res) => {
  try {
    const { system, messages, taskType } = req.body;

    if (!system || !messages) {
      return res.status(400).json({ error: "Missing system or messages" });
    }

    const model = chooseOllamaModel(taskType);
    const apiUrl = `${OLLAMA_URL.replace(/\/$/, "")}/api/generate`;
    const prompt = [system, ...messages.map(m => `${m.role}: ${m.content}`)].join('\n\n');
    const apiBody = {
      model,
      prompt,
      stream: false
    };

    const headers = {
      "Content-Type": "application/json"
    };

    const response = await fetch(apiUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(apiBody)
    });

    const data = await response.json();

    if (!response.ok) {
      const errorDetails = data?.error ?? data;
      const lowMemoryMatch = typeof errorDetails === "string"
        ? errorDetails.match(/model requires more system memory \(([^)]+)\) than is available \(([^)]+)\)/i)
        : null;

      const errorMessage = lowMemoryMatch
        ? `Ollama model requires more system memory (${lowMemoryMatch[1]}) than is available (${lowMemoryMatch[2]}). Use a smaller local model or run 'ollama list' to see installed models.`
        : typeof errorDetails === "string" && errorDetails.includes("model")
          ? `Ollama model not found: set OLLAMA_MODEL to an installed local model or install the model. Run 'ollama list' to see available models.`
          : `AI service error: ${errorDetails}`;

      return res.status(502).json({
        error: errorMessage,
        details: errorDetails
      });
    }

    // Convert Ollama response to OpenAI-like format
    const openaiResponse = {
      choices: [{
        message: {
          content: data.response || ""
        }
      }]
    };

    res.json(openaiResponse);

  } catch (err) {
    const lowMemoryMatch = typeof err?.message === "string"
      ? err.message.match(/model requires more system memory \(([^)]+)\) than is available \(([^)]+)\)/i)
      : null;

    res.status(502).json({
      error: lowMemoryMatch
        ? `Ollama model requires more system memory (${lowMemoryMatch[1]}) than is available (${lowMemoryMatch[2]}). Use a smaller local model or run 'ollama list' to see installed models.`
        : `Unable to reach AI service at ${OLLAMA_URL}.`,
      details: err.message
    });
  }
});

if (existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));

  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(FRONTEND_DIST, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("Dayflow backend is running.");
  });
}

const PORT = process.env.PORT || 3001;
const mode = "Ollama local";
app.listen(PORT, () => console.log(`Dayflow backend running on port ${PORT} using ${mode} mode.`));