import { cacheLife } from "next/cache";

const API = "https://db.ygoprodeck.com/api/v7/cardinfo.php";

export type Card = {
  id: number;
  name: string;
  type: string;
  frameType: string;
  desc: string;
  race: string;
  atk: number | null;
  def: number | null;
  level: number | null;
  linkval: number | null;
  attribute: string | null;
  imageUrl: string;
  imageSmall: string;
};

export type Suggestion = Pick<Card, "id" | "name" | "type" | "imageSmall">;

type RawCard = {
  id: number;
  name: string;
  type: string;
  frameType: string;
  desc: string;
  race: string;
  atk?: number;
  def?: number;
  level?: number;
  linkval?: number;
  attribute?: string;
  card_images?: { image_url: string; image_url_small: string }[];
};

function toCard(raw: RawCard): Card {
  const img = raw.card_images?.[0];
  return {
    id: raw.id,
    name: raw.name,
    type: raw.type,
    frameType: raw.frameType,
    desc: raw.desc,
    race: raw.race,
    atk: raw.atk ?? null,
    def: raw.def ?? null,
    level: raw.level ? raw.level : null,
    linkval: raw.linkval ?? null,
    attribute: raw.attribute ?? null,
    imageUrl: img?.image_url ?? "",
    imageSmall: img?.image_url_small ?? "",
  };
}

/** Fetches from YGOPRODeck. Returns [] when the API reports no match (HTTP 400). */
async function query(params: Record<string, string>): Promise<RawCard[]> {
  const url = `${API}?${new URLSearchParams(params)}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (res.status === 400) return [];
  if (!res.ok) throw new Error(`YGOPRODeck error ${res.status}`);
  const json = (await res.json()) as { data?: RawCard[] };
  return json.data ?? [];
}

export async function searchCards(q: string): Promise<Suggestion[]> {
  "use cache";
  cacheLife("days");
  const raw = await query({ fname: q });
  const needle = q.toLowerCase();
  // Prefer names that start with the query, then shorter names.
  return raw
    .map(toCard)
    .sort((a, b) => {
      const as = a.name.toLowerCase().startsWith(needle) ? 0 : 1;
      const bs = b.name.toLowerCase().startsWith(needle) ? 0 : 1;
      return as - bs || a.name.length - b.name.length;
    })
    .slice(0, 10)
    .map(({ id, name, type, imageSmall }) => ({ id, name, type, imageSmall }));
}

export async function getCard(name: string): Promise<Card | null> {
  "use cache";
  cacheLife("days");
  const raw = await query({ name });
  return raw[0] ? toCard(raw[0]) : null;
}
