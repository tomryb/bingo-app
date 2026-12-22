const KEY = "bingo:session";

export interface StoredSession {
  roomId: string;
  token: string;
}

function isStoredSession(value: unknown): value is StoredSession {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as StoredSession).roomId === "string" &&
    typeof (value as StoredSession).token === "string"
  );
}

export function readStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return null;
    const value: unknown = JSON.parse(raw);
    if (isStoredSession(value)) return value;
    localStorage.removeItem(KEY);
  } catch (error) {
    console.warn("Could not read the bingo session", error);
  }
  return null;
}

export function writeStoredSession(session: StoredSession | null) {
  try {
    if (session) localStorage.setItem(KEY, JSON.stringify(session));
    else localStorage.removeItem(KEY);
  } catch (error) {
    console.warn("Could not save the bingo session", error);
  }
}
