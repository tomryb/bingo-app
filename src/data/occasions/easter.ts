import type { OccasionContent } from "../../types/occasion.js";

const easter: OccasionContent = {
  id: "easter",
  name: "Wielkanoc",
  description:
    "Wiosenne bingo przy wielkanocnym śniadaniu: koszyczek, pisanki, żurek i kawałek mazurka.",
  title: "Wielkanocne Bingo",
  summaryPageTitle: "Podsumowanie — Wielkanocne Bingo",
  tagline: "Wiosna w koszyczku, radość przy stole",
  connected: "Połączeni po wielkanocnemu",
  heroEyebrow: "✦ Przy świątecznym śniadaniu",
  heroTitle: "Niech ta Wielkanoc",
  heroSubtitle: "będzie pełna",
  heroCopy:
    "Znajome powiedzonka, dokładka żurku i odrobina zdrowej rywalizacji. Zamień rodzinne spotkanie przy stole w wiosenną zabawę.",
  joinKicker: "🐣 Miejsce przy stole czeka",
  roomPlaceholder: "np. sniadanie-u-cioci",
  gameEyebrow: "✦ Wspólne świętowanie",
  playersTitle: "Przy wielkanocnym stole",
  helpTitle: "Mała ściąga, wielka frajda",
  summaryEyebrow: "Wielkanocny finał",
  boardTitle: "Twoja wielkanocna plansza",
  footer: "Z odrobiną wiosny i szczyptą chrzanu ✦ Wesołego Alleluja!",
  greeting: (name: string) =>
    `Cześć, ${name}! Twoja plansza, Twoje wielkanocne chwile.`,
  steps: [
    {
      icon: "🧺",
      title: "Zbierz swoich bliskich",
      text: "Wpiszcie tę samą nazwę pokoju i zagrajcie przy wspólnym stole.",
    },
    {
      icon: "🥚",
      title: "Słuchaj i zaznaczaj",
      text: "Ktoś powiedział hasło z kafelka? Kliknij je na swojej planszy!",
    },
    {
      icon: "🐣",
      title: "Poczuj wiosenne BINGO",
      text: "Ułóż pełną linię i świętuj. Każdy ma inny, losowy układ haseł.",
    },
  ],
  icons: {
    brand: "🐣",
    scene: ["🧺", "🐣", "🥚", "🌷"],
    tiles: ["🐣", "🥚", "🐇", "🧺", "🌷", "🐑", "🌱", "🍰", "🦋", "🌼"],
    mark: "🥚",
    unmark: "🌱",
    join: "🐣",
    leave: "👋",
    notice: "🌼",
    trophy: "🏆",
    player: "🐇",
    sidebar: "🧺",
    offline: "📵",
  },
  summaryMessages: {
    group: [
      "składają ukłony tak niskie, że aż zaglądają do koszyczka po pisanki. 🧺",
      "uznają zwycięstwo i oddają ostatni kawałek mazurka w ramach wielkanocnego hołdu. 🍰",
      "biją brawo tak głośno, że zajączek zawraca z ogródka sprawdzić, co się dzieje. 🐇",
      "składają gratulacje i oficjalny wniosek o rewanż po drugiej porcji żurku. 🥣",
      "oddają koronę z bazi. Bez podjadania jajek, przynajmniej do następnej rundy. 🌿",
      "salutują szynką i obiecują wypatrywać haseł uważniej niż swojej pisanki w trawie. 🥚",
      "ogłaszają wielkanocny rozejm. Do następnego BINGO, oczywiście. 🕊️",
      "wręczają złotą pisankę za refleks i proszą o autograf na skorupce. ✨",
      "zgodnie przyznają: to nie szczęście, to magia wiosny. Ale rewanż musi być! 🌷",
      "przesyłają gratulacje na skrzydłach kurczaczka i już rozgrzewają palce na kolejną rundę. 🐣",
    ],
    singular: [
      "składa ukłony tak niskie, że aż zagląda do koszyczka po pisanki. 🧺",
      "uznaje zwycięstwo i oddaje ostatni kawałek mazurka w ramach wielkanocnego hołdu. 🍰",
      "bije brawo tak głośno, że zajączek zawraca z ogródka sprawdzić, co się dzieje. 🐇",
      "składa gratulacje i oficjalny wniosek o rewanż po drugiej porcji żurku. 🥣",
      "oddaje koronę z bazi. Bez podjadania jajek, przynajmniej do następnej rundy. 🌿",
      "salutuje szynką i obiecuje wypatrywać haseł uważniej niż swojej pisanki w trawie. 🥚",
      "ogłasza wielkanocny rozejm. Do następnego BINGO, oczywiście. 🕊️",
      "wręcza złotą pisankę za refleks i prosi o autograf na skorupce. ✨",
      "przyznaje: to nie szczęście, to magia wiosny. Ale rewanż musi być! 🌷",
      "przesyła gratulacje na skrzydłach kurczaczka i już rozgrzewa palce na kolejną rundę. 🐣",
    ],
    solo: "Nawet zajączek bije brawo! Trening solo zakończony — czas zaprosić ekipę na wielkanocny rewanż. 🐇",
  },
  themeColor: "#1f3a33",
};

export default easter;
