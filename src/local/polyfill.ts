import { Buffer } from "buffer";

// The server code uses Node's Buffer. In the browser it comes from the "buffer" package.
const g = globalThis as unknown as { Buffer?: typeof Buffer };
g.Buffer ??= Buffer;
