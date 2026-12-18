import "./polyfill";
import wasmUrl from "sql.js/dist/sql-wasm-browser.wasm?url";
import fontUrl from "../../assets/fonts/DejaVuSans.ttf?url";
import { idbPersistence } from "./store";
import { interceptFetch, startLocalServer, type LocalServer } from "./server";

// Starts the iPad-only version's server inside the page, before the app renders.

let server: LocalServer | null = null;

export function localServer(): LocalServer {
  if (!server) throw new Error("The local server has not started.");
  return server;
}

export async function bootLocal(onStatus?: (message: string) => void): Promise<void> {
  if (typeof indexedDB === "undefined") throw new Error("This browser does not allow the app to store data. Private browsing blocks storage: open the app in a normal Safari tab.");
  // Ask the browser not to clear the app's storage when space runs low.
  void navigator.storage?.persist?.().catch(() => false);
  server = await startLocalServer({
    persistence: await idbPersistence(),
    kv: localStorage,
    wasmUrl,
    fontLoader: async () => new Uint8Array(await (await fetch(fontUrl)).arrayBuffer()),
    autosaveMs: 2000,
    onStatus,
  });
  interceptFetch(server);
  // Lets tests (and anything else) know the in-page server is answering.
  document.documentElement.dataset.localServer = "ready";
  // Save straight away when the app goes to the background, in case iPadOS closes it.
  const flush = () => void server?.save().catch((e) => console.error("Saving failed", e));
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush());
  window.addEventListener("pagehide", flush);
}
