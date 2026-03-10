// ============================================================
//  TP Azure App Service – Multi-conteneur
//  API REST Node.js  +  Cache Redis
//  Auteur : Formateur Azure Cloud 2026
// ============================================================

const express = require("express");
const cors    = require("cors");
const { createClient } = require("redis");
const { v4: uuidv4 } = require("uuid");

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Redis ────────────────────────────────────────────────
const REDIS_HOST = process.env.REDIS_HOST || "redis";
const REDIS_PORT = process.env.REDIS_PORT || 6379;
const REDIS_KEY  = "tasks";

let redisClient;
let redisReady = false;

async function connectRedis() {
  redisClient = createClient({
    socket: {
      host: REDIS_HOST,
      port: Number(REDIS_PORT),
      reconnectStrategy: (retries) => Math.min(retries * 200, 3000),
    },
  });

  redisClient.on("connect", () => {
    console.log(`✅ Redis connecté sur ${REDIS_HOST}:${REDIS_PORT}`);
    redisReady = true;
  });

  redisClient.on("error", (err) => {
    console.error("❌ Erreur Redis :", err.message);
    redisReady = false;
  });

  await redisClient.connect();
}

// ─── Middlewares ──────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Helpers Redis ────────────────────────────────────────
async function getTasks() {
  if (!redisReady) return [];
  const raw = await redisClient.get(REDIS_KEY);
  return raw ? JSON.parse(raw) : [];
}

async function saveTasks(tasks) {
  if (!redisReady) throw new Error("Redis non disponible");
  await redisClient.set(REDIS_KEY, JSON.stringify(tasks));
}

// ─── Routes ───────────────────────────────────────────────

// Santé de l'API (utilisé par le HEALTHCHECK Docker)
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    redis: redisReady ? "connected" : "disconnected",
    uptime: Math.floor(process.uptime()),
    env: process.env.NODE_ENV || "development",
  });
});

// Lister toutes les tâches
app.get("/api/tasks", async (req, res) => {
  try {
    const tasks = await getTasks();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Créer une tâche
app.post("/api/tasks", async (req, res) => {
  const { title, description } = req.body;
  if (!title || title.trim() === "") {
    return res.status(400).json({ error: "Le champ 'title' est requis." });
  }

  try {
    const tasks = await getTasks();
    const newTask = {
      id:          uuidv4(),
      title:       title.trim(),
      description: description?.trim() || "",
      done:        false,
      createdAt:   new Date().toISOString(),
    };
    tasks.push(newTask);
    await saveTasks(tasks);
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Basculer le statut d'une tâche (done / not done)
app.patch("/api/tasks/:id/toggle", async (req, res) => {
  try {
    const tasks = await getTasks();
    const task  = tasks.find((t) => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: "Tâche introuvable." });

    task.done      = !task.done;
    task.updatedAt = new Date().toISOString();
    await saveTasks(tasks);
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Supprimer une tâche
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    let tasks    = await getTasks();
    const before = tasks.length;
    tasks        = tasks.filter((t) => t.id !== req.params.id);
    if (tasks.length === before)
      return res.status(404).json({ error: "Tâche introuvable." });

    await saveTasks(tasks);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Route fallback
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} introuvable.` });
});

// ─── Démarrage ────────────────────────────────────────────
async function main() {
  try {
    await connectRedis();
  } catch (err) {
    console.warn("⚠️  Redis indisponible au démarrage – l'API démarre quand même.");
  }

  app.listen(PORT, () => {
    console.log(`🚀 API démarrée sur http://0.0.0.0:${PORT}`);
    console.log(`   Env  : ${process.env.NODE_ENV || "development"}`);
    console.log(`   Redis: ${REDIS_HOST}:${REDIS_PORT}`);
  });
}

main();
