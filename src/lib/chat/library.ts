import { readFile } from "node:fs/promises";
import path from "node:path";
import MiniSearch from "minisearch";
import type { SearchDoc } from "@/lib/search";

const stop = new Set("a an the to from is are were was in of at as with for it that by be about this have what when how do does can and or me i my tell please would why should did some which who according allahcall".split(" "));
function tokenize(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/['’‘ʿ]/g, "").match(/[\p{L}\p{N}]+/gu) ?? [];
}

async function loadIndex() {
  const data: SearchDoc[] = JSON.parse(await readFile(path.join(process.cwd(), "build/chat-library.json"), "utf8"));
  const index = new MiniSearch<SearchDoc>({
    fields: ["page", "section", "text"],
    storeFields: ["page", "section", "text", "url"],
    tokenize,
    processTerm: (term) => stop.has(term) ? null : term,
  });
  index.addAll(data);
  return index;
}

let ready: ReturnType<typeof loadIndex> | undefined;
export async function findPassages(query: string): Promise<SearchDoc[]> {
  ready ??= loadIndex().catch((error) => { ready = undefined; throw error; });
  const index = await ready;
  const hits = index.search(query, { boost: { page: 2, section: 2 }, fuzzy: (term) => term.length > 5 ? 0.15 : false });
  const selected: SearchDoc[] = [];
  const perUrl = new Map<string, number>();
  for (const hit of hits) {
    if (hit.score < hits[0].score * 0.18) break;
    const count = perUrl.get(hit.url) ?? 0;
    if (count >= 3) continue;
    selected.push({ id: hit.id, page: hit.page, section: hit.section, text: hit.text.slice(0, 2200), url: hit.url });
    perUrl.set(hit.url, count + 1);
    if (selected.length === 7) break;
  }
  return selected;
}
