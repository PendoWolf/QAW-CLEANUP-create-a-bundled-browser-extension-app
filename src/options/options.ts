import { clearNotes, deleteNote, listNotes, shortUrl } from "../shared/notes-store";
import { trackEvent } from "../shared/pendo-track";

const SETTINGS_KEY = "showBanner";

const searchInput = document.querySelector<HTMLInputElement>("#search-notes")!;
const notesTable = document.querySelector<HTMLTableSectionElement>("#notes-table")!;
const showBanner = document.querySelector<HTMLInputElement>("#show-banner")!;
const clearButton = document.querySelector<HTMLButtonElement>("#clear-notes")!;
const status = document.querySelector<HTMLParagraphElement>("#status")!;

async function renderNotes(): Promise<void> {
  const query = searchInput.value.trim().toLowerCase();
  const notes = (await listNotes()).filter(
    (note) =>
      !query ||
      note.url.toLowerCase().includes(query) ||
      note.text.toLowerCase().includes(query),
  );
  notesTable.replaceChildren(
    ...notes.map((note) => {
      const row = document.createElement("tr");
      const page = document.createElement("td");
      page.textContent = shortUrl(note.url);
      const text = document.createElement("td");
      text.textContent = note.text;
      const saved = document.createElement("td");
      saved.textContent = new Date(note.savedAt).toLocaleString();
      const actions = document.createElement("td");
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Delete";
      remove.addEventListener("click", async () => {
        await deleteNote(note.url);
        // Track Event: one note was removed from the All notes table.
        trackEvent("Note deleted from the list", {
          note_length: note.text.length,
          search_active: query.length > 0,
        });
        await chrome.runtime.sendMessage({ type: "notes-changed" });
        await renderNotes();
      });
      actions.append(remove);
      row.append(page, text, saved, actions);
      return row;
    }),
  );
}

async function load(): Promise<void> {
  const stored = await chrome.storage.sync.get(SETTINGS_KEY);
  showBanner.checked = stored[SETTINGS_KEY] !== false;
  await renderNotes();
}

searchInput.addEventListener("input", () => void renderNotes());

showBanner.addEventListener("change", async () => {
  await chrome.storage.sync.set({ [SETTINGS_KEY]: showBanner.checked });
  // Track Event: the banner preference is now stored.
  trackEvent("Banner setting saved", { banner_enabled: showBanner.checked });
  status.textContent = showBanner.checked ? "Banner turned on." : "Banner turned off.";
});

clearButton.addEventListener("click", async () => {
  if (!confirm("Delete every note?")) return;
  const deletedCount = (await listNotes()).length;
  await clearNotes();
  // Track Event: every note was cleared after the confirmation.
  trackEvent("All notes deleted", { notes_deleted: deletedCount });
  await chrome.runtime.sendMessage({ type: "notes-changed" });
  status.textContent = "All notes deleted.";
  await renderNotes();
});

void load();
