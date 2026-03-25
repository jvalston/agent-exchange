import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { validateBundle } from "../../../lib/bundle";
import { readRegistry, registerBundle } from "../../../lib/registry";

// GET /api/agents — list all registered agents
export async function GET() {
  const entries = readRegistry();
  return NextResponse.json({ agents: entries });
}

// POST /api/agents — register a new agent bundle
// Body: { bundle: AgentBundle, tags?: string[], description?: string }
export async function POST(req: NextRequest) {
  let body: { bundle?: unknown; tags?: string[]; description?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = validateBundle(body.bundle);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const id    = uuidv4();
  const entry = registerBundle(id, result.bundle, body.tags, body.description);

  return NextResponse.json({ ok: true, entry }, { status: 201 });
}
