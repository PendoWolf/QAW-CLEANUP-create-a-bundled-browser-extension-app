// Minimal types for @pendo/web-sdk, which does not ship its own.

declare module "@pendo/web-sdk" {
  /** An optional SDK feature, passed to initialize() in `plugins`. */
  export type PendoPlugin = object | (() => object);

  export type PendoMetadata = {
    id: string;
    [field: string]: unknown;
  };

  export type PendoInitializeOptions = {
    publicAppId: string;
    env: "io" | "eu" | "jpn" | "us1" | "au" | "gov";
    visitor?: PendoMetadata;
    account?: PendoMetadata;
    plugins?: PendoPlugin[];
    assets?: {
      host: string;
      path: string;
      localOnly?: boolean;
    };
    buildId?: string;
    [option: string]: unknown;
  };

  /** The agent initialize() resolves to. It is also set on `window.pendo`. */
  export interface PendoAgent {
    track(name: string, properties?: Record<string, unknown>): void;
    identify(options: { visitor?: PendoMetadata; account?: PendoMetadata }): void;
    updateOptions(options: { visitor?: PendoMetadata; account?: PendoMetadata }): void;
  }

  export function initialize(options: PendoInitializeOptions): Promise<PendoAgent>;

  export const Replay: PendoPlugin;
  export const TextCapture: PendoPlugin;
  export const Feedback: PendoPlugin;
  export const GuideMarkdown: PendoPlugin;
  export const VocPortal: PendoPlugin;
  export const ConsoleCapture: PendoPlugin;
  export const NetworkCapture: PendoPlugin;
}

interface Window {
  /** The single Pendo start for this page. See src/shared/pendo-init.ts. */
  __pendoReady?: Promise<import("@pendo/web-sdk").PendoAgent>;
  pendo?: import("@pendo/web-sdk").PendoAgent;
}
