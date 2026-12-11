# 2. Research Methodology — Design Science Research (DSR)

## Framework: Hevner et al. (2004) DSR

| Phase | Activity | Output |
|---|---|---|
| 1. Problem Identification | Background review and inspection of the current farmer-selling workflow | Problem statement and research question |
| 2. Objectives | Define measurable goals (latency, awareness, privacy) | Objectives table |
| 3. Design & Development | Architecture, DB schema, RLS policies, filtering logic | System artifact |
| 4. Demonstration | Deployed web application | Working prototype |
| 5. Evaluation | Performance (k6), API correctness checks, and a planned usability study | Evidence report and limitations |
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

## Evaluation Scope
- **Performance:** k6 load test with up to 100 virtual users; record request count, error rate, and latency percentiles.
- **Correctness:** Repeatable API checks for category, price, location, empty-result, and pagination behaviour.
- **Usability:** System Usability Scale (SUS) questionnaire prepared for a later small user study; it has not yet been administered.
- **Privacy:** RLS checklist covering public response fields and ownership restrictions. This is a configuration review, not an independent security certification.

## Tools & Stack
Next.js 16.3.4, React 19.2.8, Supabase (PostgreSQL + RLS), FastAPI, Python 3, Gemini API, Tailwind CSS 4, TypeScript 5.

## Reproducibility
The project source, schema (`supabase/schema.sql`), seeded marketplace data, k6 script, and API-check script are kept in the repository. Run instructions and current limitations are documented in `reproducibility.md`.
