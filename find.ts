// The example module: the open notices of a FICTIONAL register. The notices are a small file kept in this repository
// (data/fictional-notices.json) and read over raw.githubusercontent.com; no buyer, notice or amount in it is real. Put
// your own logic here: your source, your own filter, your own fields. Run `npx tommos-module check .`.
import { aBid, aDate, aKey, ContractError, fetch, log, theCursor } from "@tommos/module-sdk";

const THE_REGISTER = "https://raw.githubusercontent.com/TommosCRM/tommos-module-template/main/data/fictional-notices.json";
const A_NOTICES_PAGE = (id: string) => `https://github.com/TommosCRM/tommos-module-template/blob/main/data/fictional-notices.json#${id}`;

type Notice = { id: string; status: string; title: string; buyer: string; country: string; posted: string; due: string; value?: { amount: number; currency: string }; text?: string };

export async function find(context: { cursor?: { since?: string; keys?: string[] } | null; now: string }) {
  const today = aDate(context.now)!;
  // The cursor keeps the last day read and the keys of that day: a notice posted later on the same day is still read.
  const cursor = theCursor(context, { since: "", keys: [] as string[] });
  const since = cursor.since ?? "";
  const seen = new Set(cursor.keys ?? []);
  const answer = await fetch(THE_REGISTER);
  if (!answer.ok) throw new Error(`The register answered ${answer.status}`);
  const notices = (answer.json() as { notices?: Notice[] }).notices ?? [];
  log.read("the fictional register", notices.length);
  const records: unknown[] = [];
  let newest = since;
  for (const n of notices) if (n.posted > newest) newest = n.posted;
  const keysOfTheNewestDay = notices.filter((n) => n.posted === newest).map((n) => n.id).sort();
  for (const n of notices) {
    if (since && (n.posted < since || (n.posted === since && seen.has(n.id)))) continue;
    // Only open notices: open, and not past their due date.
    if (n.status !== "open") {
      log.skipped(n.id, `the notice is ${n.status}, not open`);
      continue;
    }
    if (n.due < today) {
      log.skipped(n.id, `its due date ${n.due} has passed`);
      continue;
    }
    const fields = {
      source: "fictional-register",
      key: aKey(n.id),
      matched: "an open notice of the fictional register",
      title: n.title,
      buyer: { name: n.buyer },
      // A real code: the fictional buyers of the register stand in the United Kingdom.
      country: n.country,
      due_date: n.due,
      posted_date: n.posted,
      source_url: A_NOTICES_PAGE(n.id),
      description: n.text,
      value_estimate: n.value ? { low: n.value.amount, high: n.value.amount, currency: n.value.currency } : undefined,
    };
    try {
      records.push(aBid(fields));
    } catch (e) {
      // Give it back: Tommos refuses it with its reasons, and the trial report shows them.
      if (e instanceof ContractError) records.push(e.record);
      else throw e;
    }
  }
  return { records, cursor: { since: newest, keys: newest === since ? [...new Set([...seen, ...keysOfTheNewestDay])].sort() : keysOfTheNewestDay } };
}
