# 3. Evaluation Evidence and Next Steps

## A. Performance: completed preliminary k6 run

The project team reported the following run against the deployed marketplace endpoint:

| Measure | Observed value |
| --- | --- |
| Maximum simulated users | 100 virtual users |
| Total requests | 3,753 |
| HTTP request failures | 0% reported |
| p95 response time | 2.15 seconds |

This shows that the endpoint remained available during the reported run. However, the configured performance target is `p(95) < 500 ms`, so the observed p95 latency **does not meet that target**. This must be described as a performance-improvement area, not as a passed latency threshold. The raw k6 console export should be saved with the project before any formal paper submission.

## B. Re-running the performance test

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

## C. API correctness checks

Script: `research/filter_correctness.mjs` (run with `node research/filter_correctness.mjs`). It verifies:
- Category filter returns only that category.
- Price range returns products within [min,max].
- Combined filters (category + state + price) return intersection.
- Empty result returns total=0, totalPages=1.
- Pagination: page 2 returns next slice, no overlap with page 1.

## D. Usability: not yet conducted

Document as limitation: "Usability evaluation has not yet been conducted. A System Usability Scale questionnaire is prepared in `sus_questionnaire.md` for a future study."

## E. Privacy / RLS review checklist
- [ ] Anonymous user cannot read non-active rows.
- [ ] User A cannot update/delete User B's listing.
- [ ] Inquiry insert allowed for authenticated; read restricted to seller.
- [ ] No phone/email in public marketplace payload.
