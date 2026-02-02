import React from "react";
import { AppState, NoteColor, Rect } from "../state/types";
import { Note } from "./Note";

export function Board(props: {
  notes: AppState;
  boardRef: React.RefObject<HTMLDivElement | null>;
  onInteractionStart: (id: string) => void;
  onRectChange: (id: string, rect: Rect) => void;
  onInteractionEnd: (id: string, rect: Rect) => void;
  onTextChange: (id: string, text: string) => void;
  onColorChange: (id: string, color: NoteColor) => void;
}): JSX.Element {
  const { notes, boardRef } = props;

  return (
    <>
      {notes.ids.map((id) => {
        const n = notes.notesById[id];
        if (!n) return null;
        return (
          <Note
            key={n.id}
            note={n}
            boardRef={boardRef}
            onInteractionStart={props.onInteractionStart}
            onRectChange={props.onRectChange}
            onInteractionEnd={props.onInteractionEnd}
            onTextChange={props.onTextChange}
            onColorChange={props.onColorChange}
          />
        );
      })}
    </>
  );
}
