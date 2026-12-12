import { deleteNote, findNote, listNotes, saveNote, shortUrl } from "../shared/notes-store";
import { trackEvent } from "../shared/pendo-track";

const currentPage = document.querySelector<HTMLParagraphElement>("#current-page")!;
const noteText = document.querySelector<HTMLTextAreaElement>("#note-text")!;
const saveButton = document.querySelector<HTMLButtonElement>("#save-note")!;
const deleteButton = document.querySelector<HTMLButtonElement>("#delete-note")!;
const status = document.querySelector<HTMLParagraphElement>("#status")!;
const recentNotes = document.querySelector<HTMLUListElement>("#recent-notes")!;
const openOptions = document.querySelector<HTMLButtonElement>("#open-options")!;

let activeTab: chrome.tabs.Tab | undefined;

async function renderRecentNotes(): Promise<void> {
  const notes = (await listNotes()).slice(0, 5);
  recentNotes.replaceChildren(
    ...notes.map((note) => {
      const item = document.createElement("li");
      item.textContent = `${shortUrl(note.url)}: ${note.text}`;
      return item;
    }),
  );
  if (notes.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No notes yet.";
    recentNotes.append(empty);
  }
}

async function load(): Promise<void> {
  [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!activeTab?.url) {
    currentPage.textContent = "This tab can't have a note.";
    saveButton.disabled = true;
    deleteButton.disabled = true;
    return;
  }
  currentPage.textContent = shortUrl(activeTab.url);
  noteText.value = (await findNote(activeTab.url))?.text ?? "";
  await renderRecentNotes();
}

saveButton.addEventListener("click", async () => {
  if (!activeTab?.url) return;
  const text = noteText.value.trim();
  if (!text) {
    status.textContent = "Write something first.";
    return;
  }
  const existingNote = await findNote(activeTab.url);
  await saveNote({
    url: activeTab.url,
    title: activeTab.title ?? activeTab.url,
    text,
    savedAt: Date.now(),
  });
  // Track Event: the note for the current tab is now stored.
  trackEvent("Note saved", {
    note_length: text.length,
    is_new_note: !existingNote,
  });
  status.textContent = "Note saved.";
  await chrome.runtime.sendMessage({ type: "notes-changed" });
  await renderRecentNotes();
});

deleteButton.addEventListener("click", async () => {
  if (!activeTab?.url) return;
  const existingNote = await findNote(activeTab.url);
  await deleteNote(activeTab.url);
  if (existingNote) {
    // Track Event: a stored note for the current tab was removed.
    trackEvent("Current tab note deleted", {
      note_length: existingNote.text.length,
    });
  }
  noteText.value = "";
  status.textContent = "Note deleted.";
  await chrome.runtime.sendMessage({ type: "notes-changed" });
  await renderRecentNotes();
});

openOptions.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

void load();
