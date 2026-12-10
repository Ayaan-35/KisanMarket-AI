# 3. Evaluation Framework

## A. Performance (k6 load test)

Install k6 (https://k6.io/docs/get-started/installation/), then run:

```bash
k6 run research/k6_marketplace.js
```

Script `research/k6_marketplace.js`:
```js
import http from "k6/http";
import { check, sleep } from "k6";
export const options = {
  stages: [
    { duration: "30s", target: 50 },
    { duration: "1m", target: 100 },
    { duration: "30s", target: 0 },
  ],
  thresholds: { http_req_duration: ["p(95)<500"], http_req_failed: ["rate<0.01"] },
};
export default function () {
  const res = http.get("http://localhost:3000/api/marketplace?category=Vegetables&minPrice=10&sort=price_asc&page=1&limit=9");
  check(res, { "status 200": (r) => r.status === 200, "has products": (r) => JSON.parse(r.body).products !== undefined });
  sleep(1);
}
```

Record: p50, p95, p99 latency; throughput (req/s); error rate.

## B. Correctness (automated)

Test file: `research/filter_correctness.test.ts` (run with `npx jest` or vitest). Verifies:
- Category filter returns only that category.
- Price range returns products within [min,max].
- Combined filters (category + state + price) return intersection.
- Empty result returns total=0, totalPages=1.
- Pagination: page 2 returns next slice, no overlap with page 1.

## C. Usability (SUS) — SKIPPED (no proxy users available)

Document as limitation: "Usability evaluation deferred; System Usability Scale questionnaire prepared in research/sus_questionnaire.md for future field study."

## D. Privacy / RLS Audit Checklist
- [ ] Anonymous user cannot read non-active rows.
- [ ] User A cannot update/delete User B's listing.
- [ ] Inquiry insert allowed for authenticated; read restricted to seller.
- [ ] No phone/email in public marketplace payload.
EOF