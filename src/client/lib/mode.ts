/** True in the iPad-only build, where the app's server runs inside this page. */
export const LOCAL = import.meta.env.VITE_LOCAL === "1";

/** Where the app's data lives, for messages. */
export const DATA_HOME = LOCAL ? "this iPad" : "the server";
