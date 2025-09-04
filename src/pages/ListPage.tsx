import React, { useMemo, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Card from "../components/Card";
import Row from "../components/Row";
import Shell from "../components/Shell";
import { encodeReturnToUrl } from "../utils/urlStateTransfer";

export default function ListPage() {
  const location = useLocation();
  const [currentHash, setCurrentHash] = useState(window.location.hash);
  
  // Listen for hash changes to rebuild URLs
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash);
    };
    
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);
  
  // Create detail URLs that update when location or hash changes
  const detailUrls = useMemo(() => {
    const currentUrl = window.location.pathname + window.location.search + currentHash;
    console.log("=== Rebuilding detail URLs ===");
    console.log("Current URL for encoding:", currentUrl);
    
    const urls: Record<string, string> = {};
    const rows = ["A1001", "A1002", "A1003", "A1004"];
    
    rows.forEach(id => {
      const encodedReturnTo = encodeReturnToUrl(currentUrl);
      urls[id] = `/rows/${id}?returnTo=${encodedReturnTo}`;
      console.log(`URL for ${id}:`, urls[id]);
    });
    
    return urls;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search, currentHash]); // Rebuild when location or hash changes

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
    // Manually update our hash state since history.replaceState doesn't trigger hashchange
    setCurrentHash(url.hash);
  };

  const clearHash = () => {
    const url = new URL(window.location.href);
    url.hash = "";
    window.history.replaceState(null, "", url);
    // Manually update our hash state since history.replaceState doesn't trigger hashchange
    setCurrentHash("");
  };

  const listUrl = location.pathname + location.search + location.hash;
  const rows = ["A1001", "A1002", "A1003", "A1004"];

  return (
    <Shell>
      <Card title="List /rows (page with filters stored in URL hash)">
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
                href={detailUrls[id]}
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
