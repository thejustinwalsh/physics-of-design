// A mounted probe must see the same faces as the first visible title.
// Failed faces leave the browser fallback usable.
export function loadType(doc: Document) {
  return Promise.allSettled(Array.from(doc.fonts, (face) => face.load()));
}
