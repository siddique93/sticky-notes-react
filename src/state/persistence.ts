import { AppState, NoteModel } from "./types";

const KEY = "sticky-notes:v1";

type Persisted = {
  notes: NoteModel[];
};

function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function isString(v: unknown): v is string {
  return typeof v === "string";
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

export function hydrateState(): AppState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed) || !Array.isArray(parsed.notes)) return null;

    const notesById: Record<string, NoteModel> = {};
    const ids: string[] = [];

    for (const item of parsed.notes) {
      if (!isObject(item)) continue;
      if (!isString(item.id)) continue;
      if (!isObject(item.rect)) continue;

      const rect = item.rect as Record<string, unknown>;
      if (!isFiniteNumber(rect.x) || !isFiniteNumber(rect.y) || !isFiniteNumber(rect.w) || !isFiniteNumber(rect.h)) continue;

      if (!isString(item.color)) continue;
      if (!isString(item.text)) continue;
      if (!isFiniteNumber(item.z)) continue;
      if (!isFiniteNumber(item.createdAt)) continue;

      const note: NoteModel = {
        id: item.id,
        rect: { x: rect.x, y: rect.y, w: rect.w, h: rect.h },
        color: item.color as NoteModel["color"],
        text: item.text,
        z: item.z,
        createdAt: item.createdAt,
      };

      notesById[note.id] = note;
      ids.push(note.id);
    }

    return { notesById, ids };
  } catch {
    return null;
  }
}

export function persistState(state: AppState): void {
  try {
    const payload: Persisted = { notes: Object.values(state.notesById) };
    localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    // ignore if it doesnt store
  }
}
