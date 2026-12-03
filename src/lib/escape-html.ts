const MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escape user-provided text before interpolating it into HTML (e.g. emails). */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => MAP[ch]);
}
