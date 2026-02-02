import React from "react";
import { NoteColor } from "../state/types";
import { clamp } from "../utils/clamp";

export type ToolbarDraft = {
  width: number;
  height: number;
  color: NoteColor;
};

const COLORS: Array<{ id: NoteColor; label: string; value: string }> = [
  { id: "lemon", label: "Lemon", value: "#FFE37A" },
  { id: "mint", label: "Mint", value: "#98F0C1" },
  { id: "sky", label: "Sky", value: "#8FD6FF" },
  { id: "rose", label: "Rose", value: "#FF9FB2" },
  { id: "sand", label: "Sand", value: "#F3D2A2" },
];

export function Toolbar(props: {
  draft: ToolbarDraft;
  setDraft: (d: ToolbarDraft) => void;
  placeMode: boolean;
  setPlaceMode: (v: boolean) => void;
  noteCount: number;
}): JSX.Element {
  const { draft, setDraft, placeMode, setPlaceMode, noteCount } = props;

  const setWidth = (w: number): void => setDraft({ ...draft, width: clamp(w, 120, 520) });
  const setHeight = (h: number): void => setDraft({ ...draft, height: clamp(h, 90, 420) });

  return (
    <div className="toolbarRow">
      <span className="badge">Sticky Notes</span>
      <span className="badge">{noteCount} note{noteCount === 1 ? "" : "s"}</span>

      <div className="controlGroup" aria-label="New note size">
        <span className="label">Size</span>
        <input
          className="input"
          inputMode="numeric"
          value={draft.width}
          onChange={(e) => setWidth(Number(e.target.value))}
          aria-label="Note width"
        />
        <span className="label">×</span>
        <input
          className="input"
          inputMode="numeric"
          value={draft.height}
          onChange={(e) => setHeight(Number(e.target.value))}
          aria-label="Note height"
        />
      </div>

      <div className="controlGroup" aria-label="New note color">
        <span className="label">Color</span>
        {COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="colorSwatch"
            title={c.label}
            aria-label={`Set color ${c.label}`}
            style={{
              background: c.value,
              outline: draft.color === c.id ? "2px solid rgba(233,238,252,0.9)" : "none",
              outlineOffset: "1px",
            }}
            onClick={() => setDraft({ ...draft, color: c.id })}
          />
        ))}
      </div>

      <button
        type="button"
        className={`button ${placeMode ? "buttonPrimary" : ""}`}
        onClick={() => setPlaceMode(true)}
      >
        Place mode
      </button>

      <button type="button" className="button" onClick={() => setPlaceMode(false)}>
        Interact mode
      </button>

      <span className="badge">Info: double-click a note to edit text</span>
    </div>
  );
}

export const NOTE_COLOR_VALUES: Record<NoteColor, { header: string; body: string }> = {
  lemon: { header: "#FFD84E", body: "#FFE37A" },
  mint: { header: "#67E9A4", body: "#98F0C1" },
  sky: { header: "#63C8FF", body: "#8FD6FF" },
  rose: { header: "#FF7F98", body: "#FF9FB2" },
  sand: { header: "#EBC28A", body: "#F3D2A2" },
};
