import { NextRequest, NextResponse } from "next/server";
import { readRegistry, readBundle, deleteBundle } from "../../../../lib/registry";

// GET /api/agents/[id] — get a single registry entry + bundle preview
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const entries = readRegistry();
  const entry   = entries.find((e) => e.id === id);
  if (!entry) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const bundle  = readBundle(entry.bundleFile);
  return NextResponse.json({ entry, bundle });
}

// DELETE /api/agents/[id] — remove an agent from the registry
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id }  = await params;
  const deleted = deleteBundle(id);
  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
