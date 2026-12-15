import type { OccasionIcons } from "../types/occasion";

// Decorative hero illustration made of the occasion's scene emoji.
export default function OccasionScene({
  scene,
}: {
  scene: OccasionIcons["scene"];
}) {
  return (
    <div className="festive-scene" aria-hidden="true">
      <span className="scene-gift">{scene[0]}</span>
      <span className="scene-tree">{scene[1]}</span>
      <span className="scene-gift">{scene[2]}</span>
      <span className="scene-star">{scene[3]}</span>
    </div>
  );
}
