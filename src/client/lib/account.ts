import { api } from "./api";

// What this device remembers about the account, kept in localStorage.
//
// The last account signed in: with no connection the server cannot confirm the session, so the
// app opens for this account and works from the copies saved on the device.
//
// A sign-out the server has not confirmed: signing out has to reach the server to end the session
// there. Without a connection the device forgets the account at once and keeps the sign-out. It is
// sent the next time the server is reachable, before the session is checked or a new sign-in is
// made, so the old session cannot sign the device back in.

const LAST_USER_KEY = "ial.lastUser";
const PENDING_SIGN_OUT_KEY = "ial.pendingSignOut";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private browsing can refuse storage; the app then needs the server to open.
  }
}

export const rememberedUser = () => read(LAST_USER_KEY);

export const rememberUser = (username: string | null) => write(LAST_USER_KEY, username);

export const hasPendingSignOut = () => read(PENDING_SIGN_OUT_KEY) === "1";

/** Signs out. Never throws: if the server does not confirm, the sign-out is kept and sent later. */
export async function signOut(): Promise<void> {
  try {
    await api.post("/api/auth/logout");
    write(PENDING_SIGN_OUT_KEY, null);
  } catch {
    write(PENDING_SIGN_OUT_KEY, "1");
  }
  rememberUser(null);
}

/** Sends a sign-out the server has not confirmed yet. Throws while the server cannot be reached. */
export async function sendPendingSignOut(): Promise<void> {
  if (!hasPendingSignOut()) return;
  await api.post("/api/auth/logout");
  write(PENDING_SIGN_OUT_KEY, null);
}
