import { NODE_H, NODE_W, type DiagramNode } from "@/data/diagrams";

/** Point where the segment from a's centre towards b leaves a's rectangle. */
function exitPoint(a: DiagramNode, b: DiagramNode, w: number, h: number, pad = 0) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (dx === 0 && dy === 0) return { x: a.x, y: a.y };
  const hw = w / 2 + pad;
  const hh = h / 2 + pad;
  const t = Math.min(dx === 0 ? Infinity : hw / Math.abs(dx), dy === 0 ? Infinity : hh / Math.abs(dy));
  return { x: a.x + dx * t, y: a.y + dy * t };
}

export function edgeSegment(a: DiagramNode, b: DiagramNode, w = NODE_W, h = NODE_H) {
  const start = exitPoint(a, b, w, h, 2);
  const end = exitPoint(b, a, w, h, 6);
  return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
}
