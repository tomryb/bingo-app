import { useEffect, useRef } from "react";
import type { OccasionId } from "../types/occasion";
import { getOccasion } from "../utils/occasion";
import { buildPagePath } from "../utils/pagePath";

export function usePageLocation(
  roomId: string | undefined,
  hasSummary: boolean,
  occasion: OccasionId,
  choosingOccasion: boolean,
) {
  const inRoom = roomId !== undefined;
  const view = hasSummary
    ? "summary"
    : inRoom
      ? "game"
      : choosingOccasion
        ? "occasion"
        : "lobby";
  const previousView = useRef(view);
  useEffect(() => {
    const content = getOccasion(occasion);
    window.history.replaceState(
      null,
      "",
      buildPagePath(occasion, roomId, hasSummary),
    );
    document.title = hasSummary ? content.summaryPageTitle : content.title;
    if (previousView.current !== view) {
      document.querySelector<HTMLElement>("main h1")?.focus();
      previousView.current = view;
    }
  }, [roomId, hasSummary, view, occasion]);
}
