# Agent Exchange

A lightweight registry for backing up, sharing, and importing AI agents as self-contained portable bundles.

Built for multi-agent constellation systems. Compatible with Mission Control's agent export format.

---

## What it does

- **Back up** — export any agent as a `.agent.json` file containing their full config, persona, and profile
- **Register** — upload bundles to the registry via drag-and-drop
- **Share** — download any registered agent and import them into any compatible system
- **Browse** — search and filter the registry by name, role, constellation, or tag

---

## Getting started

```bash
git clone https://github.com/YOUR_USERNAME/agent-exchange
cd agent-exchange
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## The bundle format

Every agent is stored as a `.agent.json` file:

```json
{
  "version": "1",
  "exportedAt": "2026-03-25T00:00:00.000Z",
  "exportedFrom": "my-constellation",
  "agent": {
    "id": "veris",
    "name": "Veris",
    "role": "Orientation and Alignment Agent",
    "host": "Phoenix",
    "state": "draft",
    "modelPrimary": "openrouter/auto",
    "modelFallback": ["groq/llama-3.3-70b-versatile"],
    "memoryAttached": false,
    "memoryLayers": [],
    "transport": ["Discord", "local"],
    "tools": ["file-read", "doc-search"],
    "notes": "..."
  },
  "persona": "# IDENTITY.md\n...",
  "profile": {}
}
```

When imported, the receiving system:
1. Writes `persona` to `agents/{id}/persona.md`
2. Writes `profile` to `agents/{id}/profile.json`
3. Registers the agent with `state: "draft"` until activated

---

## Exporting from Mission Control

If you are running [Mission Control](https://github.com/YOUR_USERNAME/mission-control), every agent card has a **↗ SHARE** button that downloads the bundle directly.

You can also call the export API directly:

```
GET /api/agents/export?id=veris
```

---

## API

| Method | Route | Description |
|--------|-------|-------------|
| `GET`  | `/api/agents` | List all registered agents |
| `POST` | `/api/agents` | Register a new bundle |
| `GET`  | `/api/agents/:id` | Get a single agent + bundle preview |
| `GET`  | `/api/agents/:id/download` | Download the `.agent.json` file |
| `DELETE` | `/api/agents/:id` | Remove an agent from the registry |

**POST /api/agents body:**
```json
{
  "bundle": { ... },
  "description": "optional",
  "tags": ["governance", "phoenix"]
}
```

---

## Storage

By default bundles are stored in `bundles/` and the index in `data/registry.json` — both are local filesystem, no database required.

To share a registry publicly, remove `bundles/` from `.gitignore` and commit the bundle files alongside the repo.

For a hosted deployment with multiple users, swap `lib/registry.ts` for a database-backed implementation (Supabase, PlanetScale, etc.).

---

## Importing into a system

Send the `.agent.json` to the target system's import endpoint:

```bash
curl -X POST http://localhost:3000/api/agents/import \
  -H "Content-Type: application/json" \
  -d "{\"bundle\": $(cat veris.agent.json)}"
```

The response includes a `configEntry` string ready to paste into `agents.config.ts`.
