import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Card from "../components/Card";
import Row from "../components/Row";
import Shell from "../components/Shell";
import { CHANNEL } from "../constants";
import { makePid } from "../utils/pid";

export default function ListPage() {
  const location = useLocation();
  const [pid] = useState(makePid); // stable page-instance id
  const channelRef = useRef<BroadcastChannel | null>(null);

  // Open a single channel for this page and answer hello(pid)
  useEffect(() => {
    const ch = new BroadcastChannel(CHANNEL);
    channelRef.current = ch;
    const onMsg = (ev: MessageEvent) => {
      if (ev.data?.type === "hello" && ev.data.pid === pid) {
        // Use window.location to ensure we get the current hash, even if React Router hasn't updated
        const returnTo = window.location.pathname + window.location.search + window.location.hash;
        const windowHash = window.location.hash;
        console.log("ListPage responding to hello:", { 
          pid, 
          returnTo, 
          locationHash: location.hash, 
          windowHash,
          fullWindowLocation: window.location.href 
        });
        ch.postMessage({ type: "returnTo", pid, returnTo });
      }
    };
    ch.addEventListener("message", onMsg);
    return () => {
      ch.removeEventListener("message", onMsg);
      ch.close();
      channelRef.current = null;
    };
  }, [pid, location.pathname, location.search, location.hash]);

  // Utilities to play with hash-based filters
  const addRandomHashParam = () => {
    const url = new URL(window.location.href);
    const hash = url.hash.startsWith("#") ? url.hash.slice(1) : url.hash;
    const params = new URLSearchParams(hash);
    const key = "k" + Math.floor(Math.random() * 1000);
    const val = Math.random().toString(36).slice(2, 7);
    params.set(key, val);
    url.hash = params.toString();
    // Replace to avoid growing history while experimenting
    window.history.replaceState(null, "", url);
  };

  const clearHash = () => {
    const url = new URL(window.location.href);
    url.hash = "";
    window.history.replaceState(null, "", url);
  };

  const listUrl = location.pathname + location.search + location.hash;
  const rows = ["A1001", "A1002", "A1003", "A1004"];

  return (
    <Shell>
      <Card title="List /rows (page with filters stored in URL hash)">
        <Row label="Page Instance PID" value={pid} />
        <Row label="Current URL" value={listUrl} />
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button onClick={addRandomHashParam} style={btn()}>
            Add random #param
          </button>
          <button onClick={clearHash} style={btn()}>
            Clear #hash
          </button>
        </div>
      </Card>

      <Card title="Rows (left-click same tab; middle/right-click opens new tab/window)">
        <ul style={{ display: "grid", gap: 8, listStyle: "none", padding: 0 }}>
          {rows.map((id) => (
            <li key={id}>
              {/* Keep it as a normal anchor to preserve native behaviors */}
              <a
                href={`/rows/${id}?pid=${encodeURIComponent(pid)}`}
                target="_self"
                rel="noopener noreferrer"
              >
                Open row {id}
              </a>
              <span style={{ marginLeft: 8, opacity: 0.6 }}>
                (Middle/right-click to test new tab/window)
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </Shell>
  );
}

function btn() {
  return {
    padding: "6px 10px",
    borderRadius: 8,
    border: "1px solid #e5e7eb",
    background: "white",
    cursor: "pointer",
  } as React.CSSProperties;
}
