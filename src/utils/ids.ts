export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return (crypto as Crypto).randomUUID();
  }
  const r = () => Math.floor(Math.random() * 1e9).toString(16).padStart(8, "0");
  return `note-${r()}-${r()}`;
}
