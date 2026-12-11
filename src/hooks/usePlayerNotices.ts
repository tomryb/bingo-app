import { type RefObject, useEffect } from "react";
import { toast } from "react-hot-toast";
import type { FeedbackKind } from "../data/notificationFeedback";
import { UI } from "../data/uiTexts";
import { playerMessage } from "../shared/playerMessage";
import { socket } from "../socket";
import type { BoardAssignment } from "../types/bingo";
import type { PlayerNotice } from "../types/socket";
import { activeIcons } from "../utils/occasion";

// Toasts (and the "win" signal for waiting players) about other players
// entering, leaving, losing the connection and returning.
export function usePlayerNotices(
  activeBoard: RefObject<BoardAssignment | null>,
  signal: (kind: FeedbackKind) => void,
) {
  useEffect(() => {
    const icons = () => activeIcons(activeBoard.current);
    const inActiveRoom = (event: { roomId: string }) =>
      event.roomId === activeBoard.current?.roomId;
    const onUserJoined = (player: PlayerNotice) => {
      if (inActiveRoom(player) && player.id !== socket.id) {
        toast(playerMessage(player.user, "join"), { icon: icons().join });
      }
    };
    const onUserLeft = (player: PlayerNotice) => {
      if (inActiveRoom(player) && player.id !== socket.id) {
        toast(playerMessage(player.user, "leave"), { icon: icons().leave });
      }
    };
    const onPlayerOffline = (
      notice: PlayerNotice & { graceSeconds: number },
    ) => {
      if (!inActiveRoom(notice)) return;
      toast(UI.playerOffline(notice.user, notice.graceSeconds), {
        id: `offline-${notice.id}`,
        icon: icons().offline,
      });
    };
    // The waiting players get the same signal as for a win.
    const onPlayerOfflineWarning = (
      notice: PlayerNotice & { remainingSeconds: number },
    ) => {
      if (!inActiveRoom(notice)) return;
      toast(UI.playerOfflineWarning(notice.user, notice.remainingSeconds), {
        id: `offline-${notice.id}`,
        icon: icons().offline,
      });
      signal("win");
    };
    const onPlayerResumed = (notice: PlayerNotice) => {
      if (!inActiveRoom(notice)) return;
      toast.dismiss(`offline-${notice.id}`);
      toast(UI.playerResumed(notice.user), { icon: icons().join });
    };
    socket.on("user-joined", onUserJoined);
    socket.on("user-left", onUserLeft);
    socket.on("player-offline", onPlayerOffline);
    socket.on("player-offline-warning", onPlayerOfflineWarning);
    socket.on("player-resumed", onPlayerResumed);
    return () => {
      socket.off("user-joined", onUserJoined);
      socket.off("user-left", onUserLeft);
      socket.off("player-offline", onPlayerOffline);
      socket.off("player-offline-warning", onPlayerOfflineWarning);
      socket.off("player-resumed", onPlayerResumed);
    };
  }, [activeBoard, signal]);
}
