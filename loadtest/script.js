import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 100,        // minimum 100 VUs
  duration: "30s", // adjust as needed
};

const BASE_URL = __ENV.BASE_URL || "http://127.0.0.1:5000";

export default function () {
  // Login
  const loginRes = http.post(`${BASE_URL}/api/login`, JSON.stringify({ email: "test@test.com", password: "1234" }), {
    headers: { "Content-Type": "application/json" },
  });
  check(loginRes, { "login status 200": (r) => r.status === 200 });
  const token = loginRes.json("token");

  // Create a post
  const payload = JSON.stringify({ text: `loadtest post from VU ${__VU} iter ${__ITER}` });
  const postRes = http.post(`${BASE_URL}/api/posts`, payload, {
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  });
  check(postRes, { "post created": (r) => r.status === 201 });

  sleep(1);
}
