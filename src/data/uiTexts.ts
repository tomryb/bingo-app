export const UI = {
  connecting: "Łączenie z serwerem…",
  connected: "Połączeni",
  bingo: "BINGO!",
  joinTitle: "Dołącz do zabawy",
  joinIntro: "Jeden pokój, bliscy ludzie, różne plansze.",
  nameLabel: "Nazwa gracza",
  namePlaceholder: "Imię lub pseudonim",
  roomLabel: "Nazwa pokoju",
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
  helpCopy:
    "Kiedy usłyszysz hasło, zaznacz kafelek. Pełny rząd, kolumna lub przekątna daje BINGO! Każdy ma własny, losowy zestaw i układ haseł.",
  boardLabel: "Twoja plansza bingo",
  boardIntro: "Wypatruj haseł i zbieraj wspomnienia.",
  winBanner: "BINGO — oczekiwanie na wynik serwera…",
  markTimeout:
    "Serwer nie potwierdził ruchu. Ponów potwierdzenie lub wyjdź z pokoju.",
  retryMark: "Ponów potwierdzenie ruchu",
  markRejected: "Serwer odrzucił ruch. Przywrócono potwierdzony stan planszy.",
  boardHint: "✨ Pełny rząd, kolumna lub przekątna = BINGO!",
  lookupError:
    "Nie udało się sprawdzić pokoju. Możesz nadal utworzyć pokój lub dołączyć.",
  disconnected: "Utracono połączenie. Po jego przywróceniu dołącz ponownie.",
  connectionLost:
    "Utracono połączenie. Próbujemy wrócić do gry — plansza zostaje zachowana.",
  offlineBanner:
    "Brak połączenia. Zaznaczanie wznowi się po powrocie do pokoju.",
  resumed: "Wróciłeś do gry.",
  resuming: "Wracamy do poprzedniej gry…",
  sessionExpired:
    "Nie udało się wrócić do pokoju — sesja wygasła. Dołącz ponownie.",
  sessionReplaced:
    "Ta sesja została przejęta w innym oknie. Dołącz ponownie, aby grać tutaj.",
  clientOutdated:
    "Ta wersja aplikacji jest nieaktualna. Odśwież stronę, aby zagrać.",
  invalidPreferences:
    "Zapisane ustawienia okazji były nieprawidłowe. Przywrócono domyślne.",
  offlineSuffix: " (brak połączenia)",
  playerOffline: (user: string, seconds: number) =>
    `Brak połączenia: ${user}. Czekamy na powrót do ${seconds} s.`,
  playerOfflineWarning: (user: string, seconds: number) =>
    `Czekamy na ${user} — zostało ${seconds} s.`,
  playerResumed: (user: string) => `${user} wraca do gry`,
  roomSettingsChanged: (occasion: string, source: string) =>
    `Pokój ma już ustawienia: ${occasion} · ${source}. Dopasowano wybór — spróbuj dołączyć ponownie.`,
  occasionTitle: "Wybierz okazję",
  occasionIntro:
    "Okazja wybiera wygląd i tematyczne teksty. Hasła wybierasz osobno.",
  occasionLabel: "Okazja",
  sourceLabel: "Źródło haseł",
  sourcePreset: "Gotowe dla tej okazji",
  sourceCustom: "Własne",
  // TODO(marta): Remove this temporary label after the one-off game.
  sourceMarta: "Teksty Marty",
  sourceCustomNote:
    "Własne to zestaw przygotowany przez autora aplikacji; działa z każdą okazją.",
  unmarkTitle: "Odznaczyć kafelek?",
  confirmUnmark: (text: string) =>
    `Czy na pewno chcesz odznaczyć „${text.length > 54 ? `${text.slice(0, 54)}…` : text}”?`,
  keepMarked: "Zostaw zaznaczone",
  unmarkTile: "Odznacz kafelek",
  markedTiles: "Zaznaczone hasła",
  noMarkedTiles: "Brak zaznaczonych haseł",
  showPlayerTiles: (user: string) => `Pokaż zaznaczone hasła gracza ${user}`,
  samplesTitle: "Przykładowe hasła",
  customSamples: (count: number) =>
    `Zestaw autora aplikacji (${count} haseł). Hasła zobaczysz dopiero na planszy.`,
  next: "Dalej →",
  occasionNote:
    "Przy dołączeniu do istniejącego pokoju obowiązują jego ustawienia.",
  changeOccasion: "Zmień okazję",
  roomLocked: "Ustawienia ma już ten pokój — nie można ich zmienić.",
  currentSettings: (occasion: string, source: string) =>
    `${occasion} · ${source}`,
  connectionError: "Nie można połączyć się z serwerem.",
  invalidBoard:
    "Nieprawidłowa plansza. Odśwież stronę i sprawdź wersję serwera.",
  notEnoughTexts: "Za mało haseł na wybraną planszę.",
  joinError: "Nie udało się dołączyć. Odśwież stronę i sprawdź wersję serwera.",
  joinTimeout: "Serwer nie potwierdził dołączenia. Spróbuj ponownie.",
  nameTaken:
    "Ta nazwa gracza jest już zajęta w tym pokoju. Wpisz inne imię lub pseudonim albo dodaj liczbę.",
  roomNameReserved:
    "Ta nazwa pokoju jest zarezerwowana (używamy jej w adresie podsumowania). Wybierz inną.",
  requestRejected:
    "Serwer odrzucił nieprawidłowe żądanie. Spróbuj ponownie lub odśwież stronę.",
  storageUnavailable:
    "Nie można zapisać ustawień w tej przeglądarce. Możesz grać, ale po odświeżeniu trzeba będzie wpisać je ponownie.",
  sizeAdjusted: (size: number) =>
    `Pokój ma planszę ${size}×${size}. Dopasowano rozmiar do pokoju.`,
  existingRoom: (size: number) =>
    `Ten pokój ma planszę ${size}×${size}. Dołączysz z takim rozmiarem.`,
} as const;
