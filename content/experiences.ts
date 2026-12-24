export type Experience = { slug: string; name: string; place: string; photo: string; text: string; practical: string; trip?: string; destination: string };

export const experiences: Experience[] = [
  { slug: "padar-at-first-light", name: "Padar at first light", place: "Komodo, Indonesia", photo: "komodo", destination: "bali", trip: "komodo-explorer",
    text: "A short, steep climb from the boat to the viewpoint where three bays meet, before the day boats arrive.", practical: "About 45 minutes up. Wear proper shoes." },
  { slug: "balloon-hour", name: "Balloon hour over the valleys", place: "Cappadocia, Turkey", photo: "cappadocia", destination: "turkey", trip: "turkey-istanbul-cappadocia",
    text: "Float over the carved valleys at sunrise, or watch the sky fill from a terrace with a glass of tea.", practical: "Flights depend on the wind, so we allow a spare morning." },
  { slug: "ha-long-by-day", name: "A day among the karsts", place: "Ha Long Bay, Vietnam", photo: "halong", destination: "vietnam", trip: "vietnam-south-to-north",
    text: "Limestone islands, sheltered water and lunch on deck, out from Hanoi and back by evening.", practical: "Best from October to April for milder weather." },
  { slug: "hikkim-postcard", name: "Post a card from Hikkim", place: "Spiti, Himachal Pradesh", photo: "spiti", destination: "himachal-pradesh", trip: "spiti-expedition",
    text: "Stamp a postcard at one of the highest post offices in the world, then drive on to Key Monastery.", practical: "The village is above 4,300 metres. We plan time to acclimatise." },
  { slug: "manta-coast", name: "The west coast of Nusa Penida", place: "Bali, Indonesia", photo: "penida", destination: "bali", trip: "best-of-bali",
    text: "Kelingking's headland, natural arches and rock pools, by boat and private car.", practical: "Roads are rough. We start early and keep the list short." },
  { slug: "four-islands", name: "Four islands by longtail", place: "Krabi, Thailand", photo: "krabi", destination: "thailand", trip: "thailand-full-moon",
    text: "Phra Nang, Chicken, Tup and Poda, with a sandbar walk when the tide is out.", practical: "Tide times decide the running order." },
  { slug: "crater-floor", name: "Down to the crater floor", place: "Ngorongoro, Tanzania", photo: "tanzania", destination: "tanzania",
    text: "Drive through the gate at dawn and spend a morning with the herds.", practical: "Planned to order as part of a Northern Circuit safari." },
  { slug: "dawn-on-the-ghats", name: "Dawn on the ghats", place: "Varanasi, Uttar Pradesh", photo: "varanasi", destination: "uttar-pradesh",
    text: "A rowing boat before sunrise, then breakfast in the lanes behind the river.", practical: "Best from October to March." },
];
