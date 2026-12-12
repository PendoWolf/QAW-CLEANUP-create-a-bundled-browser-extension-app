/** One saved note, keyed by the page URL it was written for. */
export type TabNote = {
  url: string;
  title: string;
  text: string;
  savedAt: number;
};

const STORAGE_KEY = "tabNotes";

/** Every saved note, newest first. */
export async function listNotes(): Promise<TabNote[]> {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  const notes = (stored[STORAGE_KEY] ?? []) as TabNote[];
  return [...notes].sort((a, b) => b.savedAt - a.savedAt);
}

/** The note saved for `url`, if there is one. */
export async function findNote(url: string): Promise<TabNote | undefined> {
  return (await listNotes()).find((note) => note.url === url);
}

/** Saves `note`, replacing an earlier note for the same URL. */
export async function saveNote(note: TabNote): Promise<void> {
  const others = (await listNotes()).filter((saved) => saved.url !== note.url);
  await chrome.storage.local.set({ [STORAGE_KEY]: [note, ...others] });
}

/** Deletes the note saved for `url`. */
export async function deleteNote(url: string): Promise<void> {
  const remaining = (await listNotes()).filter((saved) => saved.url !== url);
  await chrome.storage.local.set({ [STORAGE_KEY]: remaining });
}

/** Deletes every saved note. */
export async function clearNotes(): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: [] });
}

/** Short, readable form of a URL for lists. */
export function shortUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname}${parsed.pathname === "/" ? "" : parsed.pathname}`;
  } catch {
    return url;
  }
}
