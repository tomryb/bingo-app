export const UI = {
  title: "Świąteczne Bingo",
  summaryPageTitle: "Podsumowanie — Świąteczne Bingo",
  tagline: "Małe chwile, wielka radość",
  connected: "Połączeni świątecznie",
  connecting: "Budzimy serwer… Może to potrwać około 1 minuty.",
  heroEyebrow: "✦ Przy jednym stole",
  heroTitle: "Niech te święta",
  heroSubtitle: "będą pełne",
  bingo: "BINGO!",
  heroCopy:
    "Znajome powiedzonka, dokładka pierogów i odrobina zdrowej rywalizacji. Zamień rodzinne chwile w świąteczną zabawę.",
  joinKicker: "🎅 Miejsce przy stole czeka",
  joinTitle: "Dołącz do zabawy",
  joinIntro: "Jeden pokój, bliscy ludzie, różne plansze.",
  nameLabel: "Nazwa gracza",
  namePlaceholder: "Imię lub pseudonim",
  roomLabel: "Nazwa pokoju",
  roomPlaceholder: "np. wigilia-u-babci",
  sourceLabel: "Zestaw haseł",
  sourceCustom: "Twoje teksty",
  // TODO: Remove this label with the temporary Marta source.
  sourceMarta: "Teksty Marty",
  sourceLocked:
    "Ten pokój używa własnego zestawu haseł — nie można go zmienić.",
  sourceChanged:
    "Ten pokój używa innego zestawu haseł. Wybierz ustawienia tego pokoju i spróbuj ponownie.",
  sizeLabel: "Rozmiar planszy",
  enterRoom: "Wpisz nazwę pokoju, aby sprawdzić jego ustawienia.",
  awaitingConnection: "Oczekiwanie na połączenie z serwerem.",
  newRoom: "Nowy pokój — pierwszy gracz ustala rozmiar planszy.",
  lookupFailed:
    "Nie udało się sprawdzić ustawień. Możesz nadal utworzyć pokój lub dołączyć — serwer dopasuje rozmiar.",
  checkingRoom:
    "Sprawdzamy ustawienia pokoju… Nie musisz czekać, aby utworzyć pokój lub dołączyć.",
  retry: "Sprawdź ponownie",
  preparing: "Przygotowujemy planszę…",
  joinRoom: "Dołącz do pokoju →",
  createRoom: "Utwórz pokój i dołącz →",
  createOrJoin: "Utwórz lub dołącz →",
  versionMismatch:
    "Wersje aplikacji i serwera są niezgodne. Odśwież stronę; jeśli problem nie ustąpi, administrator musi wdrożyć zgodne wersje.",
  insufficientTexts: "Potrzeba co najmniej 9 haseł, aby rozpocząć grę.",
  joinNote: "✨ Bez konta, bez pośpiechu. Po prostu razem.",
  instructionsLabel: "Jak grać",
  summaryEyebrow: "Świąteczny finał",
  summaryTitle: "BINGO! Runda zakończona",
  roomPrefix: "Pokój:",
  copyRoom: "Skopiuj adres pokoju",
  roomCopied: "Adres pokoju skopiowany — wyślij go pozostałym graczom.",
  roomCopyFailed: "Nie udało się skopiować adresu pokoju. Spróbuj ponownie.",
  selfSuffix: " (Ty)",
  readinessPrefix: "Gotowość do kolejnej rundy:",
  readinessNote: "Nowa runda ruszy, gdy wszyscy obecni będą gotowi.",
  waiting: "Czekamy na pozostałych…",
  replay: "Zagrajmy ponownie",
  leaveRoom: "Wyjdź z pokoju",
  leave: "Wyjdź",
  gameEyebrow: "✦ Wspólne świętowanie",
  playersPrefix: "Przy naszym stole",
  helpTitle: "Mała ściąga, wielka frajda",
  helpCopy:
    "Kiedy usłyszysz hasło, zaznacz kafelek. Pełny rząd, kolumna lub przekątna daje BINGO! Każdy ma własny, losowy zestaw i układ haseł.",
  footer: "Z odrobiną magii i szczyptą cynamonu ✦ Wesołych Świąt!",
  boardLabel: "Twoja plansza bingo",
  boardTitle: "Twoja świąteczna plansza",
  boardIntro: "Wypatruj haseł i zbieraj wspomnienia.",
  winBanner: "BINGO — oczekiwanie na wynik serwera…",
  markTimeout:
    "Serwer nie potwierdził ruchu. Ponów potwierdzenie lub wyjdź z pokoju.",
  retryMark: "Ponów potwierdzenie ruchu",
  markRejected: "Serwer odrzucił ruch. Przywrócono potwierdzony stan planszy.",
  unmarkTitle: "Odznaczyć kafelek?",
  confirmUnmark: (text: string) =>
    `Czy na pewno chcesz odznaczyć „${text.length > 54 ? `${text.slice(0, 54)}…` : text}”?`,
  keepMarked: "Zostaw zaznaczone",
  unmarkTile: "Odznacz kafelek",
  markedTiles: "Zaznaczone hasła",
  noMarkedTiles: "Brak zaznaczonych haseł",
  showPlayerTiles: (user: string) => `Pokaż zaznaczone hasła gracza ${user}`,
  boardHint: "✨ Pełny rząd, kolumna lub przekątna = BINGO!",
  lookupError:
    "Nie udało się sprawdzić pokoju. Możesz nadal utworzyć pokój lub dołączyć.",
  disconnected: "Utracono połączenie. Po jego przywróceniu dołącz ponownie.",
  connectionLost:
    "Brak połączenia. Zachowaliśmy miejsce, planszę i zaznaczenia — czekamy na powrót sieci.",
  offlineSuffix: " (brak połączenia)",
  resumed: "Przywrócono planszę i zaznaczenia.",
  resuming: "Przywracamy sesję…",
  sessionExpired:
    "Sesja wygasła albo serwer został zrestartowany. Dołącz do pokoju ponownie.",
  sessionReplaced: "Ta sesja została otwarta w innej karcie lub przeglądarce.",
  connectionError: "Nie można połączyć się z serwerem.",
  invalidBoard:
    "Nieprawidłowa plansza. Odśwież stronę i sprawdź wersję serwera.",
  notEnoughTexts: "Za mało haseł na wybraną planszę.",
  joinError: "Nie udało się dołączyć. Odśwież stronę i sprawdź wersję serwera.",
  joinTimeout: "Serwer nie potwierdził dołączenia. Spróbuj ponownie.",
  nameTaken:
    "Ta nazwa gracza jest już zajęta w tym pokoju. Wpisz inne imię lub pseudonim albo dodaj liczbę.",
  requestRejected:
    "Serwer odrzucił nieprawidłowe żądanie. Spróbuj ponownie lub odśwież stronę.",
  storageUnavailable:
    "Nie można zapisać ustawień w tej przeglądarce. Możesz grać, ale po odświeżeniu trzeba będzie wpisać je ponownie.",
  sizeAdjusted: (size: number) =>
    `Pokój ma planszę ${size}×${size}. Dopasowano rozmiar do pokoju.`,
  existingRoom: (size: number) =>
    `Ten pokój ma planszę ${size}×${size}. Dołączysz z takim rozmiarem.`,
  greeting: (name: string) =>
    `Cześć, ${name}! Twoja plansza, Twoja świąteczna historia.`,
} as const;
