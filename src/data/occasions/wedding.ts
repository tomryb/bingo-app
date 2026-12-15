import type { OccasionContent } from "../../types/occasion.js";

const wedding: OccasionContent = {
  id: "wedding",
  name: "Wesele",
  description:
    "Weselne bingo dla gości: wspólne zdjęcia, prośby do DJ-a, kółko na parkiecie i wypatrywanie tortu.",
  title: "Weselne Bingo",
  summaryPageTitle: "Podsumowanie — Weselne Bingo",
  tagline: "Wspólna radość, jeden wielki dzień",
  connected: "Połączeni weselnie",
  heroEyebrow: "✦ Przy jednym stole",
  heroTitle: "Niech to wesele",
  heroSubtitle: "będzie pełne",
  heroCopy:
    "Znajome powiedzonka, wspólne tańce i odrobina zdrowej rywalizacji. Zamień weselne chwile w zabawę dla wszystkich gości.",
  joinKicker: "💐 Miejsce przy stoliku czeka",
  roomPlaceholder: "np. wesele-ani-i-kuby",
  gameEyebrow: "✦ Wspólna zabawa",
  playersTitle: "Goście przy stoliku",
  helpTitle: "Mała ściąga, wielka frajda",
  summaryEyebrow: "Weselny finał",
  boardTitle: "Twoja weselna plansza",
  footer:
    "Z odrobiną elegancji i szczyptą konfetti ✦ Wszystkiego dobrego Młodej Parze!",
  greeting: (name: string) =>
    `Cześć, ${name}! Twoja plansza, Twoje weselne wspomnienia.`,
  steps: [
    {
      icon: "💐",
      title: "Zbierz gości",
      text: "Wpiszcie tę samą nazwę pokoju i zagrajcie razem, nawet z różnych końców sali.",
    },
    {
      icon: "💍",
      title: "Słuchaj i zaznaczaj",
      text: "Ktoś powiedział hasło z kafelka? Kliknij je na swojej planszy!",
    },
    {
      icon: "🥂",
      title: "Złap weselne BINGO",
      text: "Ułóż pełną linię i świętuj. Każdy ma inny, losowy układ haseł.",
    },
  ],
  icons: {
    brand: "💍",
    scene: ["💐", "💍", "🎂", "✨"],
    tiles: ["💍", "💐", "🎂", "🥂", "💃", "🕺", "🎶", "📸", "🌹", "🤵"],
    mark: "💍",
    unmark: "🌹",
    join: "💐",
    leave: "👋",
    notice: "🎶",
    trophy: "🏆",
    player: "💐",
    sidebar: "🎂",
    offline: "📵",
  },
  summaryMessages: {
    group: [
      "składają ukłony tak niskie, że aż szukają bukietu do złapania. 💐",
      "uznają zwycięstwo i oddają ostatni kawałek tortu w ramach weselnego hołdu. 🎂",
      "biją brawo tak głośno, że DJ ściszył muzykę, żeby sprawdzić, co się dzieje. 🎶",
      "składają gratulacje i oficjalny wniosek o rewanż po pierwszym tańcu. 💃",
      "oddają koronę z kwiatów. Bez zrywania płatków, przynajmniej do następnej rundy. 🌹",
      "salutują obrączkami i obiecują wypatrywać haseł uważniej niż fotografa. 📸",
      "ogłaszają weselny rozejm. Do następnego BINGO, oczywiście. 🥂",
      "wręczają złotą obrączkę za refleks i proszą o autograf w księdze gości. ✨",
      "zgodnie przyznają: to nie szczęście, to magia wesela. Ale rewanż musi być! 💍",
      "przesyłają gratulacje na parkiecie i już rozgrzewają palce na kolejną rundę. 🕺",
    ],
    singular: [
      "składa ukłony tak niskie, że aż szuka bukietu do złapania. 💐",
      "uznaje zwycięstwo i oddaje ostatni kawałek tortu w ramach weselnego hołdu. 🎂",
      "bije brawo tak głośno, że DJ ściszył muzykę, żeby sprawdzić, co się dzieje. 🎶",
      "składa gratulacje i oficjalny wniosek o rewanż po pierwszym tańcu. 💃",
      "oddaje koronę z kwiatów. Bez zrywania płatków, przynajmniej do następnej rundy. 🌹",
      "salutuje obrączkami i obiecuje wypatrywać haseł uważniej niż fotografa. 📸",
      "ogłasza weselny rozejm. Do następnego BINGO, oczywiście. 🥂",
      "wręcza złotą obrączkę za refleks i prosi o autograf w księdze gości. ✨",
      "przyznaje: to nie szczęście, to magia wesela. Ale rewanż musi być! 💍",
      "przesyła gratulacje na parkiecie i już rozgrzewa palce na kolejną rundę. 🕺",
    ],
    solo: "Nawet Młoda Para bije brawo! Trening solo zakończony — czas zaprosić gości na weselny rewanż. 💍",
  },
  themeColor: "#1d3a2f",
};

export default wedding;
