import { useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import Card from "../components/Card";
import Row from "../components/Row";
import Shell from "../components/Shell";
import { useReturnToHandshake, useHistorySeeding } from "../utils/broadcastChannel";

export default function DetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const pid = useMemo(
    () => new URLSearchParams(window.location.search).get("pid") || "",
    []
  );
  
  // Use custom hooks for cleaner separation of concerns
  const { returnTo, answered } = useReturnToHandshake(pid);
  useHistorySeeding(answered, returnTo);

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
