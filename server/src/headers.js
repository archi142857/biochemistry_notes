// 사이트 파일(정적 자산)에 붙이는 보안 머리말. HTML에는 CSP를 붙이고,
// 페이지 안 <script>(import map · 테마)는 그때그때 해시를 계산해 넣는다(따로 빌드할 것이 없게).

import { cspHash } from "./util.js";

const INLINE = /<script(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi;

export async function cspFor(html) {
  const hashes = [];
  for (const m of html.matchAll(INLINE)) hashes.push(await cspHash(m[1]));
  return [
    "default-src 'self'",
    `script-src 'self' ${[...new Set(hashes)].join(" ")}`.trim(),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

const BASE = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Strict-Transport-Security": "max-age=31536000",
};

export async function secureAsset(request, env) {
  const res = await env.ASSETS.fetch(request);
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(BASE)) h.set(k, v);
  const type = h.get("Content-Type") || "";
  // 304(바뀌지 않음)는 몸이 없으니 CSP를 새로 만들지 않는다. 브라우저는 처음 받은 답의 CSP를 그대로 쓴다
  if (!type.includes("text/html") || request.method === "HEAD" || res.status === 304 || !res.body) return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  // 이 서버에서 연 페이지라는 표시: 화면은 이것이 있을 때만 /api(로그인)를 찾는다(GitHub Pages 판은 찾지 않음)
  const html = (await res.text()).replace("</head>", '<meta name="bn-api" content="1">\n</head>');
  h.set("Content-Security-Policy", await cspFor(html));
  h.set("Cache-Control", "no-cache");
  h.delete("Content-Length");
  return new Response(html, { status: res.status, statusText: res.statusText, headers: h });
}
