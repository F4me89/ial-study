import { sha256 as sha256Bytes } from "@noble/hashes/sha2.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";

// These run both in Node and in the browser (the iPad-only version), so they use the Web Crypto
// global and a pure-JavaScript SHA-256 instead of node:crypto.

export const newId = () => globalThis.crypto.randomUUID();

export const sha256 = (data: string | Uint8Array) => bytesToHex(sha256Bytes(typeof data === "string" ? utf8ToBytes(data) : data));

export function randomToken(bytes = 32): string {
  const b = globalThis.crypto.getRandomValues(new Uint8Array(bytes));
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
