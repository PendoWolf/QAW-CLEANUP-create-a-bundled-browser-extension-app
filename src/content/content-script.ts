// Runs on every web page. When the page has a saved note, and the banner
// setting is on, it shows the note in a small banner the user can dismiss.
// Content scripts are classic scripts, so this file imports nothing shared
// with the extension pages: it asks the service worker for the note instead.

const BANNER_ID = "qaw-tab-notes-banner";

async function showNoteBanner(): Promise<void> {
  const { showBanner } = await chrome.storage.sync.get("showBanner");
  if (showBanner === false) return;

  const response = await chrome.runtime.sendMessage({
    type: "find-note",
    url: location.href,
  });
  const text: string | undefined = response?.note?.text;
  if (!text || document.getElementById(BANNER_ID)) return;

  const banner = document.createElement("div");
  banner.id = BANNER_ID;
  banner.setAttribute("role", "note");
  banner.style.cssText =
    "position:fixed;bottom:16px;right:16px;z-index:2147483647;max-width:280px;" +
    "padding:10px 12px;border-radius:6px;background:#1f2933;color:#fff;" +
    "font:13px/1.4 system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.25)";
  banner.textContent = `Your note: ${text}`;

  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.textContent = "Dismiss";
  dismiss.style.cssText =
    "margin-left:8px;border:0;background:none;color:#93c5fd;cursor:pointer;font:inherit";
  dismiss.addEventListener("click", () => banner.remove());
  banner.append(dismiss);

  document.body.append(banner);
}

void showNoteBanner();
