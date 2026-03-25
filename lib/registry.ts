import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import type { RegistryEntry, AgentBundle } from "./bundle";

const DATA_FILE   = join(process.cwd(), "data",    "registry.json");
const BUNDLES_DIR = join(process.cwd(), "bundles");

function ensureDirs() {
  if (!existsSync(BUNDLES_DIR)) mkdirSync(BUNDLES_DIR, { recursive: true });
}

export function readRegistry(): RegistryEntry[] {
  if (!existsSync(DATA_FILE)) return [];
  try {
    const parsed = JSON.parse(readFileSync(DATA_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRegistry(entries: RegistryEntry[]) {
  writeFileSync(DATA_FILE, JSON.stringify(entries, null, 2), "utf8");
}

export function readBundle(bundleFile: string): AgentBundle | null {
  const filePath = join(BUNDLES_DIR, bundleFile);
  if (!existsSync(filePath)) return null;
  try {
    return JSON.parse(readFileSync(filePath, "utf8")) as AgentBundle;
  } catch {
    return null;
  }
}

export function registerBundle(
  id:          string,
  bundle:      AgentBundle,
  tags?:       string[],
  description?: string,
): RegistryEntry {
  ensureDirs();

  const bundleFile = `${id}.agent.json`;
  writeFileSync(join(BUNDLES_DIR, bundleFile), JSON.stringify(bundle, null, 2), "utf8");

  const entry: RegistryEntry = {
    id,
    agentId:      bundle.agent.id,
    agentName:    bundle.agent.name,
    agentRole:    bundle.agent.role,
    exportedFrom: bundle.exportedFrom ?? "unknown",
    exportedAt:   bundle.exportedAt,
    registeredAt: new Date().toISOString(),
    bundleFile,
    hasPersona:   !!bundle.persona,
    hasProfile:   !!bundle.profile,
    memoryLayers: bundle.agent.memoryLayers ?? [],
    transport:    bundle.agent.transport ?? [],
    tools:        bundle.agent.tools ?? [],
    tags,
    description,
  };

  const entries = readRegistry().filter((e) => e.id !== id);
  entries.unshift(entry);
  writeRegistry(entries);

  return entry;
}

export function deleteBundle(id: string): boolean {
  const entries = readRegistry();
  const entry = entries.find((e) => e.id === id);
  if (!entry) return false;

  const filePath = join(BUNDLES_DIR, entry.bundleFile);
  if (existsSync(filePath)) {
    const { unlinkSync } = require("fs");
    unlinkSync(filePath);
  }

  writeRegistry(entries.filter((e) => e.id !== id));
  return true;
}
