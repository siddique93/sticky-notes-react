import React from "react";

export const TrashZone = React.forwardRef<HTMLDivElement, { hot: boolean }>(function TrashZone(
  { hot },
  ref
): JSX.Element {
  return (
    <div ref={ref} className={`trashZone ${hot ? "hot" : ""}`} aria-label="Trash zone">
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>🗑 Trash</div>
        <div className="small">Drop note here to delete</div>
      </div>
    </div>
  );
});
