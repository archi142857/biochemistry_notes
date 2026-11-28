// 서버 공통: 무작위 값 · 해시 · 봉인(AES-GCM) · 쿠키 · JSON 답.
// Cloudflare 없이도 돈다(Web Crypto만 쓴다). 시험은 server/tests/util.test.mjs.

const enc = new TextEncoder();
const dec = new TextDecoder();

/** 바이트 → URL에 써도 되는 base64(끝 = 없음) */
export function b64url(bytes) {
  let s = "";
  for (const x of bytes) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
/** URL base64 → 바이트. 틀린 글자면 던진다 */
export function unb64url(s) {
  if (typeof s !== "string" || !/^[A-Za-z0-9_-]*$/.test(s)) throw new Error("base64url");
  const t = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(t + "=".repeat((4 - (t.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
/** 무작위 값(URL base64). 32바이트 → 43자 */
export function randomId(bytes = 32) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return b64url(a);
}
export async function sha256(s) {
  return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s))));
}
/** HMAC-SHA256(열쇠는 URL base64) */
export async function hmac(keyB64, s) {
  const key = await crypto.subtle.importKey("raw", unb64url(keyB64), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(s))));
}
/** AES-GCM 봉인: "iv.암호문" */
export async function seal(keyB64, text) {
  const key = await crypto.subtle.importKey("raw", unb64url(keyB64), "AES-GCM", false, ["encrypt"]);
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(text)));
  return b64url(iv) + "." + b64url(ct);
}
export async function unseal(keyB64, box) {
  const [iv, ct] = String(box || "").split(".");
  const key = await crypto.subtle.importKey("raw", unb64url(keyB64), "AES-GCM", false, ["decrypt"]);
  return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64url(iv) }, key, unb64url(ct)));
}
/** PKCE: verifier의 SHA-256 */
export async function pkceChallenge(verifier) {
  return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(verifier))));
}
/** 길이가 같을 때 글자마다 비교(시간으로 값이 새지 않게) */
export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
/** CSP에 넣는 해시(보통 base64) */
export async function cspHash(text) {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(text)));
  let s = "";
  for (const x of d) s += String.fromCharCode(x);
  return "'sha256-" + btoa(s) + "'";
}

/** 오류: code는 화면이 읽는 짧은 이름 */
export class Fail extends Error {
  constructor(code, status = 400) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

// ---- 쿠키: 모두 __Host- (Secure · Path=/ · Domain 없음) + HttpOnly ----
export function parseCookies(header) {
  const out = {};
  for (const part of String(header || "").split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (k && !(k in out)) out[k] = v;
  }
  return out;
}
export function setCookie(name, value, { maxAge, sameSite = "Strict" } = {}) {
  return `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=${sameSite}${maxAge != null ? `; Max-Age=${Math.floor(maxAge)}` : ""}`;
}
export const clearCookie = (name, sameSite = "Strict") => `${name}=; Path=/; Secure; HttpOnly; SameSite=${sameSite}; Max-Age=0`;

const API_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Referrer-Policy": "no-referrer",
};
export function json(data, status = 200, cookies = []) {
  const h = new Headers(API_HEADERS);
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(JSON.stringify(data), { status, headers: h });
}
export function redirect(location, cookies = []) {
  const h = new Headers({ Location: location, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(null, { status: 302, headers: h });
}
/** 본문 JSON 읽기: 크기 제한, 객체만 */
export async function readJson(req, max = 8192) {
  const n = Number(req.headers.get("Content-Length") || 0);
  if (n > max) throw new Fail("too_big", 413);
  const text = await req.text();
  if (text.length > max) throw new Fail("too_big", 413);
  let v;
  try {
    v = JSON.parse(text || "{}");
  } catch {
    throw new Fail("bad_json");
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new Fail("bad_json");
  return v;
}
/** 이름: 앞뒤 빈칸, 제어 문자 · 보이지 않는 글자 빼고 20자까지 (글자 범위는 코드로 만든다) */
const HIDDEN = new RegExp(
  "[" + [[0x0, 0x1f], [0x7f, 0x9f], [0x200b, 0x200f], [0x2028, 0x202e], [0x2060, 0x206f], [0xfeff, 0xfeff], [0x3164, 0x3164], [0xffa0, 0xffa0]]
    .map(([a, b]) => String.fromCharCode(a) + "-" + String.fromCharCode(b)).join("") + "]",
  "g",
);
export function cleanName(s) {
  return String(s || "").replace(HIDDEN, "").trim().slice(0, 20);
}
