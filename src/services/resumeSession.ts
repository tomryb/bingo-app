const KEY = "bingo:session";

export interface StoredSession {
  roomId: string;
  token: string;
}

function valid(value: unknown): value is StoredSession {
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
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (valid(parsed)) return parsed;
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
