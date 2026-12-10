# 2. Research Methodology — Design Science Research (DSR)

## Framework: Hevner et al. (2004) DSR

| Phase | Activity | Output |
|---|---|---|
| 1. Problem Identification | Literature review + 5 informal farmer interviews (phone) | Problem statement, RQ |
| 2. Objectives | Define measurable goals (latency, awareness, privacy) | Objectives table |
| 3. Design & Development | Architecture, DB schema, RLS policies, filtering logic | System artifact |
| 4. Demonstration | Deployed web app + demo video | Working prototype |
| 5. Evaluation | Performance (k6), correctness (automated tests), usability (SUS, student proxies) | Metrics report |
| 6. Communication | Abstract, poster, podium, paper | Research outputs |

## System Architecture

```
[Farmer/Buyer Browser]
        |
        v
[Next.js 16 Frontend (React 19)]  --SSR-->  [Next.js API Routes]
                                                  |
                                                  v
                                    [Supabase PostgreSQL + RLS]
                                    (marketplace_products, product_inquiries, farmer_profiles)
                                                  |
                                                  v
                                    [FastAPI Mandi Service]  <--->  [mandi_data.csv (APMC)]
                                                  |
                                                  v
                                    [Gemini Advisory Layer]  (ai-assistant route)
```

## Database Design
- `marketplace_products` (14 seeded, indexed on status+category, state+district, price_per_unit, created_at, crop_name)
- `product_inquiries` (RLS: buyer insert, seller read own)
- `farmer_profiles` (RLS: owner read/write)

## Security Model (RLS)
- Public read: `status = 'active'` only.
- Insert/Update/Delete: `auth.uid() = seller_id`.
- Inquiries: buyer can insert; seller reads own; no public exposure of phone/email.

## Filtering Algorithm
Server-side PostgREST query builders with `.range(from,to)` + `{count:"exact"}`. Filters applied as SQL WHERE clauses (category IN, price gte/lte, ilike search, etc.) — no client-side filtering of full table.

## Evaluation Design
- **Performance:** k6 load test, 100 concurrent users, 1000 requests; measure p50/p95/p99 latency, throughput, error rate.
- **Correctness:** Automated test suite verifying filter combinations return expected subsets.
- **Usability:** System Usability Scale (SUS) with 5-8 student proxy users (honest limitation noted).
- **Privacy:** RLS policy audit checklist.

## Tools & Stack
Next.js 16.3.4, React 19.2.8, Supabase (PostgreSQL + RLS), FastAPI, Python 3, Gemini API, Tailwind CSS 4, TypeScript 5.

## Reproducibility
All code, schema (`supabase/schema.sql`), seed data, and test scripts in repo. Model version + prompt templates documented in `research/reproducibility.md`.
EOF