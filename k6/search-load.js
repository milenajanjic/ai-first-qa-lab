import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE_URL || 'http://localhost:3001';

export const options = {
  stages: [
    { duration: '20s', target: 20 }, // ramp up to 20 virtual users
    { duration: '40s', target: 20 }, // hold the peak
    { duration: '10s', target: 0 },  // ramp down
  ],
  thresholds: {
    // Observed healthy p95 ~47ms at 20 VUs; 200ms = ~4x headroom, so it catches real degradation, not noise.
    http_req_duration: ['p(95)<200'],
    // Fewer than 1% failed requests.
    http_req_failed: ['rate<0.01'],
    // Nearly all functional checks (status 200, product data present) must pass.
    checks: ['rate>0.99'],
  },
};

export default function () {
  const res = http.get(`${BASE}/rest/products/search?q=juice`);
  check(res, {
    'status is 200': (r) => r.status === 200,
    'returns product data': (r) => r.body.includes('"data"'),
  });
  sleep(1); // each virtual user pauses 1s between requests, like a real person
}