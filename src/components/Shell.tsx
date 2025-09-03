import React from "react";
import { useNavigate } from "react-router-dom";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontFamily: "ui-sans-serif, system-ui",
        padding: 20,
        maxWidth: 960,
        margin: "0 auto",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>
          BroadcastChannel Back-Seeding POC
        </h1>
        <NavHome />
      </header>
      <div style={{ display: "grid", gap: 12 }}>{children}</div>
      <footer style={{ marginTop: 24, opacity: 0.65, fontSize: 12 }}>
        Left click navigates in-tab; middle/right click opens new tab/window.
        The detail tab will seed one back-entry when it handshakes with the list
        tab.
      </footer>
    </div>
  );
}

function NavHome() {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate("/rows", { replace: false })}
      style={{
        padding: "6px 10px",
        borderRadius: 8,
        border: "1px solid #e5e7eb",
        background: "white",
        cursor: "pointer",
      }}
      title="This intentionally resets to /rows without preserving hash (like a Home button)"
    >
      Home
    </button>
  );
}
