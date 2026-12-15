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

// The token lets a player return after a connection loss. It lives in
// sessionStorage only, so it never outlives the tab.
export function readStoredSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw === null) return null;
    const value: unknown = JSON.parse(raw);
    if (isStoredSession(value)) return value;
    sessionStorage.removeItem(KEY);
  } catch (error) {
    console.warn("Could not read the bingo session", error);
  }
  return null;
}

export function writeStoredSession(session: StoredSession | null) {
  try {
    if (session) sessionStorage.setItem(KEY, JSON.stringify(session));
    else sessionStorage.removeItem(KEY);
  } catch (error) {
    console.warn("Could not save the bingo session", error);
  }
}
