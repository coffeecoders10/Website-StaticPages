/*
 * All copy and photo slots for the magazine.
 * Source text: ./anniversary-content.md (kept alongside as the reference copy).
 *
 * PHOTOS: served from /public/neha-mukesh-anniversary/ (resized copies of ./photos).
 * To swap one, replace the jpg or change the file name / caption in the `ph(...)` call.
 * An empty `{}` slot renders an elegant placeholder frame.
 */

export type PhotoSlot = {
  src?: string;
  caption?: string;
  alt?: string;
  /** width / height of the image; lets a row of photos share space without heavy cropping */
  ratio?: number;
  /** CSS object-position, to keep faces in frame (default "50% 30%") */
  pos?: string;
};

const BASE = "/neha-mukesh-anniversary";
const ph = (file: string, ratio: number, caption?: string, pos?: string): PhotoSlot => ({
  src: `${BASE}/${file}.jpg`,
  ratio,
  caption,
  pos,
});

export type Chapter = {
  n: number;
  title: string;
  years: string;
  accent: string;
  cast: { name: string; role: string }[];
  story: string[];
  pull: string;
  /** 3 on the left page (1 large + 2 small) */
  photosLeft: PhotoSlot[];
  /** 2–3 photos in a row on the right page */
  photosRight: PhotoSlot[];
};

