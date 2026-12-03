import { ImageResponse } from "next/og";

export const alt = "Nitin Kanzariya: Full Stack Developer & AI Platform Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0c0c0d";
const FG = "#e8e6e3";
const MUTED = "#8b8b90";
const ACCENT = "#c6f24e";
const LINE = "rgba(255,255,255,0.12)";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: INK,
          backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          color: FG,
          fontFamily: "monospace",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 10,
              background: ACCENT,
              color: INK,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            nk
          </div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED }}>nitin/kanzariya</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, color: "#fafaf9", letterSpacing: -2, fontFamily: "sans-serif" }}>
            Nitin Kanzariya
          </div>
          <div style={{ display: "flex", fontSize: 36, marginTop: 14, color: FG, fontFamily: "sans-serif" }}>
            Building production SaaS & AI systems, from database to deploy.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            border: `1px solid ${LINE}`,
            borderRadius: 14,
            padding: "18px 24px",
            background: "#09090a",
            fontSize: 24,
          }}
        >
          <div style={{ display: "flex" }}>
            <span style={{ color: ACCENT }}>❯&nbsp;</span>
            <span>now</span>
          </div>
          <div style={{ display: "flex", color: MUTED, marginTop: 6 }}>
            shipping an AI workspace & MCP platform for an enterprise CRM
          </div>
        </div>
      </div>
    ),
    size,
  );
}
