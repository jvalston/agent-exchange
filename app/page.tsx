"use client";

import { useEffect, useRef, useState } from "react";
import type { RegistryEntry } from "../lib/bundle";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface UploadState {
  status:  "idle" | "parsing" | "ready" | "uploading" | "done" | "error";
  preview: RegistryEntry | null;
  raw:     unknown;
  error:   string | null;
  tags:    string;
  desc:    string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m    = Math.floor(diff / 60000);
  const h    = Math.floor(m / 60);
  const d    = Math.floor(h / 24);
  if (d > 0)  return `${d}d ago`;
  if (h > 0)  return `${h}h ago`;
  if (m > 0)  return `${m}m ago`;
  return "just now";
}

function downloadBundle(id: string, agentId: string) {
  const a    = document.createElement("a");
  a.href     = `/api/agents/${id}/download`;
  a.download = `${agentId}.agent.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ---------------------------------------------------------------------------
// Agent card
// ---------------------------------------------------------------------------
function AgentCard({
  entry,
  onDelete,
}: {
  entry:    RegistryEntry;
  onDelete: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [persona, setPersona]   = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadPersona() {
    if (persona !== null) { setExpanded((v) => !v); return; }
    const res  = await fetch(`/api/agents/${entry.id}`);
    const data = await res.json();
    setPersona(data.bundle?.persona ?? "No persona included.");
    setExpanded(true);
  }

  async function handleDelete() {
    if (!confirm(`Remove ${entry.agentName} from the registry?`)) return;
    setDeleting(true);
    await fetch(`/api/agents/${entry.id}`, { method: "DELETE" });
    onDelete(entry.id);
  }

  return (
    <div style={{
      background:   "var(--bg-card)",
      border:       "1px solid var(--border)",
      borderTop:    "2px solid var(--accent)",
      borderRadius: "3px",
      padding:      "14px",
      display:      "flex",
      flexDirection: "column",
      gap:           "8px",
    }}>
      {/* Name + role */}
      <div>
        <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "0.1em" }}>
          {entry.agentName.toUpperCase()}
        </div>
        <div style={{ fontSize: "10px", color: "var(--text-secondary)", marginTop: "2px" }}>
          {entry.agentRole}
        </div>
      </div>

      {/* Origin */}
      <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>
        <span style={{ color: "var(--accent-dim)" }}>{entry.exportedFrom}</span>
        {" · "}
        {timeAgo(entry.registeredAt)}
      </div>

      {/* Description */}
      {entry.description && (
        <div style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
          {entry.description}
        </div>
      )}

      {/* Tags */}
      {entry.tags && entry.tags.length > 0 && (
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
          {entry.tags.map((t) => (
            <span key={t} style={{
              fontSize: "9px", color: "var(--accent-dim)",
              border: "1px solid var(--border)", padding: "1px 5px", borderRadius: "2px",
            }}>{t}</span>
          ))}
        </div>
      )}

      {/* Metadata chips */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {entry.memoryLayers.map((l) => (
          <span key={l} style={{
            fontSize: "9px", color: "var(--green)",
            border: "1px solid rgba(0,255,157,0.2)", padding: "1px 5px", borderRadius: "2px",
          }}>{l}</span>
        ))}
        {entry.hasPersona && (
          <span style={{
            fontSize: "9px", color: "var(--purple)",
            border: "1px solid rgba(168,85,247,0.2)", padding: "1px 5px", borderRadius: "2px",
          }}>persona</span>
        )}
        {entry.hasProfile && (
          <span style={{
            fontSize: "9px", color: "var(--yellow)",
            border: "1px solid rgba(255,215,0,0.2)", padding: "1px 5px", borderRadius: "2px",
          }}>profile</span>
        )}
      </div>

      {/* Persona preview */}
      {expanded && persona && (
        <div style={{
          background:   "rgba(0,0,0,0.3)",
          border:       "1px solid var(--border)",
          borderRadius: "2px",
          padding:      "10px",
          fontSize:     "10px",
          color:        "var(--text-secondary)",
          lineHeight:   1.6,
          maxHeight:    "140px",
          overflowY:    "auto",
          whiteSpace:   "pre-wrap",
        }}>
          {persona.slice(0, 600)}{persona.length > 600 ? "…" : ""}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", gap: "6px", marginTop: "2px" }}>
        <button onClick={() => downloadBundle(entry.id, entry.agentId)} style={btnStyle("accent")}>
          ↓ DOWNLOAD
        </button>
        <button onClick={loadPersona} style={btnStyle("default")}>
          {expanded ? "▲ HIDE" : "▼ PERSONA"}
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          style={{ ...btnStyle("danger"), marginLeft: "auto" }}
        >
          {deleting ? "…" : "✕"}
        </button>
      </div>
    </div>
  );
}

function btnStyle(variant: "accent" | "default" | "danger") {
  const color =
    variant === "accent"  ? "var(--accent)" :
    variant === "danger"  ? "var(--red)"    :
    "var(--text-secondary)";
  const border =
    variant === "accent"  ? "1px solid rgba(0,212,255,0.35)" :
    variant === "danger"  ? "1px solid rgba(255,68,68,0.35)" :
    "1px solid var(--border)";
  return {
    background: "transparent",
    border,
    color,
    padding:       "3px 8px",
    fontSize:      "9px",
    letterSpacing: "0.06em",
    cursor:        "pointer",
    borderRadius:  "2px",
    fontFamily:    "inherit",
  } as React.CSSProperties;
}

// ---------------------------------------------------------------------------
// Upload panel
// ---------------------------------------------------------------------------
function UploadPanel({ onRegistered }: { onRegistered: (e: RegistryEntry) => void }) {
  const [state, setState] = useState<UploadState>({
    status: "idle", preview: null, raw: null, error: null, tags: "", desc: "",
  });
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    setState((s) => ({ ...s, status: "parsing", error: null }));
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const raw     = JSON.parse(e.target?.result as string);
        const bundle  = raw as { agent: { id: string; name: string; role: string; memoryLayers?: string[] }; exportedFrom: string };
        const preview: RegistryEntry = {
          id:           "",
          agentId:      bundle.agent.id,
          agentName:    bundle.agent.name,
          agentRole:    bundle.agent.role,
          exportedFrom: bundle.exportedFrom ?? "unknown",
          exportedAt:   raw.exportedAt ?? "",
          registeredAt: new Date().toISOString(),
          bundleFile:   "",
          hasPersona:   !!raw.persona,
          hasProfile:   !!raw.profile,
          memoryLayers: bundle.agent.memoryLayers ?? [],
          transport:    raw.agent.transport ?? [],
          tools:        raw.agent.tools ?? [],
        };
        setState((s) => ({ ...s, status: "ready", preview, raw }));
      } catch {
        setState((s) => ({ ...s, status: "error", error: "Could not parse file — is it a valid .agent.json?" }));
      }
    };
    reader.readAsText(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  async function handleRegister() {
    if (!state.raw) return;
    setState((s) => ({ ...s, status: "uploading" }));
    const tags = state.tags.split(",").map((t) => t.trim()).filter(Boolean);
    const res  = await fetch("/api/agents", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ bundle: state.raw, tags, description: state.desc || undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      setState((s) => ({ ...s, status: "error", error: data.error }));
      return;
    }
    onRegistered(data.entry);
    setState({ status: "idle", preview: null, raw: null, error: null, tags: "", desc: "" });
  }

  return (
    <div style={{
      background:   "var(--bg-panel)",
      border:       "1px solid var(--border)",
      borderRadius: "3px",
      padding:      "20px",
      marginBottom: "24px",
    }}>
      <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", color: "var(--accent)", marginBottom: "14px" }}>
        REGISTER AGENT
      </div>

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        style={{
          border:        "1px dashed var(--border)",
          borderRadius:  "3px",
          padding:       "24px",
          textAlign:     "center",
          cursor:        "pointer",
          color:         "var(--text-muted)",
          fontSize:      "11px",
          marginBottom:  "12px",
          transition:    "border-color 0.15s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--accent-dim)")}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
      >
        {state.status === "parsing"   ? "Parsing…"
         : state.status === "ready"   ? `✓  ${state.preview?.agentName} — ready to register`
         : state.status === "error"   ? `✗  ${state.error}`
         : "Drop .agent.json here or click to select"}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".json"
        style={{ display: "none" }}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />

      {state.status === "ready" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <input
            placeholder="Description (optional)"
            value={state.desc}
            onChange={(e) => setState((s) => ({ ...s, desc: e.target.value }))}
            style={inputStyle}
          />
          <input
            placeholder="Tags, comma separated (optional)"
            value={state.tags}
            onChange={(e) => setState((s) => ({ ...s, tags: e.target.value }))}
            style={inputStyle}
          />
          <button onClick={handleRegister} style={{
            ...btnStyle("accent"),
            padding:   "8px 16px",
            fontSize:  "10px",
            alignSelf: "flex-start",
          }}>
            {state.status === "uploading" ? "REGISTERING…" : "↑ REGISTER AGENT"}
          </button>
        </div>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  background:   "rgba(0,0,0,0.3)",
  border:       "1px solid var(--border)",
  borderRadius: "2px",
  padding:      "7px 10px",
  fontSize:     "11px",
  color:        "var(--text-primary)",
  fontFamily:   "inherit",
  width:        "100%",
  outline:      "none",
};

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function Home() {
  const [agents,       setAgents]       = useState<RegistryEntry[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [showUpload,   setShowUpload]   = useState(false);
  const [search,       setSearch]       = useState("");

  useEffect(() => {
    fetch("/api/agents")
      .then((r) => r.json())
      .then((d) => { setAgents(d.agents ?? []); setLoading(false); });
  }, []);

  const filtered = agents.filter((a) =>
    !search ||
    a.agentName.toLowerCase().includes(search.toLowerCase()) ||
    a.agentRole.toLowerCase().includes(search.toLowerCase()) ||
    a.exportedFrom.toLowerCase().includes(search.toLowerCase()) ||
    (a.tags ?? []).some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "24px" }}>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "20px" }}>
        <input
          placeholder="Search agents…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ ...inputStyle, flex: 1 }}
        />
        <button
          onClick={() => setShowUpload((v) => !v)}
          style={{ ...btnStyle("accent"), padding: "7px 14px", fontSize: "10px", flexShrink: 0 }}
        >
          {showUpload ? "▲ CLOSE" : "+ REGISTER AGENT"}
        </button>
      </div>

      {/* Upload panel */}
      {showUpload && (
        <UploadPanel
          onRegistered={(entry) => {
            setAgents((prev) => [entry, ...prev]);
            setShowUpload(false);
          }}
        />
      )}

      {/* Stats bar */}
      <div style={{
        fontSize:     "10px",
        color:        "var(--text-muted)",
        marginBottom: "16px",
        display:      "flex",
        gap:          "16px",
      }}>
        <span>
          <span style={{ color: "var(--accent)" }}>{agents.length}</span> registered
        </span>
        {search && (
          <span>
            <span style={{ color: "var(--text-secondary)" }}>{filtered.length}</span> matching
          </span>
        )}
      </div>

      {/* Registry grid */}
      {loading ? (
        <div style={{ color: "var(--text-muted)", fontSize: "11px", padding: "40px 0", textAlign: "center" }}>
          Loading registry…
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ color: "var(--text-muted)", fontSize: "11px", padding: "60px 0", textAlign: "center" }}>
          {agents.length === 0
            ? "No agents registered yet. Upload a .agent.json to get started."
            : "No agents match your search."}
        </div>
      ) : (
        <div style={{
          display:               "grid",
          gridTemplateColumns:   "repeat(auto-fill, minmax(280px, 1fr))",
          gap:                   "12px",
        }}>
          {filtered.map((entry) => (
            <AgentCard
              key={entry.id}
              entry={entry}
              onDelete={(id) => setAgents((prev) => prev.filter((a) => a.id !== id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
