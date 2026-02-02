import React, { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Board } from "./components/Board";
import { Toolbar, ToolbarDraft } from "./components/Toolbar";
import { TrashZone } from "./components/TrashZone";
import { appReducer, initialState } from "./state/reducer";
import { hydrateState, persistState } from "./state/persistence";
import { mockApi } from "./state/mockApi";
import { NoteColor, NoteModel, Rect } from "./state/types";
import { clamp } from "./utils/clamp";

export function App(): JSX.Element {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const [draft, setDraft] = useState<ToolbarDraft>({
    width: 220,
    height: 180,
    color: "lemon",
  });

  const [placeMode, setPlaceMode] = useState(true);
  const [dragOverTrash, setDragOverTrash] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const trashRef = useRef<HTMLDivElement | null>(null);

  // bring current active note over others
  const maxZ = useMemo(() => {
    let z = 0;
    for (const id of state.ids) {
      z = Math.max(z, state.notesById[id]?.z ?? 0);
    }
    return z;
  }, [state]);

  // restore the local state, than merge async API notes
  useEffect(() => {
    const hydrated = hydrateState();
    if (hydrated) {
      dispatch({ type: "SET_ALL", payload: hydrated });
    }

    let cancelled = false;

    mockApi.fetchNotes().then((remote) => {
      if (cancelled) return;

      const merged: Record<string, NoteModel> = {
        ...(hydrated?.notesById ?? {}),
      };
      const ids = new Set(hydrated?.ids ?? []);

      for (const note of remote) {
        if (!merged[note.id]) {
          merged[note.id] = note;
          ids.add(note.id);
        }
      }

      dispatch({
        type: "SET_ALL",
        payload: { notesById: merged, ids: Array.from(ids) },
      });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // persist changes 
  useEffect(() => {
    persistState(state);
    void mockApi.saveNotes(Object.values(state.notesById));
  }, [state]);

  const getBoardRect = (): DOMRect | null =>
    boardRef.current?.getBoundingClientRect() ?? null;

  const getTrashRect = (): DOMRect | null =>
    trashRef.current?.getBoundingClientRect() ?? null;

  const toBoardPoint = (x: number, y: number) => {
    const b = getBoardRect();
    if (!b) return null;
    return { x: x - b.left, y: y - b.top };
  };

  // check if note can be deleted by counting overlap area
  const isRectOverTrash = (noteRect: Rect): boolean => {
    const b = getBoardRect();
    const t = getTrashRect();
    if (!b || !t) return false;

    const trash: Rect = {
      x: t.left - b.left,
      y: t.top - b.top,
      w: t.width,
      h: t.height,
    };

    const ix =
      Math.max(
        0,
        Math.min(noteRect.x + noteRect.w, trash.x + trash.w) -
          Math.max(noteRect.x, trash.x)
      );
    const iy =
      Math.max(
        0,
        Math.min(noteRect.y + noteRect.h, trash.y + trash.h) -
          Math.max(noteRect.y, trash.y)
      );

    const intersection = ix * iy;
    const area = noteRect.w * noteRect.h;

    return area > 0 && intersection / area >= 0.18;
  };

  const addNoteAt = (x: number, y: number): void => {
    const b = getBoardRect();
    if (!b) return;

    const w = clamp(draft.width, 120, 520);
    const h = clamp(draft.height, 90, 420);

    dispatch({
      type: "ADD_NOTE",
      payload: {
        rect: {
          x: clamp(x, 0, b.width - w),
          y: clamp(y, 0, b.height - h),
          w,
          h,
        },
        color: draft.color,
        z: maxZ + 1,
      },
    });
  };

  const onBoardPointerDown = (e: React.PointerEvent): void => {
    if (!placeMode || e.button !== 0) return;

    const target = e.target as HTMLElement;
    if (target.closest("textarea, input, button")) return;

    const p = toBoardPoint(e.clientX, e.clientY);
    if (p) addNoteAt(p.x, p.y);
  };

  const onInteractionStart = (id: string): void => {
    setDragOverTrash(false);
    dispatch({
      type: "BRING_TO_FRONT",
      payload: { id, z: maxZ + 1 },
    });
  };

  const onRectChange = (id: string, rect: Rect): void => {
    setDragOverTrash(isRectOverTrash(rect));
    dispatch({ type: "UPDATE_RECT", payload: { id, rect } });
  };

  // delete note when dropped on trash
  const onInteractionEnd = (id: string, rect: Rect): void => {
    const overTrash = isRectOverTrash(rect);
    setDragOverTrash(false);

    if (overTrash) {
      dispatch({ type: "REMOVE_NOTE", payload: { id } });
      return;
    }

    const b = getBoardRect();
    const t = getTrashRect();
    if (!b || !t) return;

    const trash: Rect = {
      x: t.left - b.left,
      y: t.top - b.top,
      w: t.width,
      h: t.height,
    };

    const intersects =
      rect.x + rect.w > trash.x &&
      rect.x < trash.x + trash.w &&
      rect.y + rect.h > trash.y &&
      rect.y < trash.y + trash.h;

    if (intersects) {
      dispatch({
        type: "UPDATE_RECT",
        payload: {
          id,
          rect: {
            ...rect,
            x: clamp(rect.x - 24, 0, b.width - rect.w),
          },
        },
      });
    }
  };

  return (
    <div className="app">
      <div className="toolbar">
        <Toolbar
          draft={draft}
          setDraft={setDraft}
          placeMode={placeMode}
          setPlaceMode={setPlaceMode}
          noteCount={state.ids.length}
        />
      </div>

      <div className="boardWrap">
        <div
          ref={boardRef}
          className={`board ${placeMode ? "placeMode" : ""}`}
          onPointerDown={onBoardPointerDown}
        >
          {placeMode && (
            <div className="hint">
              Click here to create a note ({draft.width}×{draft.height})
            </div>
          )}

          <Board
            notes={state}
            boardRef={boardRef}
            onInteractionStart={onInteractionStart}
            onRectChange={onRectChange}
            onInteractionEnd={onInteractionEnd}
            onTextChange={(id, text) =>
              dispatch({ type: "UPDATE_TEXT", payload: { id, text } })
            }
            onColorChange={(id, color) =>
              dispatch({ type: "UPDATE_COLOR", payload: { id, color } })
            }
          />

          <TrashZone ref={trashRef} hot={dragOverTrash} />
        </div>
      </div>
    </div>
  );
}
