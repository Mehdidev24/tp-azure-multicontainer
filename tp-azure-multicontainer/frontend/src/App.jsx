// ============================================================
//  TP Azure App Service – Multi-conteneur
//  Frontend React – Gestionnaire de tâches
//  Auteur : Formateur Azure Cloud 2026
// ============================================================

import React, { useState, useEffect, useCallback } from "react";

// URL de l'API – en local : proxy CRA, en prod : variable d'environnement
const API_URL = process.env.REACT_APP_API_URL || "";

// ─── Styles inline (pas de dépendance CSS externe) ────────
const S = {
  app: {
    fontFamily: "'Inter', sans-serif",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0a1929 0%, #0d2137 60%, #003366 100%)",
    color: "#e8f0fe",
    padding: "0",
    margin: "0",
  },
  header: {
    background: "rgba(0,120,212,0.15)",
    backdropFilter: "blur(10px)",
    borderBottom: "1px solid rgba(0,120,212,0.3)",
    padding: "20px 40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  logoIcon: {
    width: "42px",
    height: "42px",
    background: "#0078D4",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },
  logoTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#fff",
    margin: 0,
  },
  logoSub: {
    fontSize: "11px",
    color: "#00BCF2",
    margin: 0,
    letterSpacing: "1px",
    textTransform: "uppercase",
  },
  statusBadge: (ok) => ({
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: ok ? "rgba(16,124,16,0.2)" : "rgba(194,83,0,0.2)",
    border: `1px solid ${ok ? "#107C10" : "#C25300"}`,
    borderRadius: "20px",
    padding: "6px 14px",
    fontSize: "12px",
    color: ok ? "#54B054" : "#F7630C",
  }),
  dot: (ok) => ({
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: ok ? "#107C10" : "#C25300",
    animation: ok ? "pulse 2s infinite" : "none",
  }),
  main: {
    maxWidth: "820px",
    margin: "0 auto",
    padding: "40px 20px",
  },
  card: {
    background: "rgba(255,255,255,0.05)",
    backdropFilter: "blur(8px)",
    borderRadius: "16px",
    border: "1px solid rgba(0,120,212,0.2)",
    padding: "28px",
    marginBottom: "24px",
  },
  sectionTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#00BCF2",
    textTransform: "uppercase",
    letterSpacing: "1px",
    marginBottom: "16px",
  },
  form: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  input: {
    flex: "1",
    minWidth: "200px",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(0,120,212,0.4)",
    borderRadius: "10px",
    color: "#fff",
    padding: "12px 16px",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s",
  },
  inputDesc: {
    flex: "2",
    minWidth: "200px",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(0,120,212,0.4)",
    borderRadius: "10px",
    color: "#fff",
    padding: "12px 16px",
    fontSize: "14px",
    outline: "none",
  },
  btnPrimary: {
    background: "#0078D4",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "12px 24px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "background 0.2s",
  },
  taskList: { listStyle: "none", padding: 0, margin: 0 },
  taskItem: (done) => ({
    display: "flex",
    alignItems: "center",
    gap: "14px",
    background: done
      ? "rgba(16,124,16,0.08)"
      : "rgba(255,255,255,0.04)",
    border: `1px solid ${done ? "rgba(16,124,16,0.3)" : "rgba(255,255,255,0.08)"}`,
    borderRadius: "12px",
    padding: "14px 18px",
    marginBottom: "10px",
    transition: "all 0.2s",
  }),
  checkbox: {
    width: "20px",
    height: "20px",
    cursor: "pointer",
    accentColor: "#0078D4",
  },
  taskText: (done) => ({
    flex: "1",
    textDecoration: done ? "line-through" : "none",
    color: done ? "#5a7a5a" : "#e8f0fe",
    fontSize: "15px",
    fontWeight: "500",
  }),
  taskDesc: {
    fontSize: "12px",
    color: "#8899aa",
    marginTop: "2px",
  },
  taskDate: {
    fontSize: "11px",
    color: "#445566",
  },
  btnDelete: {
    background: "rgba(194,83,0,0.2)",
    color: "#F7630C",
    border: "1px solid rgba(194,83,0,0.3)",
    borderRadius: "8px",
    padding: "6px 12px",
    fontSize: "12px",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  stats: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },
  statBox: (color) => ({
    flex: "1",
    minWidth: "120px",
    background: `rgba(${color},0.1)`,
    border: `1px solid rgba(${color},0.3)`,
    borderRadius: "12px",
    padding: "16px",
    textAlign: "center",
  }),
  statNum: {
    fontSize: "32px",
    fontWeight: "700",
    color: "#fff",
  },
  statLabel: {
    fontSize: "12px",
    color: "#8899aa",
    marginTop: "4px",
  },
  errorBanner: {
    background: "rgba(194,83,0,0.15)",
    border: "1px solid rgba(194,83,0,0.4)",
    borderRadius: "10px",
    padding: "12px 18px",
    marginBottom: "16px",
    color: "#F7630C",
    fontSize: "13px",
  },
  empty: {
    textAlign: "center",
    color: "#445566",
    padding: "40px",
    fontSize: "15px",
  },
};

