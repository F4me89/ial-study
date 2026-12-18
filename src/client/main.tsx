import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource-variable/inter";
import "katex/dist/katex.min.css";
import "./styles/app.css";
import { App } from "./App";
import { ApiError } from "./lib/api";
import { LOCAL } from "./lib/mode";

// In the iPad-only build the app's server runs in this page, so requests never wait for a network.
const networkMode = LOCAL ? "always" : "offlineFirst";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode,
      staleTime: 15_000,
      retry: (count, err) => count < 2 && !(err instanceof ApiError && err.status >= 400 && err.status < 500),
    },
    mutations: { networkMode },
  },
});

const root = createRoot(document.getElementById("root")!);

function render() {
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>,
  );
}

function bootFailed(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  root.render(
    <div className="p-8">
      <h1 className="text-xl font-semibold">IAL Study could not open its data</h1>
      <p className="mt-2 max-w-xl text-sm text-slate-600">{message}</p>
      <p className="mt-2 max-w-xl text-sm text-slate-600">Nothing has been deleted. Close the app completely and open it again. If this keeps happening, restore your latest backup file in Settings.</p>
      <button type="button" className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white" onClick={() => location.reload()}>
        Try again
      </button>
    </div>,
  );
}

function booting(message: string) {
  flushSync(() =>
    root.render(
      <div className="flex min-h-dvh items-center justify-center p-8">
        <p className="max-w-md text-center text-sm text-slate-600" role="status">
          {message}
        </p>
      </div>,
    ),
  );
}

if (LOCAL) {
  booting("Opening IAL Study");
  import("../local/boot")
    .then((m) => m.bootLocal(booting))
    .then(render, bootFailed);
} else render();
