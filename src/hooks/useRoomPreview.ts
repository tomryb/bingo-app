import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { UI } from "../data/uiTexts";
import { normalizeRoomId } from "../shared/roomId";
import { socket } from "../socket";
import type { RoomInfo } from "../types/bingo";

export function useRoomPreview(roomId: string, enabled: boolean) {
  const [info, setInfo] = useState<RoomInfo | null>(null);
  const [failedRoom, setFailedRoom] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const normalizedRoomId = normalizeRoomId(roomId);
  const [lookupRoomId, setLookupRoomId] = useState(normalizedRoomId);

  useEffect(() => {
    if (!normalizedRoomId) {
      setLookupRoomId("");
      return;
    }

    const timer = window.setTimeout(
      () => setLookupRoomId(normalizedRoomId),
      400,
    );
    return () => window.clearTimeout(timer);
  }, [normalizedRoomId]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt intentionally restarts the subscription when the user retries.
  useEffect(() => {
    if (!enabled || !lookupRoomId) return;
    let active = true;
    const onRoomInfo = (next: RoomInfo) => {
      if (active && next.roomId === lookupRoomId) {
        setInfo(next);
        setFailedRoom(null);
      }
    };
    socket.on("room-info", onRoomInfo);
    socket
      .timeout(5000)
      .emit(
        "watch-room",
        { roomId: lookupRoomId },
        (error: Error | null, next: RoomInfo) => {
          if (!active) return;
          if (error) {
            setFailedRoom(lookupRoomId);
            setInfo(null);
            toast.error(UI.lookupError);
            return;
          }
          onRoomInfo(next);
        },
      );
    return () => {
      active = false;
      socket.off("room-info", onRoomInfo);
      socket.emit("unwatch-room");
    };
  }, [enabled, lookupRoomId, attempt]);

  return {
    info: enabled && info?.roomId === normalizedRoomId ? info : null,
    failed: failedRoom === normalizedRoomId,
    lookupNow: () => setLookupRoomId(normalizedRoomId),
    retry: () => setAttempt((value) => value + 1),
  };
}
