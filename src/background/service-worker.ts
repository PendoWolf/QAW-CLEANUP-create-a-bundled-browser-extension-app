import { findNote, listNotes } from "../shared/notes-store";

/** Shows the number of saved notes on the toolbar icon. */
async function updateBadge(): Promise<void> {
  const count = (await listNotes()).length;
  await chrome.action.setBadgeText({ text: count ? String(count) : "" });
  await chrome.action.setBadgeBackgroundColor({ color: "#2563eb" });
}

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason === chrome.runtime.OnInstalledReason.INSTALL) {
    await chrome.storage.sync.set({ showBanner: true });
    await chrome.runtime.openOptionsPage();
  }
  await updateBadge();
});

chrome.runtime.onStartup.addListener(() => void updateBadge());

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "notes-changed") {
    void updateBadge().then(() => sendResponse({ ok: true }));
    return true;
  }
  if (message?.type === "find-note" && typeof message.url === "string") {
    void findNote(message.url).then((note) => sendResponse({ note }));
    return true;
  }
  return false;
});
