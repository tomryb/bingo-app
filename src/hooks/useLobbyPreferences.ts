import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { DEFAULT_SETTINGS } from "../data/occasionIds";
import { UI } from "../data/uiTexts";
import {
  availableSizes,
  isOccasionId,
  isTextSource,
} from "../shared/textPools";
import type { BoardSize } from "../types/bingo";
import type { OccasionId, RoomSettings, TextSource } from "../types/occasion";
import { parsePagePath } from "../utils/pagePath";

function readStored() {
  try {
    return {
      size: sessionStorage.getItem("bingo:size"),
      roomId: sessionStorage.getItem("bingo:roomId"),
      userName: sessionStorage.getItem("bingo:userName"),
      occasion: sessionStorage.getItem("bingo:occasion"),
      source: sessionStorage.getItem("bingo:source"),
      confirmed: sessionStorage.getItem("bingo:occasionConfirmed") === "1",
      failed: false,
    };
  } catch (error) {
    console.warn("Could not read bingo preferences", error);
    return {
      size: null,
      roomId: null,
      userName: null,
      occasion: null,
      source: null,
      confirmed: false,
      failed: true,
    };
  }
}

export function useLobbyPreferences() {
  const [stored] = useState(readStored);
  const [urlPage] = useState(() => parsePagePath(window.location.pathname));
  const urlRoom = urlPage?.roomId ?? null;
  const invalidStored =
    (stored.occasion !== null && !isOccasionId(stored.occasion)) ||
    (stored.source !== null && !isTextSource(stored.source));
  // An occasion in the address (a shared link) wins over the stored choice.
  const [occasion, setOccasion] = useState<OccasionId>(
    urlPage?.occasion ??
      (isOccasionId(stored.occasion)
        ? stored.occasion
        : DEFAULT_SETTINGS.occasion),
  );
  const [source, setSource] = useState<TextSource>(
    isTextSource(stored.source) ? stored.source : DEFAULT_SETTINGS.source,
  );
  // A shared room link skips the occasion screen: the room sets the settings.
  const [confirmed, setConfirmed] = useState(
    urlRoom !== null || (stored.confirmed && !invalidStored),
  );
  const settings = useMemo<RoomSettings>(
    () => ({ occasion, source }),
    [occasion, source],
  );
  const [requestedSize, setSize] = useState<BoardSize>(() => {
    const value = Number(stored.size ?? 5);
    return value === 3 || value === 4 || value === 5 ? value : 5;
  });
  const sizes = availableSizes(settings);
  const size = sizes.includes(requestedSize)
    ? requestedSize
    : (sizes[sizes.length - 1] ?? 3);
  const [roomId, setRoomId] = useState(() => urlRoom ?? stored.roomId ?? "");
  const [userName, setUserName] = useState(() => stored.userName ?? "");
  const [storageFailed, setStorageFailed] = useState(stored.failed);

  const confirm = useCallback(() => setConfirmed(true), []);
  const changeOccasion = useCallback(() => setConfirmed(false), []);
  const adoptSettings = useCallback((next: RoomSettings) => {
    setOccasion(next.occasion);
    setSource(next.source);
  }, []);

  useEffect(() => {
    if (invalidStored) toast.error(UI.invalidPreferences, { id: "bad-prefs" });
  }, [invalidStored]);

  useEffect(() => {
    if (storageFailed) {
      toast.error(UI.storageUnavailable, { id: "storage-unavailable" });
      return;
    }
    try {
      sessionStorage.setItem("bingo:roomId", roomId);
      sessionStorage.setItem("bingo:userName", userName);
      sessionStorage.setItem("bingo:size", String(requestedSize));
      sessionStorage.setItem("bingo:occasion", occasion);
      sessionStorage.setItem("bingo:source", source);
      sessionStorage.setItem("bingo:occasionConfirmed", confirmed ? "1" : "0");
      sessionStorage.removeItem("bingo:verbForm");
    } catch (error) {
      console.warn("Could not save bingo preferences", error);
      setStorageFailed(true);
      toast.error(UI.storageUnavailable, { id: "storage-unavailable" });
    }
  }, [
    roomId,
    userName,
    requestedSize,
    occasion,
    source,
    confirmed,
    storageFailed,
  ]);

  return {
    size,
    setSize,
    roomId,
    setRoomId,
    userName,
    setUserName,
    occasion,
    setOccasion,
    source,
    setSource,
    settings,
    sizes,
    confirmed,
    confirm,
    changeOccasion,
    adoptSettings,
  };
}
