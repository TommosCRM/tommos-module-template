// The example of a prospect module in TypeScript: the products launched on Hacker News with «Show HN» (the free, public
// Algolia search of Hacker News, no key). Each launch with its own website is one company. To use this file, set
// "entry": "find.ts" in manifest.json.
import { aDate, aDomain, aProspect, ContractError, fetch, log, theCursor } from "@tommos/module-sdk";

const SEARCH = "https://hn.algolia.com/api/v1/search_by_date";
const A_PAGE = 50;
const PAGES = 3;
// A launch on one of these hosts has no website of its own: it is not a company's site.
const NOT_A_COMPANY = ["github.com", "gitlab.com", "codeberg.org", "huggingface.co", "youtube.com", "medium.com", "substack.com", "news.ycombinator.com", "apps.apple.com", "play.google.com"];
const NOT_A_COMPANY_ENDS = [".github.io", ".substack.com", ".vercel.app", ".netlify.app", ".pages.dev"];

type Hit = { objectID: string; title?: string; url?: string; created_at?: string; created_at_i?: number; points?: number };

/** The product's name: the title after «Show HN:», up to its first dash, colon or comma. */
const theName = (title: string) => title.replace(/^\s*show hn\s*:\s*/i, "").split(/\s+[–—-]\s+|:\s|,\s/)[0].trim().slice(0, 300);

export async function find(context: { cursor?: { since?: number } | null; now: string }) {
  const since: number = theCursor(context, { since: Math.floor(Date.parse(context.now) / 1000) - 3600 }).since;
  const records: unknown[] = [];
  let newest = since;
  for (let page = 0; page < PAGES; page++) {
    const answer = await fetch(`${SEARCH}?tags=show_hn&numericFilters=created_at_i%3E${since}&hitsPerPage=${A_PAGE}&page=${page}`);
    if (!answer.ok) throw new Error(`Hacker News search answered ${answer.status}`);
    const data = answer.json() as { hits?: Hit[]; nbPages?: number };
    const hits = data.hits ?? [];
    log.read(`Hacker News, the Show HN launches since ${since}, page ${page + 1}`, hits.length);
    for (const hit of hits) {
      newest = Math.max(newest, Number(hit.created_at_i ?? 0));
      const domain = aDomain(hit.url ?? "");
      if (!domain) {
        log.skipped(hit.objectID, "the launch links to no website");
        continue;
      }
      if (NOT_A_COMPANY.includes(domain) || NOT_A_COMPANY_ENDS.some((e) => domain.endsWith(e))) {
        log.skipped(hit.objectID, `${domain} is not a company's own website`);
        continue;
      }
      const fields = {
        domain,
        name: theName(hit.title ?? "") || domain,
        matched: "a Show HN launch with its own website",
        evidence: [{ what: "Launched on Hacker News (Show HN)", url: `https://news.ycombinator.com/item?id=${hit.objectID}`, date: aDate(hit.created_at), quote: (hit.title ?? "").slice(0, 1000) }],
        score: hit.points,
      };
      try {
        records.push(aProspect(fields));
      } catch (e) {
        if (e instanceof ContractError) records.push(e.record);
        else throw e;
      }
    }
    if (page + 1 >= Number(data.nbPages ?? 0)) break;
  }
  return { records, cursor: { since: newest } };
}
