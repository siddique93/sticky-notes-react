import { NoteModel } from "./types";

const API_KEY = "sticky-notes:mock-api:v1";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockApi = {
  async fetchNotes(): Promise<NoteModel[]> {
    await delay(280);
    try {
      const raw = localStorage.getItem(API_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed as NoteModel[];
    } catch {
      return [];
    }
  },

  async saveNotes(notes: NoteModel[]): Promise<void> {
    await delay(180);
    try {
      localStorage.setItem(API_KEY, JSON.stringify(notes));
    } catch {
      // ignore if it doesnt save
    }
  },
};
