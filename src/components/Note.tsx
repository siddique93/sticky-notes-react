import React, { useMemo, useRef, useState } from "react";
import { NOTE_COLOR_VALUES } from "./Toolbar";
import { NoteColor, NoteModel, Rect } from "../state/types";
import { clamp } from "../utils/clamp";
import { rafThrottle } from "../utils/raf";

type Mode = "move" | "resize";

type DragSession = {
  mode: Mode;
  pointerId: number;
  startX: number;
  startY: number;
  startRect: Rect;
  boardRect: DOMRect;
};

export const Note = React.memo(function Note({
  note,
  boardRef,
  onInteractionStart,
  onRectChange,
  onInteractionEnd,
  onTextChange,
  onColorChange,
}: {
  note: NoteModel;
  boardRef: React.RefObject<HTMLDivElement | null>;
  onInteractionStart: (id: string) => void;
  onRectChange: (id: string, rect: Rect) => void;
  onInteractionEnd: (id: string, rect: Rect) => void;
  onTextChange: (id: string, text: string) => void;
  onColorChange: (id: string, color: NoteColor) => void;
}): JSX.Element {
  const noteRef = useRef<HTMLDivElement | null>(null);
  const sessionRef = useRef<DragSession | null>(null);
  const lastRectRef = useRef(note.rect);

  const [editing, setEditing] = useState(false);

  lastRectRef.current = note.rect;

  const colors = useMemo(
    () => NOTE_COLOR_VALUES[note.color],
    [note.color]
  );

  // when dragging throttle to optimize
  const emitRectChange = useMemo(
    () =>
      rafThrottle((rect: Rect) => {
        onRectChange(note.id, rect);
      }),
    [note.id, onRectChange]
  );

  const startDrag = (e: React.PointerEvent, mode: Mode): void => {
    if (e.button !== 0) return;

    const board = boardRef.current;
    if (!board) return;

    e.currentTarget.setPointerCapture(e.pointerId);

    sessionRef.current = {
      mode,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startRect: note.rect,
      boardRect: board.getBoundingClientRect(),
    };

    onInteractionStart(note.id);
    setEditing(false);
  };

  const clampToBoard = (rect: Rect, board: DOMRect): Rect => {
    const w = clamp(rect.w, 120, board.width);
    const h = clamp(rect.h, 90, board.height);

    return {
      w,
      h,
      x: clamp(rect.x, 0, board.width - w),
      y: clamp(rect.y, 0, board.height - h),
    };
  };


  const onPointerMove = (e: React.PointerEvent): void => {
    const s = sessionRef.current;
    if (!s || e.pointerId !== s.pointerId) return;

    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;

    const next =
      s.mode === "move"
        ? clampToBoard(
            {
              ...s.startRect,
              x: s.startRect.x + dx,
              y: s.startRect.y + dy,
            },
            s.boardRect
          )
        : clampToBoard(
            {
              ...s.startRect,
              w: s.startRect.w + dx,
              h: s.startRect.h + dy,
            },
            s.boardRect
          );

    lastRectRef.current = next;
    emitRectChange(next);
  };

  const endDrag = (e: React.PointerEvent): void => {
    const s = sessionRef.current;
    if (!s || e.pointerId !== s.pointerId) return;

    // release capture before any note removal state changes
    if (
      noteRef.current &&
      noteRef.current.hasPointerCapture(e.pointerId)
    ) {
      noteRef.current.releasePointerCapture(e.pointerId);
    }

    sessionRef.current = null;
    emitRectChange.flush?.();
    onInteractionEnd(note.id, lastRectRef.current);
  };

  // When working inside a note stop other interactions
  const stopPropagation = (
    e: React.PointerEvent | React.MouseEvent
  ): void => {
    e.stopPropagation();
  };

  const cycleColor = (): void => {
    const order: NoteColor[] = ["lemon", "mint", "sky", "rose", "sand"];
    const i = order.indexOf(note.color);
    const nextIndex = (i + 1) % order.length;
    const next: NoteColor = order[nextIndex]!;
    onColorChange(note.id, next);
  };

  return (
    <div
      ref={noteRef}
      className="note"
      style={{
        left: note.rect.x,
        top: note.rect.y,
        width: note.rect.w,
        height: note.rect.h,
        background: colors.body,
        zIndex: note.z,
      }}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      role="group"
      aria-label="Sticky note"
    >
      <div
        className="noteHeader"
        style={{ background: colors.header }}
        onPointerDown={(e) => startDrag(e, "move")}
        onDoubleClick={() => setEditing(true)}
      >
        <div className="noteTitle">Note</div>

        <div className="noteActions" onPointerDown={stopPropagation}>
          <button
            type="button"
            className="iconBtn"
            title="Change color"
            onClick={cycleColor}
          >
            🎨
          </button>

          <button
            type="button"
            className="iconBtn"
            title={editing ? "Stop editing" : "Edit text"}
            onClick={() => setEditing((v) => !v)}
          >
            ✍️
          </button>
        </div>
      </div>

      <div
        className="noteBody"
        onDoubleClick={() => setEditing(true)}
        onPointerDown={stopPropagation}
      >
        <textarea
          className="textarea"
          value={note.text}
          placeholder="Type here…"
          readOnly={!editing}
          onChange={(e) => onTextChange(note.id, e.target.value)}
        />
      </div>

      <div
        className="resizeHandle"
        title="Resize"
        onPointerDown={(e) => {
          stopPropagation(e);
          startDrag(e, "resize");
        }}
      />
    </div>
  );
});
