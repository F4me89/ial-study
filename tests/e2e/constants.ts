export const PORT = Number(process.env.E2E_PORT ?? 4310);
export const BASE_URL = `http://127.0.0.1:${PORT}`;
export const STORAGE_STATE = `test-results/.auth/student-${PORT}.json`;
export const USERNAME = "student";
export const PASSWORD = "correct-horse-battery";
