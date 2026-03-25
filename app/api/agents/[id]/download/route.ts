import { NextRequest, NextResponse } from "next/server";
import { readRegistry, readBundle } from "../../../../../lib/registry";

// GET /api/agents/[id]/download — download the .agent.json bundle
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const entries = readRegistry();
  const entry   = entries.find((e) => e.id === id);

  if (!entry) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  const bundle = readBundle(entry.bundleFile);
  if (!bundle) {
    return NextResponse.json({ error: "Bundle file missing" }, { status: 404 });
  }

  const filename = `${entry.agentId}.agent.json`;

  return new NextResponse(JSON.stringify(bundle, null, 2), {
    headers: {
      "Content-Type":        "application/json",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
