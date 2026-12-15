// "podsumowanie" ends the address of a finished round, so a room with that
// name could not be told apart from the summary view of another room.
export const SUMMARY_PATH_SEGMENT = "podsumowanie";

const RESERVED_ROOM_NAMES: readonly string[] = [SUMMARY_PATH_SEGMENT];

export function isReservedRoomName(name: string): boolean {
  return RESERVED_ROOM_NAMES.includes(
    name.normalize("NFKC").trim().toLocaleLowerCase("pl-PL"),
  );
}