export const chapters: Chapter[] = [
  {
    n: 1,
    title: "The Beginning Years",
    years: "1997–2001",
    accent: "#8c2f3d",
    cast: [
      { name: "Mukesh", role: "A handsome young bachelor living in the UAE." },
      { name: "Neha", role: "A beautiful young bachelorette living in Dombivli." },
      { name: "The Shinde Family", role: "The down-to-earth family of the groom." },
      { name: "The Talekar Family", role: "The warm and gracious family of the bride." },
    ],
    story: [
      "The beginning of 1997 marked the beginning of a new home, a new relationship and a thousand dreams. The 4th of January 1997 was a day of great celebration for two families — the Shindes and the Talekars.",
      "Neha and Mukesh embarked on their journey together, with endless hopes in their hearts and countless dreams in their eyes.",
      "For Neha, it was an even greater adjustment. It meant not only embracing her new role as a wife but also moving to a home far away from her country and her mother, to whom she had been a devoted daughter through thick and thin.",
      "Mukesh proved to be a kind and caring soul who helped Neha feel comfortable, confident and secure in her new life in the UAE.",
      "From 1997 to 2001, the couple learnt to understand each other. Through life's ups and downs, they built a home, supported one another and grew together.",
      "These were the foundational years of their journey — simple, sometimes challenging, yet instrumental in bonding two souls beautifully.",
    ],
    pull: "Through life's ups and downs, they built a home, supported one another and grew together.",
    photosLeft: [
      ph("c1-1", 0.61, "4 January 1997", "50% 25%"),
      ph("c1-2", 1.53),
      ph("c1-3", 1.5),
    ],
    photosRight: [
      ph("c1-4", 1.02, "1999 · Dubai"),
      ph("c1-5", 0.86, "2000"),
      ph("c1-6", 0.79, "2001"),
    ],
  },
  {
    n: 2,
    title: "The Building Years",
    years: "2002–2006",
    accent: "#2f6b63",
    cast: [
      { name: "Mukesh", role: "A diligent, industrious dreamer living in the UAE." },
      { name: "Neha", role: "A beautiful, conscientious and committed soul finding her place in the UAE." },
      { name: "Avinash", role: "A new bud on the family tree." },
    ],
    story: [
      "The beginning of 2002 saw the bond between the two grow stronger.",
      "Dreams were slowly turning into responsibilities. They worked hard, made sacrifices and took countless decisions together, laying the groundwork for a rewarding future.",
      "From 2002 to 2006, their world began to grow into something bigger.",
      "There were challenges to overcome and lessons to learn. Life was not always a bed of roses, but they discovered that with the strength of togetherness, they could overcome any obstacle.",
      "The 24th of January 2006 gave a new meaning to their married life. A beautiful baby boy was born to the couple.",
      "Soon, their home became a family, and they discovered an even deeper meaning of partnership.",
      "Looking back, these were the years of building dreams, strengthening their bond and creating a life they could proudly call their own.",
    ],
    pull: "With the strength of togetherness, they could overcome any obstacle.",
    photosLeft: [
      ph("c2-1", 0.75, "2005"),
      ph("c2-2", 1, "2004"),
      ph("c2-3", 1.5, "2002"),
    ],
    photosRight: [
      ph("c2-4", 1.78, "2003"),
      ph("c2-5", 1.5, "2003"),
      ph("c2-6", 1.33, "2006"),
    ],
  },
  {
    n: 3,
    title: "The Grooming Years",
    years: "2007–2011",
    accent: "#a9702a",
    cast: [
      { name: "Mukesh", role: "A hardworking man establishing strong roots in the UAE." },
      { name: "Neha", role: "A self-made woman confidently taking charge of her life in the UAE." },
      { name: "Avinash", role: "The newest member of the family and the centre of everyone's attention." },
    ],
    story: [
      "These were the years when life began to teach them lessons beyond books.",
      "Patience, understanding and compromise became more important than ever. Their priorities gradually shifted from focusing on each other to nurturing their little one, preparing him to face the world with confidence and love.",
      "From 2007 to 2011, they grew and evolved together as a family.",
      "They learnt to let go of the little things and cherish what truly mattered.",
      "Somewhere along the way, the couple transformed from being husband and wife into lifelong best friends.",
      "They travelled together to different parts of the world, discovering new places and enjoying the company of their near and dear ones.",
      "These were truly the years that shaped them as individuals and as a family, making their journey wiser, happier and more meaningful.",
    ],
    pull: "Somewhere along the way, the couple transformed from being husband and wife into lifelong best friends.",
    photosLeft: [
      ph("c3-1", 1.49, "2011"),
      ph("c3-2", 1.33, "2009"),
      ph("c3-3", 1.5, "2007"),
    ],
    photosRight: [
      ph("c3-4", 1, "2008"),
      ph("c3-5", 1.49, "2010"),
    ],
  },
  {
    n: 4,
    title: "The Precious Years",
    years: "2012–2016",
    accent: "#37487a",
    cast: [
      { name: "Mukesh", role: "A dependable and devoted family man." },
      { name: "Neha", role: "A strong woman confidently leading her life." },
      { name: "Avinash", role: "A young boy growing into an educated, thoughtful and caring soul." },
    ],
    story: [
      "The hustle and bustle of the earlier years gradually gave way to moments of contentment. Watching their child grow and begin to carve out his own path became one of their greatest rewards.",
      "The years from 2012 to 2016 were particularly precious, as they began settling into a well-earned and fulfilling life.",
      "Family gatherings and friendships filled their lives with warmth, laughter and happiness.",
      "They collected memories that no amount of wealth could ever buy.",
      "They discovered that companionship was the greatest luxury and togetherness the greatest blessing.",
      "These precious years reminded them that the real beauty of marriage lies not merely in the number of years spent together, but in the beautiful life created along the way.",
    ],
    pull: "Companionship was the greatest luxury and togetherness the greatest blessing.",
    photosLeft: [
      ph("c4-1", 0.66, "2016"),
      ph("c4-2", 1.5, "2012"),
      ph("c4-3", 1.5, "2015"),
    ],
    photosRight: [
      ph("c4-4", 2.22, "2013"),
      ph("c4-5", 1.5, "2014"),
    ],
  },
  {
    n: 5,
    title: "The Memorable Years",
    years: "2017–2021",
    accent: "#76386a",
    cast: [
      { name: "Mukesh", role: "A man of honour, always true to his word." },
      { name: "Neha", role: "A caring woman who nurtured two families — her own and her in-laws." },
      { name: "Avinash", role: "A young boy who blossomed into a thoughtful and well-mannered teenager." },
      { name: "C. D. Shah", role: "A father figure who stood by them throughout their married life." },
      { name: "Brother & Sister-in-law", role: "A family who walked beside them through life's journey." },
    ],
    story: [
      "These years were a celebration of milestones, relationships and shared accomplishments.",
      "One can never forget the fatherly figure of Mr. C. D. Shah, who helped steer their ship, guided them through rough waters and ensured that they reached the shore safely.",
      "The years from 2017 to 2021 were particularly memorable, as the family enjoyed a sense of stability built through years of dedication and perseverance.",
      "Neha also shared a special bond with her sister-in-law, with whom she found an effortless connection. Their journey began in 1997, the same year her brother got married. From then onwards, there was no looking back. Together, they travelled across the world, explored new horizons and created countless memories.",
      "The transformation of youthful dreams into shared accomplishments was a remarkable chapter in itself.",
      "They watched generations grow, relationships blossom and their family tree flourish.",
      "What had begun as a promise between two people had blossomed into a lifetime of commitment.",
      "After all these years, their greatest treasures remain the unforgettable moments and cherished memories they created together.",
    ],
    pull: "What had begun as a promise between two people had blossomed into a lifetime of commitment.",
    photosLeft: [
      ph("c5-1", 0.75, "2018"),
      ph("c5-2", 1.33, "2019"),
      ph("c5-3", 1.5),
    ],
    photosRight: [
      ph("c5-4", 1.33),
      ph("c5-5", 1.33),
      ph("c5-6", 0.75),
    ],
  },
  {
    n: 6,
    title: "The Present Years",
    years: "2022 Onwards",
    accent: "#1d6577",
    cast: [
      { name: "Mukesh", role: "A man of wisdom and experience." },
      { name: "Neha", role: "A woman of strength and accomplishment." },
      { name: "Avinash", role: "A young man with ambitious dreams." },
      { name: "SNA", role: "A firm of reputation and accomplishment." },
      { name: "Villanova", role: "A villa of dreams." },
      { name: "Cradcraft", role: "A business with a vision for growth." },
    ],
    story: [
      "The rush of responsibilities has gradually slowed, giving them more time for themselves. While continuing to walk through life together, they have also learnt to give each other the space to pursue their individual dreams and desires.",
      "They have discovered that every challenge is an opportunity to do something more, something new and something better.",
      "Their son, Avinash, is pursuing his dreams and carving out a path of his own.",
      "Neha's firm, SNA, continues to flourish, reflecting her dedication and accomplishments. She has also embraced new adventures, setting out on road trips and exploring new experiences.",
      "Mukesh has established a firm of his own, CRADCRAFT, specialising in architectural drawing services.",
      "Together, they now own a beautiful villa in Villanova, UAE — a dream come true and a testament to their years of hard work and perseverance.",
      "From 2022 onwards, these present years and the years ahead are an opportunity to rediscover themselves, pursue their passions and fulfil the dreams that are yet to be realised.",
      "May the years ahead bring them good health, inner peace, happiness and endless reasons to smile.",
    ],
    pull: "Every challenge is an opportunity to do something more, something new and something better.",
    photosLeft: [
      ph("c6-1", 0.65, "2022"),
      ph("c6-2", 1.33, "2023 · Maldives"),
      ph("c6-3", 2.23, "2025"),
    ],
    photosRight: [
      ph("c6-4", 0.45, "2022 · Dubai"),
      ph("c6-5", 0.75, "2024 · Georgia"),
      ph("c6-6", 0.45, "2025"),
    ],
  },
];

