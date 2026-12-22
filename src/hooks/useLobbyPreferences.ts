import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { UI } from "../data/uiTexts";
import { MAX_ROOM_NAME_LENGTH } from "../shared/limits";
import { availableSizes, isTextSource } from "../shared/textPools";
import type { BoardSize, TextSource } from "../types/bingo";

function roomFromPath(pathname: string): string | null {
  const match = /^\/([^/]+)(?:\/podsumowanie)?\/?$/.exec(pathname);
  if (!match) return null;

  try {
    const roomId = decodeURIComponent(match[1]);
    if (roomId.trim() && roomId.length <= MAX_ROOM_NAME_LENGTH) return roomId;
    console.warn("Invalid room name in URL");
  } catch (error) {
    console.warn("Could not decode room name from URL", error);
  }
  return null;
}

export function useLobbyPreferences() {
  const [stored] = useState(() => {
    try {
      return {
        size: sessionStorage.getItem("bingo:size"),
        roomId: sessionStorage.getItem("bingo:roomId"),
        userName: sessionStorage.getItem("bingo:userName"),
        source: sessionStorage.getItem("bingo:source"),
        failed: false,
      };
    } catch (error) {
      console.warn("Could not read bingo preferences", error);
      return {
        size: null,
        roomId: null,
        userName: null,
        source: null,
        failed: true,
      };
    }
  });
  const [source, setSource] = useState<TextSource>(
    isTextSource(stored.source) ? stored.source : "custom",
  );
  const sizes = availableSizes(source);
  const [requestedSize, setSize] = useState<BoardSize>(() => {
    const value = Number(stored.size ?? 5);
    return value === 3 || value === 4 || value === 5 ? value : 5;
  });
  const size = sizes.includes(requestedSize)
    ? requestedSize
    : (sizes[sizes.length - 1] ?? 3);
  const [roomId, setRoomId] = useState(
    () => roomFromPath(window.location.pathname) ?? stored.roomId ?? "",
  );
  const [userName, setUserName] = useState(() => stored.userName ?? "");
  const [storageFailed, setStorageFailed] = useState(stored.failed);

  useEffect(() => {
    if (storageFailed) {
      toast.error(UI.storageUnavailable, { id: "storage-unavailable" });
      return;
    }
    try {
      sessionStorage.setItem("bingo:roomId", roomId);
      sessionStorage.setItem("bingo:userName", userName);
      sessionStorage.setItem("bingo:size", String(requestedSize));
      sessionStorage.setItem("bingo:source", source);
      sessionStorage.removeItem("bingo:verbForm");
    } catch (error) {
      console.warn("Could not save bingo preferences", error);
      setStorageFailed(true);
      toast.error(UI.storageUnavailable, { id: "storage-unavailable" });
    }
  }, [roomId, userName, requestedSize, source, storageFailed]);

  return {
    size,
    sizes,
    source,
    setSource,
    setSize,
    roomId,
    setRoomId,
    userName,
    setUserName,
  };
}
