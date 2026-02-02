# Sticky notes app (React + TypeScript)

## Features
- Create a note by clicking anywhere on the board (size and color are configured in the toolbar)
- Move notes by dragging the header
- Resize notes using the bottom-right handle
- Delete notes by dragging them onto the trash area
- Edit note text
- Bring notes to the front on interaction
- Multiple note colors
- Async mock REST API for loading/saving notes

## Requirements
- Node.js 18+ recommended

## To Run
```bash
npm install
npm run dev
```

## Build / Preview
```bash
npm run build
npm run preview
```

## Architecture Overview

This application consists of small React components and one main reducer to handle the state. All the notes data is stored in one place and passed down to components when it is needed. The notes are kept in a normalized structure so it is easy to update, move, or bring a note to front easily.

For user interaction, pointer events are used to move and resize the notes. Each drag or resize creates a short session that tracks the mouse movement. While dragging updates are throttled so the application remains working smoothly and does not re-render too much. Notes can move freely on the board and will only be deleted when dropped on the trash area.

Overall, the code is kept simple and extendable. The UI components handle the display, while the logic and state updates stay in the reducer. This makes the app easy to understand and easy to extend later if more features are needed in the application.
 