export const dedication = {
  intro: "The foundation of this 30-year partnership was laid by four incredible pillars in their lives.",
  lead: "With endless gratitude, we dedicate this milestone to:",
  names: [
    "Late Shri Vinayak Shinde",
    "Late Smt. Shinde",
    "Late Shri Bhau Talekar",
    "Smt. Savitri Talekar",
  ],
  closing:
    "Their love, values and blessings have shaped this beautiful journey. Those watching from above are surely smiling with pride at the couple's achievements, showering their blessings upon them, today and always.",
  // Order matches `names`. Pairs are by couple (Shinde, then Talekar) — swap here if any are mixed up.
  photos: [
    ph("ded1", 1.33, undefined, "50% 25%"),
    ph("ded2", 1.33, undefined, "50% 25%"),
    ph("ded3", 1.5, undefined, "50% 25%"),
    ph("ded4", 0.71, undefined, "50% 25%"),
  ],
};

export const closing = {
  title: "The Journey Continues...",
  paras: [
    "The most beautiful part of their journey is not simply the three wonderful decades they have travelled together, but the fact that their journey is still unfolding.",
    "From two young individuals with a thousand dreams to a family built on love, trust, perseverance and countless shared memories, their story is a beautiful testament to the power of togetherness.",
    "May the road ahead be filled with new adventures, beautiful discoveries, cherished moments and the same love that has carried them through the past three decades.",
    "With lots of love from all the readers, wishing you both a lifetime of happiness, contentment and togetherness.",
  ],
  quoteLead: "As someone rightly said:",
  quote: "Happiness is not a station you arrive at, but a manner of travelling.",
  greeting: "Happy 30th Wedding Anniversary!",
  couple: "Neha & Mukesh",
  dates: "4th January 1997 — 4th January 2027",
  tagline: "Thirty years of love. Countless memories. A beautiful journey still unfolding.",
  photos: [
    ph("end-1", 0.75),
    ph("end-2", 1.33),
    ph("end-3", 2.22),
    ph("end-4", 0.75),
    ph("end-5", 2.22),
  ],
};

export const cover = {
  title: ["Three Decades", "of Togetherness"],
  subtitle: "A Journey of Love, Dreams and Accomplishments",
  couple: "Neha & Mukesh",
  dates: "4th January 1997 — 4th January 2027",
  photo: ph("cover", 1.33),
  frontispiece: ph("front", 2.22, "25th anniversary"),
};

export type PageSpec =
  | { kind: "cover" }
  | { kind: "contents" }
  | { kind: "dedication" }
  | { kind: "people"; chapter: Chapter }
  | { kind: "story"; chapter: Chapter }
  | { kind: "collage" }
  | { kind: "closing" }
  | { kind: "back" };

/**
 * Page order. Index = folio. Even index = right-hand page, odd = left-hand,
 * so the array length must be even (cover … back cover).
 */
export const pages: PageSpec[] = [
  { kind: "cover" },
  { kind: "contents" },
  { kind: "dedication" },
  ...chapters.flatMap<PageSpec>((chapter) => [
    { kind: "people", chapter },
    { kind: "story", chapter },
  ]),
  { kind: "collage" },
  { kind: "closing" },
  { kind: "back" },
];

export const MAGAZINE_TITLE = "Neha & Mukesh · 30th Anniversary";
