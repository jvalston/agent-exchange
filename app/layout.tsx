import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title:       "Agent Exchange",
  description: "Back up, share, and import AI agents as portable bundles.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <header style={{
          borderBottom: "1px solid var(--border)",
          padding:      "0 24px",
          height:       "48px",
          display:      "flex",
          alignItems:   "center",
          justifyContent: "space-between",
          background:   "var(--bg-panel)",
          flexShrink:   0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "18px" }}>⚡</span>
            <span style={{
              fontSize:      "12px",
              fontWeight:    700,
              letterSpacing: "0.18em",
              color:         "var(--accent)",
            }}>
              AGENT EXCHANGE
            </span>
            <span style={{
              fontSize:  "9px",
              color:     "var(--text-muted)",
              border:    "1px solid var(--border)",
              padding:   "1px 6px",
              borderRadius: "2px",
            }}>
              v0.1
            </span>
          </div>
          <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>
            portable agent bundles
          </span>
        </header>

        <main style={{ flex: 1 }}>
          {children}
        </main>

        <footer style={{
          borderTop:  "1px solid var(--border)",
          padding:    "10px 24px",
          fontSize:   "10px",
          color:      "var(--text-muted)",
          display:    "flex",
          gap:        "16px",
        }}>
          <span>agent-exchange</span>
          <a
            href="https://github.com"
            style={{ color: "var(--accent-dim)", textDecoration: "none" }}
          >
            GitHub ↗
          </a>
        </footer>
      </body>
    </html>
  );
}
