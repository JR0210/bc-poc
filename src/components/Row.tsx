import React from "react";

export default function Row({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        alignItems: "baseline",
        margin: "2px 0",
      }}
    >
      <div style={{ width: 160, color: "#6b7280" }}>{label}</div>
      <div
        style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}
      >
        {value}
      </div>
    </div>
  );
}
