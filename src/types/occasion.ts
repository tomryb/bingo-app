export type OccasionId =
  | "christmas"
  | "easter"
  | "summer"
  | "wedding"
  | "new-year";

// TODO(marta): Remove the temporary "marta" variant after the one-off game.
export type TextSource = "preset" | "custom" | "marta";

export interface RoomSettings {
  occasion: OccasionId;
  source: TextSource;
}

/** Room settings with the version of the effective text pool. */
export interface RoomSettingsInfo extends RoomSettings {
  textsVersion: string;
}

export interface OccasionStep {
  icon: string;
  title: string;
  text: string;
}

export interface OccasionIcons {
  /** Logo in the top bar. */
  brand: string;
  /** Hero illustration: [left, centre (largest), right, accent]. */
  scene: readonly [string, string, string, string];
  /** Exactly 10 icons cycled over the board tiles. */
  tiles: readonly string[];
  mark: string;
  unmark: string;
  join: string;
  leave: string;
  /** Neutral notice, e.g. board size adjusted. */
  notice: string;
  trophy: string;
  /** Marker next to non-winning players in the summary. */
  player: string;
  /** Ornament in the game sidebar. */
  sidebar: string;
  /** Warning for a player who lost the connection. */
  offline: string;
}

export interface OccasionSummaryMessages {
  /** Exactly 10 messages for several other players (start after the names). */
  group: readonly string[];
  /** Exactly 10 messages for a single other player. */
  singular: readonly string[];
  /** Message when the winner played alone. */
  solo: string;
}

export interface OccasionContent {
  id: OccasionId;
  /** Label in the occasion select, e.g. "Boże Narodzenie". */
  name: string;
  /** One or two sentences shown in the preview on the occasion screen. */
  description: string;
  title: string;
  summaryPageTitle: string;
  tagline: string;
  connected: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCopy: string;
  joinKicker: string;
  roomPlaceholder: string;
  gameEyebrow: string;
  playersTitle: string;
  helpTitle: string;
  summaryEyebrow: string;
  boardTitle: string;
  footer: string;
  greeting: (name: string) => string;
  steps: readonly [OccasionStep, OccasionStep, OccasionStep];
  icons: OccasionIcons;
  summaryMessages: OccasionSummaryMessages;
  /** Colour of the mobile browser bar; must match the theme background. */
  themeColor: string;
}
