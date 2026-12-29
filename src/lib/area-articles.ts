import { areas, type Area } from "./areas";
import { articles, type LocalArticle } from "./articles";

// Which articles belong to which coverage-area page (/area/<slug>/).
// Used to link area pages to their articles and articles back to their area.
// An article should appear under one area only; unknown slugs are ignored.
const AREA_ARTICLES: Record<string, string[]> = {
  "ismailia-city": [
    "winch-rescue-ismailia-city", "rescue-hay-awal", "rescue-hay-thani", "rescue-hay-thaleth",
    "rescue-hay-salam", "rescue-university-area", "rescue-efreng", "rescue-araysheya",
    "rescue-sheikh-zayed-ismailia", "rescue-ard-el-gameyat", "rescue-nemra-6", "rescue-hay-el-osra",
    "rescue-mahatta-gedida", "rescue-beaches-ismailia", "rescue-abu-atwa", "rescue-ein-ghosein",
    "rescue-kilo-11", "rescue-ismailia-ring-road", "winch-mustaqbal-city",
  ],
  "new-ismailia": ["winch-new-ismailia", "rescue-tahya-misr-tunnels", "rescue-ismailia-arish-road"],
  fayed: ["winch-fayed-ismailia", "rescue-abu-sultan", "rescue-fanara", "rescue-kasfreet", "rescue-deversoir", "rescue-lakes-road"],
  "qantara-east": ["winch-rescue-qantara-east-alammar", "winch-rescue-qantara-alammar", "winch-qantara-east", "rescue-qantara-arish-road", "rescue-peace-bridge", "rescue-gelbana", "rescue-taqaddum"],
  "qantara-west": ["winch-rescue-qantara-west-alammar", "winch-rescue-qantara-alammar", "winch-qantara-west", "rescue-fardan", "rescue-ballah", "rescue-abu-khalifa"],
  "abu-suwayr": ["winch-abu-suweir", "rescue-mahsama", "rescue-manayef", "rescue-qorsh", "rescue-zahriya"],
  "tal-el-kebir": ["winch-tel-el-kebir", "rescue-saba-abar", "rescue-wasfiya", "rescue-ismailia-zagazig-road", "winch-ismailia-zagazig-agricultural-road"],
  qassasin: ["rescue-qassasin"],
  "nefisha-serapeum": ["rescue-nafisha", "rescue-sarabium", "rescue-dabeya"],
  "10th-of-ramadan-city": ["winch-rescue-sharqia-alammar", "winch-tenth-ramadan-industrial"],
  "10th-industrial-zones": ["rescue-tenth-industrial"],
  belbeis: ["winch-rescue-sharqia-alammar"],
  "10th-residential": ["rescue-tenth-hay-awal"],
  "30-june-axis": ["winch-june-30-axis", "rescue-june-30-axis", "winch-june-30-axis-breakdown-safety-guide"],
  "cairo-ismailia-desert-road": ["winch-ismailia-cairo-desert-road", "rescue-cairo-ismailia-road"],
  "ismailia-suez-road": ["winch-ismailia-suez-road", "rescue-ismailia-suez-road", "rescue-treaty-road"],
  "ismailia-portsaid-road": ["winch-ismailia-port-said-road", "rescue-ismailia-portsaid-road"],
};

// General guides shown when an area has few articles of its own.
const GENERAL_GUIDES = [
  "share-location-for-tow", "flatbed-vs-tow", "highway-breakdown-safety",
  "confirm-transport-cost", "prepare-for-tow", "night-breakdown",
];

const articleBySlug = new Map(articles.map((a) => [a.slug, a]));
const areaBySlugMap = new Map(areas.map((a) => [a.slug, a]));
const areaOfArticle = new Map<string, Area>();
for (const [areaSlug, slugs] of Object.entries(AREA_ARTICLES)) {
  const area = areaBySlugMap.get(areaSlug);
  if (!area) continue;
  for (const s of slugs) if (!areaOfArticle.has(s)) areaOfArticle.set(s, area);
}

const pick = (slugs: string[]) =>
  slugs.map((s) => articleBySlug.get(s)).filter((a): a is LocalArticle => Boolean(a));

/** Articles about this area, topped up with general guides to at least `min`. */
export function articlesForArea(areaSlug: string, min = 4): LocalArticle[] {
  const own = pick(AREA_ARTICLES[areaSlug] ?? []);
  if (own.length >= min) return own;
  const extra = pick(GENERAL_GUIDES).filter((a) => !own.includes(a));
  return [...own, ...extra.slice(0, min - own.length)];
}

/** The coverage area an article belongs to, if any. */
export function areaForArticle(articleSlug: string): Area | undefined {
  return areaOfArticle.get(articleSlug);
}

/**
 * Related articles: others from the same area first, then the articles that
 * follow this one in the list (wrapping), so every article gets linked from
 * a few others instead of all pages linking to the same four.
 */
export function relatedArticles(slug: string, count = 6): LocalArticle[] {
  const area = areaOfArticle.get(slug);
  const sameArea = area ? pick(AREA_ARTICLES[area.slug] ?? []).filter((a) => a.slug !== slug) : [];
  const index = articles.findIndex((a) => a.slug === slug);
  const following: LocalArticle[] = [];
  for (let step = 1; step < articles.length && following.length < count; step++) {
    const a = articles[(index + step) % articles.length];
    if (a && a.slug !== slug && !sameArea.includes(a)) following.push(a);
  }
  const fromArea = sameArea.slice(0, Math.ceil(count / 2));
  return [...fromArea, ...following].slice(0, count);
}
