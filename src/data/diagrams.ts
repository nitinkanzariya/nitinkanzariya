export type NodeKind = "client" | "app" | "service" | "data" | "ai" | "infra";

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  kind: NodeKind;
  /** centre position inside the viewBox */
  x: number;
  y: number;
  detail: string;
  /** work Nitin personally built or significantly contributed to */
  mine?: boolean;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface Diagram {
  id: string;
  title: string;
  caption: string;
  width: number;
  height: number;
  /** "solo" means everything was built by Nitin */
  ownership: "partial" | "solo";
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export const NODE_W = 184;
export const NODE_H = 54;

const crmPlatform: Diagram = {
  id: "crm-platform",
  title: "CRM platform: where my work sits",
  caption:
    "Simplified view of the multi-tenant CRM suite. Highlighted nodes are areas I built or substantially extended.",
  width: 1000,
  height: 520,
  ownership: "partial",
  nodes: [
    {
      id: "browser",
      label: "Browser / PWA",
      sub: "sales · support · ops",
      kind: "client",
      x: 115,
      y: 70,
      detail: "Enterprise users across sales, help desk, marketing and field operations, on desktop or as an installed PWA.",
    },
    {
      id: "crm",
      label: "CRM app",
      sub: "Next.js · AI workspace",
      kind: "app",
      x: 115,
      y: 200,
      mine: true,
      detail:
        "Large Next.js app (~190 routes). I built the AI workspace (parallel chats, voice, record context, Tools tab), Personal Notes, AI Summary panels and email-workflow triggers here.",
    },
    {
      id: "admin",
      label: "Admin & other apps",
      sub: "shared session",
      kind: "app",
      x: 340,
      y: 70,
      detail:
        "Sibling apps (admin consoles, contractor management) share one session cookie and the same backend. I added MCP API-key management and usage views to the admin apps.",
    },
    {
      id: "s3",
      label: "Object storage",
      sub: "S3 presigned uploads",
      kind: "infra",
      x: 115,
      y: 330,
      mine: true,
      detail: "Browser uploads go straight to S3 with presigned URLs. I added the helper and size validation for chat files and images.",
    },
    {
      id: "edge",
      label: "Edge middleware",
      sub: "JWT · RBAC route maps",
      kind: "service",
      x: 340,
      y: 200,
      detail: "Verifies JWTs, applies role and scope route maps, and gates embeds before requests reach the app or API.",
    },
    {
      id: "llm",
      label: "LLM runtime",
      sub: "self-hosted vLLM + hosted",
      kind: "ai",
      x: 340,
      y: 460,
      detail:
        "A self-hosted vLLM model by default, with per-company model assignments. I added support for batched tool calls and tuned voice output behaviour.",
    },
    {
      id: "mail",
      label: "Mail sync service",
      sub: "Gmail · Outlook · BullMQ",
      kind: "service",
      x: 565,
      y: 70,
      mine: true,
      detail:
        "Express + BullMQ service syncing Gmail and Outlook. I made it queue personal workflows for new mail and replies, built the full Outlook folder tree, and fixed reply-all recipients.",
    },
    {
      id: "payload",
      label: "Payload CMS API",
      sub: "270+ collections",
      kind: "service",
      x: 565,
      y: 200,
      mine: true,
      detail:
        "The shared backend (Payload 3 on Next.js 16). I built work-summary, AI-summary, marketing-email, notes and workflow endpoints, and fixed an IDOR in tenant filtering.",
    },
    {
      id: "mcp",
      label: "MCP layer",
      sub: "keys · grants · guards",
      kind: "ai",
      x: 565,
      y: 330,
      mine: true,
      detail:
        "How AI agents use CRM data: per-user API keys, grant-based RBAC, a central collection registry with tenant guards, and tools for records, inbox, search, import and meetings.",
    },
    {
      id: "pipelines",
      label: "AI pipelines",
      sub: "summaries · voice · agents",
      kind: "ai",
      x: 565,
      y: 460,
      mine: true,
      detail:
        "Meeting recordings → chunked summaries filed as notes; voice-assistant behaviour; email-triggered agent runs with knowledge bases and playbooks, drafts-only.",
    },
    {
      id: "redis",
      label: "Redis",
      sub: "cache · pub/sub",
      kind: "data",
      x: 860,
      y: 70,
      detail: "Caching (with an in-memory fallback), pre-warmed dashboard queries and pub/sub for real-time meeting status.",
    },
    {
      id: "mongo",
      label: "MongoDB",
      sub: "tenant-scoped rows",
      kind: "data",
      x: 860,
      y: 200,
      detail: "Main datastore. Every row carries a company id; reads go to secondaries and transactions to the primary.",
    },
    {
      id: "mq",
      label: "Outbox → RabbitMQ",
      sub: "reliable events",
      kind: "infra",
      x: 860,
      y: 330,
      detail: "A transactional outbox dispatches domain events to RabbitMQ consumers (data-lake sync and other workers).",
    },
    {
      id: "cron",
      label: "Cron server",
      sub: "imports · cache warming",
      kind: "infra",
      x: 860,
      y: 460,
      detail: "Scheduled jobs call backend endpoints: imports, cache warming, monitoring.",
    },
  ],
  edges: [
    { from: "browser", to: "crm", label: "HTTPS" },
    { from: "crm", to: "edge" },
    { from: "admin", to: "edge" },
    { from: "crm", to: "s3", label: "presigned" },
    { from: "edge", to: "payload", label: "REST" },
    { from: "mail", to: "payload", label: "workflow jobs" },
    { from: "payload", to: "mongo" },
    { from: "payload", to: "redis", label: "cache" },
    { from: "payload", to: "mq", label: "events" },
    { from: "payload", to: "mcp", label: "agent tools" },
    { from: "mcp", to: "pipelines" },
    { from: "pipelines", to: "llm", label: "inference" },
    { from: "cron", to: "payload" },
  ],
};

const mcpLayer: Diagram = {
  id: "mcp-layer",
  title: "MCP layer: every tool call, step by step",
  caption:
    "What happens when an AI agent calls a tool. Highlighted nodes are the parts I designed and built.",
  width: 1000,
  height: 440,
  ownership: "partial",
  nodes: [
    {
      id: "agent",
      label: "AI agent / chat",
      sub: "workspace · workflows",
      kind: "client",
      x: 115,
      y: 80,
      detail: "The AI workspace chat or a personal workflow run, calling tools on behalf of a signed-in user.",
    },
    {
      id: "key",
      label: "Per-user API key",
      sub: "issued · revocable",
      kind: "service",
      x: 340,
      y: 80,
      mine: true,
      detail:
        "Each user gets keys that grant specific tools. Key admins can read the keys they issued; admins can manage keys globally.",
    },
    {
      id: "grants",
      label: "Grant check",
      sub: "tool × role RBAC",
      kind: "service",
      x: 565,
      y: 80,
      mine: true,
      detail:
        "Every MCP role needs explicit grants. Grant options come from what the key holder can access, so a key can never be granted more than its owner has.",
    },
    {
      id: "guard",
      label: "Tenant guard",
      sub: "company scope on writes",
      kind: "service",
      x: 820,
      y: 80,
      mine: true,
      detail:
        "A central collection registry lets one guard enforce company scope on every read and nested write, so no tool can forget the tenant filter.",
    },
    {
      id: "collection",
      label: "Collection tools",
      sub: "plugin CRUD tools",
      kind: "ai",
      x: 230,
      y: 240,
      mine: true,
      detail:
        "Moved from custom implementations to the official Payload MCP plugin defaults. Covers tasks, work orders, comments, notifications, scorecard history and more.",
    },
    {
      id: "fn",
      label: "Function tools",
      sub: "JSON Schema → Zod",
      kind: "ai",
      x: 480,
      y: 240,
      mine: true,
      detail: "Typed tools whose JSON-schema inputs are converted to Zod and validated before anything runs.",
    },
    {
      id: "domain",
      label: "Domain tools",
      sub: "inbox · search · import",
      kind: "ai",
      x: 730,
      y: 240,
      mine: true,
      detail:
        "Get/search emails with time-aware date filters, global search, data import, activity history, meeting availability, associations and record search with guardrails.",
    },
    {
      id: "access",
      label: "Payload access control",
      sub: "runs as the caller",
      kind: "data",
      x: 340,
      y: 380,
      detail: "Tools run with the caller's own credentials, so Payload's collection access rules apply on top of the MCP checks.",
    },
    {
      id: "output",
      label: "Safe tool output",
      sub: "no links · text limits",
      kind: "service",
      x: 600,
      y: 380,
      mine: true,
      detail: "Results are trimmed to text limits and stripped of internal record links before they go back to the model.",
    },
    {
      id: "usage",
      label: "Usage metrics",
      sub: "per key · per model",
      kind: "infra",
      x: 860,
      y: 380,
      mine: true,
      detail: "Per-key usage and a built-in model usage endpoint, shown in the admin apps' key views.",
    },
  ],
  edges: [
    { from: "agent", to: "key", label: "bearer key" },
    { from: "key", to: "grants" },
    { from: "grants", to: "guard" },
    { from: "guard", to: "collection" },
    { from: "guard", to: "fn" },
    { from: "guard", to: "domain" },
    { from: "collection", to: "access" },
    { from: "fn", to: "access" },
    { from: "domain", to: "output" },
    { from: "access", to: "output", label: "results" },
    { from: "output", to: "usage", label: "metered" },
  ],
};

const aegis: Diagram = {
  id: "aegis",
  title: "Aegis: service architecture",
  caption: "Everything here was designed and built by me.",
  width: 1000,
  height: 480,
  ownership: "solo",
  nodes: [
    {
      id: "widget",
      label: "Chat widget",
      sub: "Vite · React · i18n",
      kind: "client",
      x: 115,
      y: 80,
      mine: true,
      detail: "Embeddable widget with per-tenant branding, served to customers' sites.",
    },
    {
      id: "dash",
      label: "Admin dashboard",
      sub: "Next.js 16",
      kind: "app",
      x: 115,
      y: 240,
      mine: true,
      detail: "Knowledge-base management, uploads (PDF, DOCX, web), analytics, team invites and live conversation monitoring.",
    },
    {
      id: "stripe",
      label: "Stripe",
      sub: "subscriptions · quotas",
      kind: "infra",
      x: 115,
      y: 400,
      mine: true,
      detail: "Checkout sessions, webhook-driven plan activation and usage-based quotas.",
    },
    {
      id: "api",
      label: "API",
      sub: "Express 5 · 19 models",
      kind: "service",
      x: 360,
      y: 160,
      mine: true,
      detail: "18+ controllers, JWT + refresh tokens, SAML SSO, RBAC, AES-256-encrypted tenant API keys.",
    },
    {
      id: "socket",
      label: "Socket.io",
      sub: "live handoff · presence",
      kind: "service",
      x: 360,
      y: 320,
      mine: true,
      detail: "Real-time agent–customer handoff with typing indicators and presence.",
    },
    {
      id: "queue",
      label: "Workers",
      sub: "BullMQ · ARQ",
      kind: "infra",
      x: 360,
      y: 440,
      mine: true,
      detail: "Embedding, ingestion and email jobs off the request path.",
    },
    {
      id: "ai",
      label: "AI service",
      sub: "FastAPI",
      kind: "ai",
      x: 610,
      y: 80,
      mine: true,
      detail: "Python microservice hosting the agent graph, ingestion and tool execution.",
    },
    {
      id: "graph",
      label: "LangGraph agent",
      sub: "6-node RAG pipeline",
      kind: "ai",
      x: 610,
      y: 240,
      mine: true,
      detail: "6-node pipeline: classify the query, select documents, walk page trees, retrieve vectors, re-rank and answer. DB tools need human approval.",
    },
    {
      id: "mongo",
      label: "MongoDB",
      sub: "page-index trees",
      kind: "data",
      x: 610,
      y: 400,
      mine: true,
      detail: "Tenants, conversations and hierarchical page trees for RAPTOR-style retrieval.",
    },
    {
      id: "llm",
      label: "LLM router",
      sub: "5 providers · per tenant",
      kind: "ai",
      x: 860,
      y: 80,
      mine: true,
      detail: "Picks the provider and model per tenant configuration and cost.",
    },
    {
      id: "pinecone",
      label: "Pinecone",
      sub: "leaf embeddings",
      kind: "data",
      x: 860,
      y: 240,
      mine: true,
      detail: "Vector index of leaf nodes for hybrid retrieval.",
    },
    {
      id: "redis",
      label: "Redis",
      sub: "queues · cache",
      kind: "data",
      x: 860,
      y: 400,
      mine: true,
      detail: "Backs the job queues and caches hot lookups.",
    },
  ],
  edges: [
    { from: "widget", to: "api" },
    { from: "dash", to: "api" },
    { from: "stripe", to: "api", label: "webhooks" },
    { from: "widget", to: "socket" },
    { from: "api", to: "ai", label: "chat" },
    { from: "api", to: "queue", label: "jobs" },
    { from: "ai", to: "graph" },
    { from: "ai", to: "llm" },
    { from: "graph", to: "pinecone" },
    { from: "graph", to: "mongo" },
    { from: "queue", to: "redis" },
  ],
};

export const diagrams: Record<string, Diagram> = {
  [crmPlatform.id]: crmPlatform,
  [mcpLayer.id]: mcpLayer,
  [aegis.id]: aegis,
};

export function getDiagram(id?: string): Diagram | undefined {
  return id ? diagrams[id] : undefined;
}
