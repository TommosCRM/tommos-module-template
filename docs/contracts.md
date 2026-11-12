---
title: The contracts
description: Each record a module gives back holds the contract of its kind, Bid or Prospect, version 1, field by field.
---

Tommos checks each record against the contract of its kind. A record that fails is refused with its reason, and the
others go on ([check d](check.md#d-the-records)). The builders `aBid` and `aProspect` of [the tools](tools.md#the-builders)
make a record of the contract and say why one fails.

The contracts are JSON Schemas, published at `https://app.tommos.ai/modules/contracts/bid.v1.json` and
`https://app.tommos.ai/modules/contracts/prospect.v1.json`, and in the tools under `contracts/`.

## Bid, version 1

A bid is one record per `source` and `key`.

| Field | Required | What it holds |
| --- | --- | --- |
| `source` | yes | Where the bid comes from: one of the manifest's `record_sources`, such as `fictional-register`. Never `highergov`, nor a source another module of the workspace names |
| `key` | yes | The bid's own id at its source, such as the notice's id, at most 200 characters |
| `matched` | yes | The rule of your module that took this bid, as a fact: «an open notice of the fictional register», «CPV 72254, software testing» |
| `title` | yes | The notice's own title, at most 500 characters |
| `buyer` | yes | `{ "name": "...", "key": "...", "type": "..." }`; `name` is required |
| `source_url` | yes | The notice on the source's own site, `http` or `https` |
| `contact_email` | no | The buyer's contact, an email address |
| `due_date` | no | The day bids are due, `YYYY-MM-DD` |
| `posted_date` | no | The day the notice was posted, `YYYY-MM-DD` |
| `summary` | no | A short text of the notice |
| `description` | no | The notice's whole text, at most 100000 characters |
| `documents` | no | Each file of the notice: `{ "name": "...", "url": "..." }`, at most 100 |
| `value_estimate` | no | `{ "low": 1000, "high": 5000, "currency": "GBP" }`; `currency` is required, ISO 4217 |
| `country` | no | The buyer's country, ISO 3166 alpha-2: `GB`, `US`. The log of Tommo Bids shows its flag |
| `naics`, `cpv`, `opp_type` | no | The notice's codes and its kind of procedure |
| `place` | no | `{ "city": "...", "region": "..." }` |

A bid of the example's fictional register (no buyer, notice or amount in it is real):

```json
{
  "source": "fictional-register",
  "key": "FN-0001",
  "matched": "an open notice of the fictional register",
  "title": "Testing of the citizen portal (fictional)",
  "buyer": { "name": "The Borough of Nowhere (fictional)" },
  "due_date": "2026-12-01",
  "posted_date": "2026-11-09",
  "source_url": "https://github.com/TommosCRM/tommos-module-template/blob/main/data/fictional-notices.json#FN-0001",
  "description": "A fictional notice: the borough asks for the testing of its citizen portal before it opens.",
  "value_estimate": { "low": 40000, "high": 40000, "currency": "GBP" }
}
```

A record never carries a secret: neither the value of a secret of the source, nor a link with a credential in its
query (such as `?token=`). Tommos refuses such a record with its reason.

## Prospect, version 1

A prospect is one company, one record per module and domain. Two modules that find the same domain make one card on
the board **Prospects**, with the evidence of both.

| Field | Required | What it holds |
| --- | --- | --- |
| `domain` | yes | The company's own website: lower case, no `www`, no path, such as `acme.io` |
| `name` | yes | The company's name, at most 300 characters |
| `matched` | yes | The rule of your module that took this company, as a fact |
| `evidence` | yes | 1 to 50 facts: `{ "what": "...", "url": "...", "date": "YYYY-MM-DD", "quote": "..." }`; `what` and `url` are required |
| `segment` | no | A segment your module gives as a fact, at most 100 characters |
| `score` | no | A number your module gives as a fact |
| `country` | no | ISO 3166 alpha-2 |
| `people` | no | Each person you know: `{ "name": "...", "title": "...", "email": "...", "url": "..." }` |

Evidence is a fact, never an opinion: what happened, the link where it stands, its day, and a quote of the source's own
words.

```json
{
  "domain": "jobworth.io",
  "name": "JobWorth",
  "matched": "a Show HN launch with its own website",
  "evidence": [
    {
      "what": "Launched on Hacker News (Show HN)",
      "url": "https://news.ycombinator.com/item?id=50453700",
      "date": "2026-11-11",
      "quote": "Show HN: JobWorth, paste a job description, see how hard it is to get"
    }
  ],
  "score": 1
}
```
