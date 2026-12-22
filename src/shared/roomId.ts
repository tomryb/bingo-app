export function normalizeRoomId(value: string) {
  return value.trim().normalize("NFKC").toLocaleLowerCase("pl-PL");
}
