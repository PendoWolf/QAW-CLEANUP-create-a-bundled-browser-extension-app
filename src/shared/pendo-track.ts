/** Property values a Pendo Track Event accepts. */
type TrackProperties = Record<string, string | number | boolean>;

type PendoAgent = {
  track: (eventName: string, properties?: TrackProperties) => void;
};

/**
 * Sends a Pendo Track Event from an extension page (popup or options).
 *
 * The bundled Pendo agent sets `window.pendo` only after it finishes
 * initializing, so the call is skipped when the agent isn't there yet.
 * A tracking failure never breaks the note action that triggered it.
 */
export function trackEvent(eventName: string, properties?: TrackProperties): void {
  try {
    (window as Window & { pendo?: PendoAgent }).pendo?.track(eventName, properties);
  } catch (trackError) {
    console.warn("Pendo track event failed", trackError);
  }
}
