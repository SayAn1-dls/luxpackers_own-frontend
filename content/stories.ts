export type Story = { slug: string; title: string; summary: string; photo: string; topic: string; destination: string; body: { heading?: string; text: string }[] };

export const stories: Story[] = [
  { slug: "how-to-split-a-week-in-bali", title: "How to split a week in Bali", topic: "Planning", photo: "bali-temple", destination: "bali",
    summary: "Three bases, not one. Where to sleep, and in which order.",
    body: [
      { text: "The most common Bali mistake is booking one hotel for the whole week and seeing the island from a car. Distances look small on the map, but roads are narrow and traffic in the south is slow." },
      { heading: "Start inland", text: "Ubud first. You land tired, and terraces and quiet mornings are the right medicine. Two or three nights cover the temples, a walk through the fields and one lazy afternoon." },
      { heading: "Then go to an island", text: "Nusa Penida for cliffs, or the Gilis for swimming. Boats are more comfortable in the morning, when the sea is usually calmer, so plan crossings early." },
      { heading: "Finish by the beach", text: "End in Canggu or Seminyak, close enough to the airport that your last day is a beach day and not a transfer. Allow more time than you think for the drive." },
    ] },
  { slug: "spiti-without-the-headache", title: "Spiti without the headache", topic: "High altitude", photo: "chandratal", destination: "himachal-pradesh",
    summary: "Why the slower road through Kinnaur is the better one.",
    body: [
      { text: "Kaza sits at around 3,800 metres. Go up too fast and you may spend your best days in bed. The route you choose matters more than how fit you are." },
      { heading: "Climb gradually", text: "The Kinnaur road from Shimla gains height over several days, with nights at Rakchham and Nako on the way. The Manali side is shorter but climbs sharply, which is why we use it on the way out." },
      { heading: "Know the signs", text: "Headache, nausea and poor sleep are common on the first night. If they get worse, stop climbing, tell your trip leader and go down. Anyone with a heart or lung condition, or who is pregnant, should speak to a doctor before booking." },
      { heading: "Pack for two seasons", text: "Days can be warm and nights close to freezing, even in summer. Layers beat one heavy jacket. Carry cash, because card machines and signal are both unreliable." },
    ] },
  { slug: "which-thai-coast", title: "Which Thai coast, and when", topic: "When to go", photo: "krabi", destination: "thailand",
    summary: "The two sides have different weather. Choose by month, not by photograph.",
    body: [
      { text: "Thailand's beaches face two seas with two different rainy seasons. Pick the right side and you can have a good beach trip in almost any month." },
      { heading: "November to April: the Andaman side", text: "Phuket, Krabi and Phi Phi are at their best. Seas are calm and boat days run on time. December and January are the busiest weeks, so book early." },
      { heading: "May to September: the Gulf", text: "Koh Samui, Koh Phangan and Koh Tao are usually drier while the Andaman coast takes the monsoon. The Gulf's own heaviest rain tends to come from October to December." },
      { heading: "Travelling between them", text: "Crossing coasts takes most of a day by ferry and road. It is worth it on a trip of eight nights or more. On a shorter one, pick a side and stay." },
    ] },
  { slug: "first-safari-questions", title: "Your first safari, answered", topic: "Wildlife", photo: "tanzania", destination: "tanzania",
    summary: "What a day is really like, and what is worth paying for.",
    body: [
      { heading: "What does a day look like?", text: "Early. Animals are most active in the first hours of light, so you are out by sunrise, back for a long lunch, and out again in the late afternoon." },
      { heading: "When should we go?", text: "June to October is dry, with thinner vegetation and animals gathered near water. From roughly January to March the southern Serengeti sees the wildebeest calving. Both are good. They are simply different trips." },
      { heading: "What is worth spending on?", text: "A good guide and a private vehicle. A private vehicle means you decide how long to wait for the lion to wake up." },
      { heading: "And health?", text: "See a travel clinic well ahead of departure. Entry rules and vaccine requirements, including yellow fever, change and depend on your route, so check the official advice before you book flights." },
    ] },
];

export const tips = [
  { title: "Check your passport first", text: "Many countries ask for six months' validity beyond your return date, and a couple of blank pages. Check before you book anything else." },
  { title: "Keep three copies", text: "Passport, visa and insurance: one on your phone, one in your email and one on paper in a different bag." },
  { title: "Tell your bank", text: "Turn on international use for one card, set a sensible limit and carry a second card separately." },
  { title: "Leave slack around flights", text: "Give yourself at least three hours between separate bookings. If the first is late, the second airline does not have to help." },
  { title: "Insure the trip, not just the flight", text: "Check that medical cover includes the activities you plan, such as diving, riding a scooter or trekking at altitude." },
  { title: "Pack medicines in your cabin bag", text: "Keep them in the original packaging with the prescription. Some everyday medicines are restricted abroad, so check first." },
  { title: "Dress for the temple", text: "A light scarf that covers shoulders and knees gets you into almost anywhere, from Bali to Istanbul." },
  { title: "Go early", text: "The first hour after opening is cooler, quieter and better for photographs, almost everywhere." },
];
