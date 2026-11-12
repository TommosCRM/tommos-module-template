"""The example of a prospect module: the products launched on Hacker News with «Show HN» (the free, public Algolia
search of Hacker News, no key). Each launch with its own website is one company. Put your own logic here."""
import re
from datetime import datetime

from tommos_module import ContractError, a_date, a_domain, a_prospect, fetch, log, the_cursor

SEARCH = "https://hn.algolia.com/api/v1/search_by_date"
A_PAGE = 50
PAGES = 3
# A launch on one of these hosts has no website of its own: it is not a company's site.
NOT_A_COMPANY = ("github.com", "gitlab.com", "codeberg.org", "huggingface.co", "youtube.com", "medium.com",
                 "substack.com", "news.ycombinator.com", "apps.apple.com", "play.google.com")
NOT_A_COMPANY_ENDS = (".github.io", ".substack.com", ".vercel.app", ".netlify.app", ".pages.dev")


def the_name(title):
    """The product's name: the title after «Show HN:», up to its first dash, colon or comma."""
    t = re.sub(r"^\s*show hn\s*:\s*", "", title, flags=re.I)
    return re.split(r"\s+[–—-]\s+|:\s|,\s", t, maxsplit=1)[0].strip()[:300]


def find(context):
    since = the_cursor(context, {"since": int(datetime.fromisoformat(context["now"].replace("Z", "+00:00")).timestamp()) - 3600})["since"]
    records, newest = [], since
    for page in range(PAGES):
        answer = fetch(f"{SEARCH}?tags=show_hn&numericFilters=created_at_i%3E{since}&hitsPerPage={A_PAGE}&page={page}")
        if not answer.ok:
            raise RuntimeError(f"Hacker News search answered {answer.status}")
        data = answer.json()
        hits = data.get("hits") or []
        log.read(f"Hacker News, the Show HN launches since {since}, page {page + 1}", len(hits))
        for hit in hits:
            newest = max(newest, int(hit.get("created_at_i") or 0))
            domain = a_domain(hit.get("url") or "")
            if not domain:
                log.skipped(hit["objectID"], "the launch links to no website")
                continue
            if domain in NOT_A_COMPANY or domain.endswith(NOT_A_COMPANY_ENDS):
                log.skipped(hit["objectID"], f"{domain} is not a company's own website")
                continue
            fields = dict(
                domain=domain,
                name=the_name(hit.get("title") or "") or domain,
                matched="a Show HN launch with its own website",
                evidence=[{
                    "what": "Launched on Hacker News (Show HN)",
                    "url": f"https://news.ycombinator.com/item?id={hit['objectID']}",
                    "date": a_date(hit.get("created_at")),
                    "quote": (hit.get("title") or "")[:1000],
                }],
                score=hit.get("points"),
            )
            try:
                records.append(a_prospect(**fields))
            except ContractError as e:
                records.append(e.record)
        if page + 1 >= int(data.get("nbPages") or 0):
            break
    return {"records": records, "cursor": {"since": newest}}
