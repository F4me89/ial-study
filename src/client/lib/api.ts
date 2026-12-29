// Thin wrapper around fetch for the app's own API. Every state-changing request carries the
// x-ial-client header, which the server requires (a cross-site form cannot set it).

import { LOCAL } from "./mode";

export const CLIENT_HEADER = "x-ial-client";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** True when the server could not be reached at all. */
  get isNetwork() {
    return this.status === 0;
  }
}

/** The iPad-only version has no server to reach, so there the problem is in the app itself. */
function unanswered(err: unknown, message: string) {
  return new ApiError(0, LOCAL ? `The app could not do this (${err instanceof Error ? err.message : String(err)}). Close the app, open it again and retry.` : message, "network");
}

let unauthorizedHandler: (() => void) | null = null;

/** Called when any request returns 401, so the app can show the sign-in screen. */
export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler;
}

async function request<T>(method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const headers: Record<string, string> = {};
  if (method !== "GET") headers[CLIENT_HEADER] = "1";
  let payload: BodyInit | undefined;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) {
    headers["content-type"] = "application/json";
    payload = JSON.stringify(body);
  }
  let res: Response;
  try {
    res = await fetch(path, { method, headers, body: payload, credentials: "same-origin", signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw unanswered(err, "Cannot reach the server. Check your connection; your work on this device is kept.");
  }
  if (res.status === 401 && !path.startsWith("/api/auth/")) unauthorizedHandler?.();
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const obj = (data && typeof data === "object" ? data : {}) as { error?: string; message?: string; code?: string };
    throw new ApiError(res.status, obj.error ?? obj.message ?? `Request failed (${res.status}).`, obj.code);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string, signal?: AbortSignal) => request<T>("GET", path, undefined, signal),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body ?? {}),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
  del: <T = { ok: true }>(path: string) => request<T>("DELETE", path),
  upload: <T>(path: string, form: FormData) => request<T>("POST", path, form),
};

/** Builds a query string from defined, non-empty values. */
export function qs(params: Record<string, string | number | boolean | null | undefined | string[]>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v)) {
      if (v.length) sp.set(k, v.join(","));
    } else sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return String(err);
}

export async function uploadFile(file: Blob, name: string): Promise<{ id: string; mime: string; size: number; pageCount: number | null }> {
  const form = new FormData();
  form.append("file", file, name);
  return api.upload("/api/files", form);
}

export interface SseHandlers {
  onEvent: (event: string, data: unknown) => void;
}

/**
 * POSTs JSON and reads a server-sent event stream from the response. Errors raised before the
 * stream starts come back as JSON and are thrown as ApiError.
 */
export async function postSse(path: string, body: unknown, handlers: SseHandlers, signal?: AbortSignal): Promise<void> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json", [CLIENT_HEADER]: "1", accept: "text/event-stream" },
      body: JSON.stringify(body),
      credentials: "same-origin",
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw unanswered(err, "Cannot reach the server. Check your connection.");
  }
  if (res.status === 401) unauthorizedHandler?.();
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.includes("text/event-stream") || !res.body) {
    let data: { error?: string; code?: string } = {};
    try {
      data = await res.json();
    } catch {
      // not JSON
    }
    throw new ApiError(res.status, data.error ?? `Request failed (${res.status}).`, data.code);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buffer.indexOf("\n\n")) >= 0) {
      const chunk = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      let event = "message";
      const dataLines: string[] = [];
      for (const line of chunk.split("\n")) {
        if (line.startsWith(":")) continue;
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
      }
      if (!dataLines.length) continue;
      let data: unknown = dataLines.join("\n");
      try {
        data = JSON.parse(data as string);
      } catch {
        // plain text
      }
      handlers.onEvent(event, data);
    }
  }
}
