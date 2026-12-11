import { useEffect } from "react";
import type { OccasionId } from "../types/occasion";
import { getOccasion } from "../utils/occasion";

function setMeta(name: string, content: string) {
  let meta = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = name;
    document.head.appendChild(meta);
  }
  meta.content = content;
}

// The occasion is applied on <html> so tokens also cover the document
// background, mobile overscroll and the browser bar colour. The favicon is
// the same bingo board for every occasion.
export function useOccasionTheme(occasion: OccasionId) {
  useEffect(() => {
    document.documentElement.dataset.occasion = occasion;
    setMeta("theme-color", getOccasion(occasion).themeColor);
  }, [occasion]);
}
