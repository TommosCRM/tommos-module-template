"""The example module in Python: the open notices of a FICTIONAL register. The notices are a small file kept in this
repository (data/fictional-notices.json) and read over raw.githubusercontent.com; no buyer, notice or amount in it is
real. To use this file, set "entry": "find.py" in manifest.json, then run `npx tommos-module check .`."""
from tommos_module import ContractError, a_bid, a_date, a_key, fetch, log, the_cursor

THE_REGISTER = "https://raw.githubusercontent.com/TommosCRM/tommos-module-template/main/data/fictional-notices.json"


def a_notices_page(notice_id):
    return f"https://github.com/TommosCRM/tommos-module-template/blob/main/data/fictional-notices.json#{notice_id}"


def find(context):
    today = a_date(context["now"])
    # The cursor keeps the last day read and the keys of that day: a notice posted later on the same day is still read.
    cursor = the_cursor(context, {"since": "", "keys": []}) or {}
    since = cursor.get("since") or ""
    seen = set(cursor.get("keys") or [])
    answer = fetch(THE_REGISTER)
    if not answer.ok:
        raise RuntimeError(f"The register answered {answer.status}")
    notices = answer.json().get("notices") or []
    log.read("the fictional register", len(notices))
    records = []
    newest = max([since] + [n["posted"] for n in notices])
    keys_of_the_newest_day = sorted(n["id"] for n in notices if n["posted"] == newest)
    for n in notices:
        if since and (n["posted"] < since or (n["posted"] == since and n["id"] in seen)):
            continue
        # Only open notices: open, and not past their due date.
        if n["status"] != "open":
            log.skipped(n["id"], f"the notice is {n['status']}, not open")
            continue
        if n["due"] < today:
            log.skipped(n["id"], f"its due date {n['due']} has passed")
            continue
        value = n.get("value")
        fields = dict(
            source="fictional-register",
            key=a_key(n["id"]),
            matched="an open notice of the fictional register",
            title=n["title"],
            buyer={"name": n["buyer"]},
            # A real code: the fictional buyers of the register stand in the United Kingdom.
            country=n["country"],
            due_date=n["due"],
            posted_date=n["posted"],
            source_url=a_notices_page(n["id"]),
            description=n.get("text"),
            value_estimate={"low": value["amount"], "high": value["amount"], "currency": value["currency"]} if value else None,
        )
        try:
            records.append(a_bid(**fields))
        except ContractError as e:
            # Give it back: Tommos refuses it with its reasons, and the trial report shows them.
            records.append(e.record)
    keys = sorted(seen | set(keys_of_the_newest_day)) if newest == since else keys_of_the_newest_day
    return {"records": records, "cursor": {"since": newest, "keys": keys}}
