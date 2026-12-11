import { OCCASIONS } from "../data/occasions/index.js";
import type { RoundSummary } from "../types/bingo.js";
import { computeTextsVersion } from "./textsVersion.js";

export function summaryMessage(summary: RoundSummary): string {
  const { group, singular, solo } = OCCASIONS[summary.occasion].summaryMessages;
  const others = summary.players
    .filter((player) => player.id !== summary.winner.id)
    .map((player) => player.user);
  if (others.length === 0) {
    return solo;
  }
  const names =
    others.length === 1
      ? others[0]
      : `${others.slice(0, -1).join(", ")} i ${others[others.length - 1]}`;
  const index =
    Number.parseInt(computeTextsVersion([summary.roundId]), 16) % group.length;
  const messages = others.length === 1 ? singular : group;
  return `${names} ${messages[index]}`;
}
