export type NoteColor = "lemon" | "mint" | "sky" | "rose" | "sand";

export type Rect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type NoteModel = {
  id: string;
  rect: Rect;
  text: string;
  color: NoteColor;
  z: number;
  createdAt: number;
};

export type AppState = {
  notesById: Record<string, NoteModel>;
  ids: string[];
};

export type AddNotePayload = {
  rect: Rect;
  color: NoteColor;
  z: number;
};

export type Action =
  | { type: "SET_ALL"; payload: AppState }
  | { type: "ADD_NOTE"; payload: AddNotePayload }
  | { type: "UPDATE_RECT"; payload: { id: string; rect: Rect } }
  | { type: "UPDATE_TEXT"; payload: { id: string; text: string } }
  | { type: "UPDATE_COLOR"; payload: { id: string; color: NoteColor } }
  | { type: "BRING_TO_FRONT"; payload: { id: string; z: number } }
  | { type: "REMOVE_NOTE"; payload: { id: string } }
  | { type: "MERGE_REMOTE"; payload: { id: string } };

