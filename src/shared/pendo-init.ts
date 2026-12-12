import { initialize, Replay, type PendoAgent } from "@pendo/web-sdk";

import { buildId } from "./pendo-build.js";

// Pendo is bundled with the extension rather than loaded from its CDN: Manifest V3
// extension pages can only run scripts packaged with the extension. Import this
// module from the entry script of each extension page (popup and options), never
// from the content script or the background service worker.

const VISITOR_ID_KEY = "pendoVisitorId";

/**
 * The extension has no signed-in user, so each install gets a random anonymous
 * visitor id, saved in chrome.storage.local and reused on every later page load.
 */
async function getVisitorId(): Promise<string> {
  const stored = await chrome.storage.local.get(VISITOR_ID_KEY);
  const saved: unknown = stored[VISITOR_ID_KEY];
  if (typeof saved === "string" && saved) return saved;
  const visitorId = crypto.randomUUID();
  await chrome.storage.local.set({ [VISITOR_ID_KEY]: visitorId });
  return visitorId;
}

async function startPendo(): Promise<PendoAgent> {
  const visitorId = await getVisitorId();
  return initialize({
    publicAppId: "9fc33b8a-2486-45bf-97a7-3772611e78a6",
    env: "io",
    buildId,
    visitor: {
      id: visitorId,
    },
    plugins: [Replay],
    // `pendo copy --dest=public` puts the SDK's static files in public/, which the
    // build copies to the root of the packaged extension, so the path is empty.
    // localOnly keeps the SDK from loading anything from outside the extension.
    assets: {
      host: chrome.runtime.getURL("").slice(0, -1),
      path: "",
      localOnly: true,
    },
  });
}

// A second initialize() in the same page (a hot reload, a second import path) would
// start a second agent, so the promise is kept on window and reused. A failed start
// clears it, so a later load can try again.
export const pendoReady: Promise<PendoAgent> =
  window.__pendoReady ||
  (window.__pendoReady = startPendo().catch((error: unknown) => {
    window.__pendoReady = undefined;
    throw error;
  }));

pendoReady.catch((error: unknown) => {
  console.warn("Pendo could not start.", error);
});
