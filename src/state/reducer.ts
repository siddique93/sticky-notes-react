import { Action, AppState, NoteModel } from "./types";
import { newId } from "../utils/ids";

export const initialState: AppState = {
  notesById: {},
  ids: [],
};

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_ALL": {
      return action.payload;
    }

    case "ADD_NOTE": {
      const id = newId();
      const now = Date.now();
      const note: NoteModel = {
        id,
        rect: action.payload.rect,
        text: "",
        color: action.payload.color,
        z: action.payload.z,
        createdAt: now,
      };
      return {
        notesById: { ...state.notesById, [id]: note },
        ids: [...state.ids, id],
      };
    }

    case "UPDATE_RECT": {
      const n = state.notesById[action.payload.id];
      if (!n) return state;
      return {
        ...state,
        notesById: {
          ...state.notesById,
          [n.id]: { ...n, rect: action.payload.rect },
        },
      };
    }

    case "UPDATE_TEXT": {
      const n = state.notesById[action.payload.id];
      if (!n) return state;
      if (n.text === action.payload.text) return state;
      return {
        ...state,
        notesById: {
          ...state.notesById,
          [n.id]: { ...n, text: action.payload.text },
        },
      };
    }

    case "UPDATE_COLOR": {
      const n = state.notesById[action.payload.id];
      if (!n) return state;
      return {
        ...state,
        notesById: {
          ...state.notesById,
          [n.id]: { ...n, color: action.payload.color },
        },
      };
    }

    case "BRING_TO_FRONT": {
      const n = state.notesById[action.payload.id];
      if (!n) return state;
      if (n.z === action.payload.z) return state;
      return {
        ...state,
        notesById: {
          ...state.notesById,
          [n.id]: { ...n, z: action.payload.z },
        },
      };
    }

    case "REMOVE_NOTE": {
      const { id } = action.payload;
      if (!state.notesById[id]) return state;
      const { [id]: _, ...rest } = state.notesById;
      return {
        notesById: rest,
        ids: state.ids.filter((x) => x !== id),
      };
    }

    default: {
      return state;
    }
  }
}
