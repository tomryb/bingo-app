import { toast } from "react-hot-toast";
import { UI } from "../data/uiTexts";
import type { OccasionId } from "../types/occasion";
import { buildPagePath } from "../utils/pagePath";

interface CopyRoomButtonProps {
  roomId: string;
  occasion: OccasionId;
}

export default function CopyRoomButton({
  roomId,
  occasion,
}: CopyRoomButtonProps) {
  async function copyRoom() {
    try {
      const roomUrl = new URL(
        buildPagePath(occasion, roomId, false),
        window.location.origin,
      ).toString();
      await navigator.clipboard.writeText(roomUrl);
      toast.success(UI.roomCopied);
    } catch (error) {
      console.warn("Could not copy room address", error);
      toast.error(UI.roomCopyFailed);
    }
  }

  return (
    <button type="button" className="secondary-button" onClick={copyRoom}>
      {UI.copyRoom}
    </button>
  );
}
