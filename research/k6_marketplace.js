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
  const res = http.get("https://kisan-market-ai.vercel.app/api/marketplace?category=Vegetables&minPrice=10&sort=price_asc&page=1&limit=9");
  check(res, { "status 200": (r) => r.status === 200, "has products": (r) => JSON.parse(r.body).products !== undefined });
  sleep(1);
}