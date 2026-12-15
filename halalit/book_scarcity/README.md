# Halalit book scarcity tracker

Tracks whether affiliate-linked titles are **gradually** harder to buy, using **approved APIs only** — no retailer HTML scraping.

## Data

- Append-only **snapshots** per provider check (never overwrites history).
- Derived **status** from trend logic across multiple checks (single stock blips ignored).

Statuses: Widely Available, Availability Declining, Getting Harder to Find, Scarce, Preservation Priority, Insufficient Data.

## Providers

| Provider | Env | Role |
|----------|-----|------|
| `amazon` | `HALALIT_AMAZON_PAAPI_*`, `HALALIT_AMAZON_ASSOCIATE_TAG` | New/used offers via Product Advertising API 5 |
| `bookshop` | `HALALIT_BOOKSHOP_API_BASE`, `HALALIT_BOOKSHOP_API_KEY` | Stub until official feed wired |
| `open_library` | (none) | ISBN/edition identity — not retail stock |

Do not store full Amazon catalog dumps; snapshots keep minimal fields only.

## Watchlist

Syncs from `halalit/www/halalit-amazon-affiliate.js` (regex + ASIN from short links). Override with `book_scarcity/config/watchlist.json`.

## Schedule

```bash
HALALIT_SCARCITY_JOBS=1
HALALIT_SCARCITY_JOB_HOURS=24   # default
HALALIT_SCARCITY_MAX_BOOKS_PER_RUN=40
```

Owner: `POST /api/owner/scarcity/run`, `GET /api/owner/scarcity/dashboard`

Public: `GET /api/book/scarcity?title=&author=`

## DB

Same SQLite as accounts (`HALALIT_ACCOUNTS_DB` / `HALALIT_SCARCITY_DB`).