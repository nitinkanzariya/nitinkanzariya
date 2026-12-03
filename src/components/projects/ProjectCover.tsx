import { Lock } from "lucide-react";
import { getDiagram, NODE_H, NODE_W, type DiagramNode } from "@/data/diagrams";
import type { Project } from "@/lib/content";
import { edgeSegment } from "@/components/diagrams/geometry";
import { cn } from "@/components/ui/utils";

const W = 400;
const H = 225;

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic pseudo-architecture for projects without a real diagram. */
function pseudoGraph(id: string) {
  let seed = hash(id);
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const cols = 3;
  const rows = 3;
  const nodes: DiagramNode[] = [];
  for (let c = 0; c < cols; c++) {
    const count = 1 + Math.floor(rand() * rows);
    for (let r = 0; r < count; r++) {
      nodes.push({
        id: `${c}-${r}`,
        label: "",
        kind: "service",
        x: 70 + c * 130,
        y: 60 + (r + (rows - count) / 2) * 52,
        detail: "",
        mine: rand() > 0.55,
      });
    }
  }
  const edges: { from: string; to: string }[] = [];
  for (const n of nodes) {
    const [c] = n.id.split("-").map(Number);
    const next = nodes.filter((m) => Number(m.id.split("-")[0]) === c + 1);
    if (next.length) edges.push({ from: n.id, to: next[Math.floor(rand() * next.length)].id });
  }
  return { nodes, edges, nodeW: 86, nodeH: 28, scale: 1, offX: 0, offY: 0 };
}

export function ProjectCover({ project, className }: { project: Project; className?: string }) {
  const diagram = getDiagram(project.caseStudy?.architectureId);

  let nodes: DiagramNode[];
  let edges: { from: string; to: string }[];
  let nodeW: number;
  let nodeH: number;
  let tx: (n: DiagramNode) => { x: number; y: number };

  if (diagram) {
    const pad = 26;
    const scale = Math.min((W - pad * 2) / diagram.width, (H - pad * 2 - 14) / diagram.height);
    const offX = (W - diagram.width * scale) / 2;
    const offY = (H - diagram.height * scale) / 2 + 8;
    nodes = diagram.nodes;
    edges = diagram.edges;
    nodeW = NODE_W * scale;
    nodeH = NODE_H * scale;
    tx = (n) => ({ x: offX + n.x * scale, y: offY + n.y * scale });
  } else {
    const g = pseudoGraph(project.id);
    nodes = g.nodes;
    edges = g.edges;
    nodeW = g.nodeW;
    nodeH = g.nodeH;
    tx = (n) => ({ x: n.x, y: n.y + 6 });
  }

  const byId = Object.fromEntries(nodes.map((n) => [n.id, { ...n, ...tx(n) }]));

  return (
    <div className={cn("relative overflow-hidden bg-sunken", className)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id={`dots-${project.id}`} width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.9" fill="var(--line-strong)" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill={`url(#dots-${project.id})`} opacity="0.6" />
        {edges.map((e) => {
          const a = byId[e.from];
          const b = byId[e.to];
          if (!a || !b) return null;
          const s = edgeSegment(a, b, nodeW, nodeH);
          return <line key={`${e.from}-${e.to}`} {...s} stroke="var(--line-strong)" strokeWidth="1" strokeDasharray="3 3" />;
        })}
        {Object.values(byId).map((n) => (
          <rect
            key={n.id}
            x={n.x - nodeW / 2}
            y={n.y - nodeH / 2}
            width={nodeW}
            height={nodeH}
            rx={Math.max(3, nodeH / 6)}
            fill={n.mine ? "var(--accent-soft)" : "var(--bg-elev)"}
            stroke={n.mine ? "var(--accent-line)" : "var(--line-strong)"}
            strokeWidth="1"
          />
        ))}
      </svg>
      <span className="absolute left-3 top-2.5 font-mono text-[0.66rem] text-faint">~/work/{project.id}</span>
      {project.confidential ? (
        <span className="absolute right-2.5 top-2 inline-flex items-center gap-1 rounded-full border border-line bg-bg/80 px-2 py-0.5 font-mono text-[0.62rem] text-muted backdrop-blur">
          <Lock className="h-2.5 w-2.5" /> nda · anonymised
        </span>
      ) : null}
    </div>
  );
}
