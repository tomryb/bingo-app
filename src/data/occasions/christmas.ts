import type { OccasionContent } from "../../types/occasion.js";

const christmas: OccasionContent = {
  id: "christmas",
  name: "Boże Narodzenie",
  description:
    "Rodzinne bingo przy wigilijnym stole: pierogi, kolędy, lampki i szukanie prezentów pod choinką.",
  title: "Świąteczne Bingo",
  summaryPageTitle: "Podsumowanie — Świąteczne Bingo",
  tagline: "Małe chwile, wielka radość",
  connected: "Połączeni świątecznie",
  heroEyebrow: "✦ Przy jednym stole",
  heroTitle: "Niech te święta",
  heroSubtitle: "będą pełne",
  heroCopy:
    "Znajome powiedzonka, dokładka pierogów i odrobina zdrowej rywalizacji. Zamień rodzinne chwile w świąteczną zabawę.",
  joinKicker: "🎅 Miejsce przy stole czeka",
  roomPlaceholder: "np. wigilia-u-babci",
  gameEyebrow: "✦ Wspólne świętowanie",
  playersTitle: "Przy naszym stole",
  helpTitle: "Mała ściąga, wielka frajda",
  summaryEyebrow: "Świąteczny finał",
  boardTitle: "Twoja świąteczna plansza",
  footer: "Z odrobiną magii i szczyptą cynamonu ✦ Wesołych Świąt!",
  greeting: (name: string) =>
    `Cześć, ${name}! Twoja plansza, Twoja świąteczna historia.`,
  steps: [
    {
      icon: "🎁",
      title: "Zbierz swoich bliskich",
      text: "Wpiszcie tę samą nazwę pokoju i zagrajcie przy wspólnym stole.",
    },
    {
      icon: "🔔",
      title: "Słuchaj i zaznaczaj",
      text: "Ktoś powiedział hasło z kafelka? Kliknij je na swojej planszy!",
    },
    {
      icon: "⭐",
      title: "Poczuj magię BINGO",
      text: "Ułóż pełną linię i świętuj. Każdy ma inny, losowy układ haseł.",
    },
  ],
  icons: {
    brand: "🎄",
    scene: ["🎁", "🎄", "🎁", "✨"],
    tiles: ["🎄", "⭐", "❄️", "🎅", "🔔", "🕯️", "🎁", "🦌", "🍪", "🧣"],
    mark: "🔔",
    unmark: "❄️",
    join: "🎄",
    leave: "👋",
    notice: "🔔",
    trophy: "🏆",
    player: "🎄",
    sidebar: "🎁",
    offline: "📵",
  },
  summaryMessages: {
    group: [
      "ślą ukłony tak niskie, że już szukają prezentów pod choinką. 🎄",
      "uznają zwycięstwo i przekazują ostatniego pieroga w ramach świątecznego hołdu. 🥟",
      "biją brawo tak głośno, że Mikołaj zawraca sanie sprawdzić, co się dzieje. 🎅",
      "składają gratulacje i oficjalny wniosek o rewanż po serniczku. 🍰",
      "oddają koronę z piernika. Bez podjadania, przynajmniej do następnej rundy. 🍪",
      "salutują barszczem i obiecują wypatrywać haseł uważniej niż pierwszej gwiazdki. ⭐",
      "ogłaszają świąteczny rozejm. Do następnego BINGO, oczywiście. 🔔",
      "wręczają złotą bombkę za refleks i proszą o autograf na opłatku. ✨",
      "zgodnie przyznają: to nie szczęście, to magia świąt. Ale rewanż musi być! 🎁",
      "przesyłają gratulacje saniami ekspresowymi i już rozgrzewają palce na kolejną rundę. 🦌",
    ],
    singular: [
      "śle ukłony tak niskie, że już szuka prezentów pod choinką. 🎄",
      "uznaje zwycięstwo i przekazuje ostatniego pieroga w ramach świątecznego hołdu. 🥟",
      "bije brawo tak głośno, że Mikołaj zawraca sanie sprawdzić, co się dzieje. 🎅",
      "składa gratulacje i oficjalny wniosek o rewanż po serniczku. 🍰",
      "oddaje koronę z piernika. Bez podjadania, przynajmniej do następnej rundy. 🍪",
      "salutuje barszczem i obiecuje wypatrywać haseł uważniej niż pierwszej gwiazdki. ⭐",
      "ogłasza świąteczny rozejm. Do następnego BINGO, oczywiście. 🔔",
      "wręcza złotą bombkę za refleks i prosi o autograf na opłatku. ✨",
      "przyznaje: to nie szczęście, to magia świąt. Ale rewanż musi być! 🎁",
      "przesyła gratulacje saniami ekspresowymi i już rozgrzewa palce na kolejną rundę. 🦌",
    ],
    solo: "Nawet Mikołaj bije brawo! Trening solo zakończony — czas zaprosić ekipę na świąteczny rewanż. 🎅",
  },
  themeColor: "#092d27",
};

export default christmas;
