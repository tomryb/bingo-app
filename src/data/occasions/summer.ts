import type { OccasionContent } from "../../types/occasion.js";

const summer: OccasionContent = {
  id: "summer",
  name: "Wakacje",
  description:
    "Wakacyjne bingo na plażę, w drodze i na biwaku: lody, krem z filtrem, walizki i jeszcze jedno zdjęcie.",
  title: "Wakacyjne Bingo",
  summaryPageTitle: "Podsumowanie — Wakacyjne Bingo",
  tagline: "Słońce w kieszeni, uśmiech na twarzy",
  connected: "Połączeni wakacyjnie",
  heroEyebrow: "✦ Na jednym kocu",
  heroTitle: "Niech te wakacje",
  heroSubtitle: "będą pełne",
  heroCopy:
    "Znajome powiedzonka, lody na patyku i odrobina zdrowej rywalizacji. Zamień wspólny wyjazd w wakacyjną zabawę.",
  joinKicker: "☀️ Miejsce na kocu czeka",
  roomPlaceholder: "np. wakacje-nad-morzem",
  gameEyebrow: "✦ Wspólny wyjazd",
  playersTitle: "Nasza ekipa na wakacjach",
  helpTitle: "Mała ściąga, wielka frajda",
  summaryEyebrow: "Wakacyjny finał",
  boardTitle: "Twoja wakacyjna plansza",
  footer: "Z odrobiną słońca i szczyptą soli ✦ Udanych wakacji!",
  greeting: (name: string) =>
    `Cześć, ${name}! Twoja plansza, Twoje wakacyjne wspomnienia.`,
  steps: [
    {
      icon: "🧳",
      title: "Zbierz swoją ekipę",
      text: "Wpiszcie tę samą nazwę pokoju i zagrajcie razem, gdziekolwiek jesteście.",
    },
    {
      icon: "🏖️",
      title: "Słuchaj i zaznaczaj",
      text: "Ktoś powiedział hasło z kafelka? Kliknij je na swojej planszy!",
    },
    {
      icon: "☀️",
      title: "Złap wakacyjne BINGO",
      text: "Ułóż pełną linię i świętuj. Każdy ma inny, losowy układ haseł.",
    },
  ],
  icons: {
    brand: "🏖️",
    scene: ["🧳", "☀️", "🏖️", "🌴"],
    tiles: ["☀️", "🌊", "🏖️", "🧳", "🍦", "🕶️", "🌴", "🐚", "🍉", "⛱️"],
    mark: "🌊",
    unmark: "🐚",
    join: "🏖️",
    leave: "👋",
    notice: "🌴",
    trophy: "🏆",
    player: "🍦",
    sidebar: "🧳",
    offline: "📵",
  },
  summaryMessages: {
    group: [
      "składają ukłony tak niskie, że aż szukają muszelek na plaży. 🐚",
      "uznają zwycięstwo i oddają ostatnią gałkę lodów w ramach wakacyjnego hołdu. 🍦",
      "biją brawo tak głośno, że mewy zawracają znad morza sprawdzić, co się dzieje. 🌊",
      "składają gratulacje i oficjalny wniosek o rewanż po kawałku arbuza. 🍉",
      "oddają koronę z piasku. Bez deptania zamku, przynajmniej do następnej rundy. 🏖️",
      "salutują parasolem i obiecują wypatrywać haseł uważniej niż wolnego leżaka. ⛱️",
      "ogłaszają wakacyjny rozejm. Do następnego BINGO, oczywiście. 🌴",
      "wręczają złote okulary za refleks i proszą o autograf na ręczniku plażowym. 🕶️",
      "zgodnie przyznają: to nie szczęście, to magia wakacji. Ale rewanż musi być! ☀️",
      "przesyłają gratulacje falą ekspresową i już rozgrzewają palce na kolejną rundę. 🏄",
    ],
    singular: [
      "składa ukłony tak niskie, że aż szuka muszelek na plaży. 🐚",
      "uznaje zwycięstwo i oddaje ostatnią gałkę lodów w ramach wakacyjnego hołdu. 🍦",
      "bije brawo tak głośno, że mewy zawracają znad morza sprawdzić, co się dzieje. 🌊",
      "składa gratulacje i oficjalny wniosek o rewanż po kawałku arbuza. 🍉",
      "oddaje koronę z piasku. Bez deptania zamku, przynajmniej do następnej rundy. 🏖️",
      "salutuje parasolem i obiecuje wypatrywać haseł uważniej niż wolnego leżaka. ⛱️",
      "ogłasza wakacyjny rozejm. Do następnego BINGO, oczywiście. 🌴",
      "wręcza złote okulary za refleks i prosi o autograf na ręczniku plażowym. 🕶️",
      "przyznaje: to nie szczęście, to magia wakacji. Ale rewanż musi być! ☀️",
      "przesyła gratulacje falą ekspresową i już rozgrzewa palce na kolejną rundę. 🏄",
    ],
    solo: "Nawet mewy biją brawo! Trening solo zakończony — czas zaprosić ekipę na wakacyjny rewanż. 🌊",
  },
  themeColor: "#06323f",
};

export default summer;
