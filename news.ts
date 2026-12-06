// News content for Sunday, 6 December 2026.
//
// Every item was verified in the build session against wire or official
// reports dated 6 December 2026 (Reuters, AP, AFP, Al Jazeera, the Nobel
// Prize Outreach, Gambia's IEC constituency sheets, WMO/IOM releases and
// AP/Barron's market closes). Candidate stories that turned out to belong
// to 5 December or earlier — the Hormuz tanker fires (1 Dec), the Fort Hood
// execution (5 Dec), the Ukraine barrage (4–5 Dec), Gaia DR4 (2 Dec) and
// others — were deliberately excluded.

export interface Story {
  pin: number;
  region: string;
  place: string;
  headline: string;
  body: string;
  source: string;
  lon: number;
  lat: number;
}

export const LEAD = {
  kicker: "LEAD STORY · ASIA — PAKISTAN",
  headline: "Mine siege ends in bloodshed at Reko Diq",
  body:
    "A 24-hour siege at Barrick's Reko Diq copper-gold camp in Balochistan ended with nine dead: an Australian, two South Africans and six Pakistanis, including a soldier. On Sunday officials said the attackers detonated a 2,000 kg car bomb, seized 23 workers and killed four of them before troops freed the rest and killed all seven gunmen. The Balochistan Liberation Front claimed the assault. Barrick has halted work at one of the world's largest undeveloped copper-gold deposits — a setback for Islamabad's drive to draw foreign mining investment.",
  stats: [
    ["9", "DEAD, INCL. 3 FOREIGNERS"],
    ["23", "HOSTAGES · 19 FREED"],
    ["2,000 kg", "CAR BOMB"],
    ["1,693", "PEOPLE RESCUED"],
  ] as [string, string][],
  source: "Reuters · AP · CNN — 6 Dec",
  lon: 61.7,
  lat: 29.1,
};

export const STORIES: Story[] = [
  {
    pin: 2,
    region: "MIDDLE EAST",
    place: "GAZA",
    headline: "Israel kills Hamas military chief",
    body: "A pre-dawn strike on a Gaza City apartment killed Nafez Sbeih, Hamas's military chief since May — the fifth killed since October 2023. Six died, including two children.",
    source: "Reuters · AP",
    lon: 34.4,
    lat: 31.5,
  },
  {
    pin: 3,
    region: "MIDDLE EAST",
    place: "ISRAEL",
    headline: "Eisenkot races a midnight deadline",
    body: "Gadi Eisenkot had until midnight to tell President Herzog he can form a government, and was expected to declare one tonight. His bloc holds 47 of 120 seats; talks target 61.",
    source: "AP · Al Jazeera",
    lon: 35.2,
    lat: 31.8,
  },
  {
    pin: 4,
    region: "AMERICAS",
    place: "USA",
    headline: "Schumer to retire in 2028",
    body: "Senate Democratic leader Chuck Schumer, 76, will not seek re-election in 2028 — 'It's time to pass the torch.' He becomes majority leader in January, closing a career begun in 1974.",
    source: "AP · Reuters",
    lon: -77.0,
    lat: 38.9,
  },
  {
    pin: 5,
    region: "AFRICA",
    place: "THE GAMBIA",
    headline: "Barrow heads for a third term",
    body: "With most results in by Sunday afternoon, Adama Barrow led the marble-ballot count with about 50% to Ousainou Darboe's 28%. In power since 2017, he seeks a third term.",
    source: "IEC constituency sheets",
    lon: -16.6,
    lat: 13.5,
  },
  {
    pin: 6,
    region: "ASIA",
    place: "CHINA",
    headline: "T-shirts in Shanghai, snow in Beijing",
    body: "Shanghai reached 26.6°C on Sunday, breaking its December record for a second straight day; Saturday's 25.2°C had beaten a 1921 mark. Beijing, 1,100 km north, saw its first snowstorm.",
    source: "AFP",
    lon: 121.5,
    lat: 31.2,
  },
  {
    pin: 7,
    region: "LATIN AMERICA",
    place: "ECUADOR",
    headline: "Record El Niño floods Ecuador",
    body: "Weekend downpours set off floods and landslides that left at least one dead and three missing. The WMO calls this the strongest El Niño since 1950; 144,000 people are affected.",
    source: "Al Jazeera · WMO · IOM",
    lon: -80.5,
    lat: -1.5,
  },
  {
    pin: 8,
    region: "OCEANIA",
    place: "AUSTRALIA",
    headline: "1.54 million teen accounts barred",
    body: "Meta said Sunday it has barred 1,536,000 under-16 accounts in the first year of Australia's world-first social-media ban. Most teenagers remain on the platforms, eSafety says.",
    source: "Reuters",
    lon: 151.2,
    lat: -33.9,
  },
  {
    pin: 9,
    region: "EUROPE",
    place: "SWEDEN",
    headline: "Nobel Week opens in Stockholm",
    body: "The 2026 laureates opened Nobel Week at Stockholm's Nobel Prize Museum, signing the traditional Bistro Nobel chairs. Among them: neutrino pioneer Francis Halzen and peace laureate Navi Pillay.",
    source: "Nobel Prize Outreach",
    lon: 18.1,
    lat: 59.3,
  },
];

export const MARKETS = {
  title: "MARKETS · FRIDAY CLOSES",
  rows: [
    ["S&P 500", "7,297.07", -1.47],
    ["Nasdaq", "24,186.78", -2.37],
    ["Brent crude", "$91.63", -1.41],
    ["Gold", "$3,820", 1.3],
  ] as [string, string, number][],
  note: "Dow −0.77%, Nikkei −2.70%. Payrolls fell 6,000; Bitcoin ≈$48,300.",
  source: "AP · Barron's, 4 Dec",
};

export const SPORT = {
  title: "SPORT · ABU DHABI",
  lines: [
    "F1: Verstappen beat Piastri on the penultimate lap; Antonelli third, Russell third overall.",
    "F2: Alex Dunne is champion; Ugochukwu won the finale.",
  ],
  source: "Crash.net live · Reuters",
  lon: 54.4,
  lat: 24.4,
};

export const WEEK_AHEAD: [string, string][] = [
  ["WED 9 DEC", "Fed decision · China CPI"],
  ["THU 10 DEC", "US CPI · Nobel ceremonies"],
  ["SAT 12 DEC", "FIA prize-giving"],
];

export const WEATHER: [string, string, string][] = [
  ["Shanghai", "26.6°C", "Dec record, 2nd day"],
  ["Beijing", "SNOW", "first storm of season"],
  ["Hong Kong", "28.9°C", "hottest Dec day (Thu)"],
];

export const FOOTER =
  "Sources: Reuters · AP · AFP · Al Jazeera · CNN · Nobel Prize Outreach · Gambia IEC · WMO/IOM · Crash.net — reports dated 6 Dec 2026. Markets show Friday closes (Sunday: exchanges shut).";
