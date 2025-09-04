import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import Card from "../components/Card";
import Row from "../components/Row";
import Shell from "../components/Shell";
import { CHANNEL } from "../constants";

export default function DetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const pid = useMemo(
    () => new URLSearchParams(window.location.search).get("pid") || "",
    []
  );
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  // Handshake: ask the list tab (by pid) for returnTo
  useEffect(() => {
    if (!pid) return;
    const ch = new BroadcastChannel(CHANNEL);
    let done = false;
    
    const timeout = setTimeout(() => {
      if (!done) {
        setReturnTo(null);
        setAnswered(false);
      }
    }, 300);

    const onMsg = (ev: MessageEvent) => {
      if (ev.data?.type === "returnTo" && ev.data.pid === pid) {
        done = true;
        clearTimeout(timeout);
        console.log("DetailPage received returnTo:", { pid, returnTo: ev.data.returnTo });
        setReturnTo(ev.data.returnTo || null);
        setAnswered(true);
        ch.close();
      }
    };

    ch.addEventListener("message", onMsg);
    ch.postMessage({ type: "hello", pid });

    return () => {
      clearTimeout(timeout);
      ch.removeEventListener("message", onMsg);
      ch.close();
    };
  }, [pid]);

  // Back seeding: only seed if we got an answer (implies new tab/window scenario)
  const seededRef = useRef(false);
  useEffect(() => {
    console.log({ answered, returnTo });
    if (seededRef.current || !answered || !returnTo) return;
    
    // Clean up the URL by removing the PID parameter
    const url = new URL(window.location.href);
    url.searchParams.delete('pid');
    const cleanUrl = url.pathname + url.search + url.hash;
    
    history.replaceState(null, "", returnTo); // Put the list behind this page
    history.pushState(null, "", cleanUrl); // Restore current detail as top (without PID)
    seededRef.current = true;
  }, [answered, returnTo]);

  const detailUrl = location.pathname + location.search + location.hash;

  return (
    <Shell>
      <Card title={`Detail /rows/${id}`}>
        <Row label="Detail URL" value={detailUrl} />
        <Row label="From PID" value={pid || "(none)"} />
        <Row label="Handshake answered?" value={String(answered)} />
        <Row label="Seeded Back To" value={returnTo || "(n/a)"} />
        <div style={{ marginTop: 8, opacity: 0.7 }}>
          Try: from the list, add some #params, then{" "}
          <strong>middle-click</strong> a row. In the new tab, press the browser{" "}
          <strong>Back</strong> button — it should land on the list with the
          same #params.
        </div>
      </Card>
    </Shell>
  );
}
