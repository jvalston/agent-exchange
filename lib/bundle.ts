// Agent bundle schema — shared between export, import, and registry.
// Compatible with Mission Control's /api/agents/export format.

export interface AgentEntry {
  id:             string;
  name:           string;
  role:           string;
  host?:          string;
  state:          string;
  modelPrimary:   string;
  modelFallback:  string[];
  memoryAttached: boolean;
  memoryLayers?:  string[];
  transport:      string[];
  tools:          string[];
  notes?:         string;
}

export interface AgentBundle {
  version:      string;        // "1"
  exportedAt:   string;        // ISO timestamp
  exportedFrom: string;        // constellation / system name
  agent:        AgentEntry;
  persona?:     string | null; // persona.md contents
  profile?:     unknown;       // profile.json contents
}

export interface RegistryEntry {
  id:           string;        // unique registry ID (UUID)
  agentId:      string;        // original agent.id
  agentName:    string;
  agentRole:    string;
  emoji?:       string;
  exportedFrom: string;
  exportedAt:   string;
  registeredAt: string;
  bundleFile:   string;        // filename in bundles/
  hasPersona:   boolean;
  hasProfile:   boolean;
  memoryLayers: string[];
  transport:    string[];
  tools:        string[];
  tags?:        string[];
  description?: string;
}

export type BundleValidationResult =
  | { ok: true;  bundle: AgentBundle }
  | { ok: false; error: string };

export function validateBundle(raw: unknown): BundleValidationResult {
  if (typeof raw !== "object" || raw === null) {
    return { ok: false, error: "Bundle must be a JSON object" };
  }
  const b = raw as Record<string, unknown>;

  if (!b.version || !b.exportedAt || !b.agent) {
    return { ok: false, error: "Missing required fields: version, exportedAt, agent" };
  }

  const a = b.agent as Record<string, unknown>;
  if (!a.id || typeof a.id !== "string") {
    return { ok: false, error: "agent.id is required and must be a string" };
  }
  if (!a.name || typeof a.name !== "string") {
    return { ok: false, error: "agent.name is required and must be a string" };
  }
  if (!a.role || typeof a.role !== "string") {
    return { ok: false, error: "agent.role is required and must be a string" };
  }

  return { ok: true, bundle: raw as AgentBundle };
}
