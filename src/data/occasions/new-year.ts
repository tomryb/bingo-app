import type { OccasionContent } from "../../types/occasion.js";

const newYear: OccasionContent = {
  id: "new-year",
  name: "Sylwester",
  description:
    "Sylwestrowe bingo na ostatnią noc roku: odliczanie, konfetti, fajerwerki i życzenia na nowy rok.",
  title: "Sylwestrowe Bingo",
  summaryPageTitle: "Podsumowanie — Sylwestrowe Bingo",
  tagline: "Ostatnia runda tego roku",
  connected: "Połączeni sylwestrowo",
  heroEyebrow: "✦ Do północy zostało niewiele",
  heroTitle: "Niech ten Sylwester",
  heroSubtitle: "będzie pełny",
  heroCopy:
    "Znajome powiedzonka, odliczanie do północy i odrobina zdrowej rywalizacji. Zamień ostatnią noc roku w wieczorną zabawę.",
  joinKicker: "🎆 Miejsce na imprezie czeka",
  roomPlaceholder: "np. sylwester-u-kasi",
  gameEyebrow: "✦ Wspólne odliczanie",
  playersTitle: "Nasza sylwestrowa ekipa",
  helpTitle: "Mała ściąga, wielka frajda",
  summaryEyebrow: "Sylwestrowy finał",
  boardTitle: "Twoja sylwestrowa plansza",
  footer: "Z odrobiną blasku i szczyptą konfetti ✦ Szczęśliwego Nowego Roku!",
  greeting: (name: string) =>
    `Cześć, ${name}! Twoja plansza, Twoja sylwestrowa noc.`,
  steps: [
    {
      icon: "🎉",
      title: "Zbierz swoją ekipę",
      text: "Wpiszcie tę samą nazwę pokoju i zagrajcie razem jeszcze przed północą.",
    },
    {
      icon: "⏰",
      title: "Słuchaj i zaznaczaj",
      text: "Ktoś powiedział hasło z kafelka? Kliknij je na swojej planszy!",
    },
    {
      icon: "🎆",
      title: "Złap sylwestrowe BINGO",
      text: "Ułóż pełną linię i świętuj. Każdy ma inny, losowy układ haseł.",
    },
  ],
  icons: {
    brand: "🎆",
    scene: ["🎉", "🎆", "⏰", "✨"],
    tiles: ["🎆", "⏰", "⭐", "🎉", "🥂", "🎇", "🪩", "🌙", "🎊", "🎶"],
    mark: "🎆",
    unmark: "🌙",
    join: "🎉",
    leave: "👋",
    notice: "⏰",
    trophy: "🏆",
    player: "⭐",
    sidebar: "🎇",
    offline: "📵",
  },
  summaryMessages: {
    group: [
      "składają ukłony tak niskie, że aż szukają konfetti pod stołem. 🎊",
      "uznają zwycięstwo i oddają ostatnią zimną iskierkę w ramach sylwestrowego hołdu. ✨",
      "biją brawo tak głośno, że sąsiedzi myślą, że wybiła już północ. ⏰",
      "składają gratulacje i oficjalny wniosek o rewanż jeszcze przed odliczaniem. 🎉",
      "oddają koronę z brokatu. Bez sypania na dywan, przynajmniej do następnej rundy. 👑",
      "salutują fajerwerkami i obiecują wypatrywać haseł uważniej niż wskazówek zegara. 🎆",
      "ogłaszają sylwestrowy rozejm. Do następnego BINGO, oczywiście. 🥂",
      "wręczają złotą gwiazdkę za refleks i proszą o autograf na serpentynie. ⭐",
      "zgodnie przyznają: to nie szczęście, to magia ostatniej nocy roku. Ale rewanż musi być! 🌙",
      "przesyłają gratulacje wprost z parkietu i już rozgrzewają palce na kolejną rundę. 🪩",
    ],
    singular: [
      "składa ukłony tak niskie, że aż szuka konfetti pod stołem. 🎊",
      "uznaje zwycięstwo i oddaje ostatnią zimną iskierkę w ramach sylwestrowego hołdu. ✨",
      "bije brawo tak głośno, że sąsiedzi myślą, że wybiła już północ. ⏰",
      "składa gratulacje i oficjalny wniosek o rewanż jeszcze przed odliczaniem. 🎉",
      "oddaje koronę z brokatu. Bez sypania na dywan, przynajmniej do następnej rundy. 👑",
      "salutuje fajerwerkami i obiecuje wypatrywać haseł uważniej niż wskazówek zegara. 🎆",
      "ogłasza sylwestrowy rozejm. Do następnego BINGO, oczywiście. 🥂",
      "wręcza złotą gwiazdkę za refleks i prosi o autograf na serpentynie. ⭐",
      "przyznaje: to nie szczęście, to magia ostatniej nocy roku. Ale rewanż musi być! 🌙",
      "przesyła gratulacje wprost z parkietu i już rozgrzewa palce na kolejną rundę. 🪩",
    ],
    solo: "Nawet zegar na ścianie bije brawo! Trening solo zakończony — czas zaprosić ekipę na sylwestrowy rewanż. ⏰",
  },
  themeColor: "#101a3d",
};

export default newYear;