// ─── Composant principal ──────────────────────────────────
export default function App() {
  const [tasks, setTasks]       = useState([]);
  const [title, setTitle]       = useState("");
  const [desc, setDesc]         = useState("");
  const [health, setHealth]     = useState(null);
  const [error, setError]       = useState(null);
  const [loading, setLoading]   = useState(false);

  // Vérifier la santé de l'API
  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/health`);
      const data = await res.json();
      setHealth(data);
    } catch {
      setHealth(null);
    }
  }, []);

  // Charger les tâches
  const fetchTasks = useCallback(async () => {
    try {
      const res  = await fetch(`${API_URL}/api/tasks`);
      const data = await res.json();
      setTasks(Array.isArray(data) ? data : []);
      setError(null);
    } catch (e) {
      setError("Impossible de contacter l'API. Vérifiez que le service est démarré.");
    }
  }, []);

  useEffect(() => {
    checkHealth();
    fetchTasks();
    const interval = setInterval(() => {
      checkHealth();
      fetchTasks();
    }, 5000);
    return () => clearInterval(interval);
  }, [checkHealth, fetchTasks]);

  // Créer une tâche
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/tasks`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ title, description: desc }),
      });
      if (!res.ok) throw new Error("Erreur lors de la création.");
      setTitle("");
      setDesc("");
      await fetchTasks();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Basculer le statut
  const handleToggle = async (id) => {
    try {
      await fetch(`${API_URL}/api/tasks/${id}/toggle`, { method: "PATCH" });
      await fetchTasks();
    } catch (e) {
      setError(e.message);
    }
  };

  // Supprimer
  const handleDelete = async (id) => {
    try {
      await fetch(`${API_URL}/api/tasks/${id}`, { method: "DELETE" });
      await fetchTasks();
    } catch (e) {
      setError(e.message);
    }
  };

  const done    = tasks.filter((t) => t.done).length;
  const pending = tasks.length - done;
  const apiOk   = health?.status === "ok";
  const redisOk = health?.redis === "connected";

  return (
    <div style={S.app}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
        input::placeholder { color: #445566; }
        button:hover { filter: brightness(1.1); }
      `}</style>

      {/* ── Header ── */}
      <header style={S.header}>
        <div style={S.logo}>
          <div style={S.logoIcon}>✅</div>
          <div>
            <p style={S.logoTitle}>TaskManager</p>
            <p style={S.logoSub}>TP Azure App Service – Multi-conteneur</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <span style={S.statusBadge(apiOk)}>
            <span style={S.dot(apiOk)} />
            API {apiOk ? "connectée" : "hors ligne"}
          </span>
          <span style={S.statusBadge(redisOk)}>
            <span style={S.dot(redisOk)} />
            Redis {redisOk ? "connecté" : "hors ligne"}
          </span>
        </div>
      </header>

      {/* ── Main ── */}
      <main style={S.main}>

        {/* Statistiques */}
        <div style={S.card}>
          <p style={S.sectionTitle}>📊 Tableau de bord</p>
          <div style={S.stats}>
            <div style={S.statBox("0,120,212")}>
              <div style={S.statNum}>{tasks.length}</div>
              <div style={S.statLabel}>Total</div>
            </div>
            <div style={S.statBox("194,83,0")}>
              <div style={S.statNum}>{pending}</div>
              <div style={S.statLabel}>En cours</div>
            </div>
            <div style={S.statBox("16,124,16")}>
              <div style={S.statNum}>{done}</div>
              <div style={S.statLabel}>Terminées</div>
            </div>
            <div style={S.statBox("0,188,242")}>
              <div style={S.statNum}>
                {tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0}%
              </div>
              <div style={S.statLabel}>Progression</div>
            </div>
          </div>
        </div>

        {/* Formulaire */}
        <div style={S.card}>
          <p style={S.sectionTitle}>➕ Nouvelle tâche</p>
          {error && <div style={S.errorBanner}>⚠️ {error}</div>}
          <form onSubmit={handleAdd} style={S.form}>
            <input
              style={S.input}
              placeholder="Titre de la tâche *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <input
              style={S.inputDesc}
              placeholder="Description (optionnelle)"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
            <button
              type="submit"
              style={S.btnPrimary}
              disabled={loading || !title.trim()}
            >
              {loading ? "Ajout…" : "Ajouter"}
            </button>
          </form>
        </div>

        {/* Liste */}
        <div style={S.card}>
          <p style={S.sectionTitle}>📋 Liste des tâches</p>
          {tasks.length === 0 ? (
            <div style={S.empty}>
              Aucune tâche pour l'instant — ajoutez-en une ci-dessus !
            </div>
          ) : (
            <ul style={S.taskList}>
              {tasks.map((task) => (
                <li key={task.id} style={S.taskItem(task.done)}>
                  <input
                    type="checkbox"
                    style={S.checkbox}
                    checked={task.done}
                    onChange={() => handleToggle(task.id)}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={S.taskText(task.done)}>{task.title}</div>
                    {task.description && (
                      <div style={S.taskDesc}>{task.description}</div>
                    )}
                    <div style={S.taskDate}>
                      Créée le{" "}
                      {new Date(task.createdAt).toLocaleString("fr-FR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </div>
                  </div>
                  <button
                    style={S.btnDelete}
                    onClick={() => handleDelete(task.id)}
                  >
                    🗑 Supprimer
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Info technique */}
        {health && (
          <div style={{ ...S.card, fontSize: "12px", color: "#445566" }}>
            <p style={S.sectionTitle}>🔧 Informations techniques</p>
            <code style={{ color: "#8899aa" }}>
              API uptime : {health.uptime}s &nbsp;|&nbsp;
              Environnement : {health.env} &nbsp;|&nbsp;
              Redis : {health.redis}
            </code>
          </div>
        )}
      </main>
    </div>
  );
}
