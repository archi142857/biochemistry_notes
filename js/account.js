/* 로그인 · 기록 동기화. 생화학 노트 전용 서버(server/)가 같은 주소에 있을 때만 켜진다.
   - 로그인 상태는 서버가 HttpOnly 쿠키로 둔다. 이 화면은 토큰을 보지도 저장하지도 않는다.
   - 로그인하면 서버의 기록과 이 기기의 기록을 merge.js로 합쳐 양쪽을 같게 맞춘다.
   - GitHub Pages처럼 서버가 없는 곳에서는 /api가 없으니 아무것도 하지 않는다(기록은 이 브라우저에만).
     GitHub Pages 사본이면 A.away에 주 주소를 넣어, 머리의 로그인 버튼이 주 주소로 안내하게 한다. */
import { store } from './store.js';
import { mergeState, sameState } from './merge.js';

const A = { avail: null, away: '', providers: [], user: null, signup: null, sync: 'off', at: 0, rev: 0, err: '' };
/* 주 주소(로그인 서버가 있는 Worker). Worker 이름을 바꾸면 여기도 바꾼다 */
export const MAIN_SITE = 'https://biochemistry-notes.youngpyo.workers.dev';
/* GitHub Pages 사본에서 보던 화면을 주 주소에서 여는 주소(/biochemistry_notes 앞머리를 뗀다) */
export const mainHref = () => MAIN_SITE + location.pathname.replace(/^\/biochemistry_notes(?=\/|$)/, '') + location.hash;
const subs = new Set();
const tell = () => subs.forEach((f) => { try { f(A); } catch (e) { /* 그리기 오류는 무시 */ } });
export const acct = () => A;
export const onAcct = (f) => { subs.add(f); return () => subs.delete(f); };

const NAMES = { google: 'Google', kakao: '카카오', test: '시험용' };
export const providerName = (p) => NAMES[p] || p;

async function api(path, { method = 'GET', body, keepalive = false } = {}) {
  const res = await fetch('/api' + path, {
    method, credentials: 'same-origin', cache: 'no-store', keepalive,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  return { ok: res.ok, status: res.status, data: data || {} };
}

/* 처음 한 번: 서버가 있는지, 로그인해 있는지 */
let started = null;
export function initAccount() {
  if (started) return started;
  started = (async () => {
    /* 생화학 노트 서버가 낸 페이지에만 이 표시가 있다. 없으면(GitHub Pages 등) /api를 찾지도 않는다 */
    if (!document.querySelector('meta[name="bn-api"]')) { A.avail = false; A.away = /\.github\.io$/.test(location.hostname) ? MAIN_SITE : ''; tell(); return A; }
    try {
      const r = await api('/hello');
      if (!r.ok || r.data.app !== 'biochemistry-notes') throw new Error('no server');
      A.avail = true; A.providers = Array.isArray(r.data.providers) ? r.data.providers : [];
    } catch (e) { A.avail = false; tell(); return A; }
    await refreshMe();
    return A;
  })();
  return started;
}
async function refreshMe() {
  const r = await api('/me').catch(() => null);
  if (r && r.ok && r.data.account) { A.user = r.data.account; A.signup = null; tell(); await pull(); return; }
  A.user = null; A.sync = 'off';
  const s = await api('/auth/signup').catch(() => null);
  A.signup = s && s.ok && s.data.pending ? s.data : null;
  tell();
}

/* 로그인: 제공자 창에 다녀온다(돌아오면 서버가 #dashboard 또는 #signup으로 보낸다) */
const RET = 'bn-return';
export function login(provider, back) {
  if (!A.providers.includes(provider)) return;
  /* 로그인을 마치면 누른 화면으로 돌아오게, 그 화면 주소(#…)를 이 창(sessionStorage)에만 적어 둔다 */
  try { sessionStorage.setItem(RET, back || location.hash || '#home'); } catch (e) { /* 못 쓰면 대시보드로 돌아온다 */ }
  location.assign(`/api/auth/${encodeURIComponent(provider)}/start`);
}
/* 로그인을 시작한 화면 주소(#…)를 한 번 꺼낸다. 없거나 가입 화면이거나 모양이 다르면 null */
export function takeReturn() {
  let v = null;
  try { v = sessionStorage.getItem(RET); sessionStorage.removeItem(RET); } catch (e) { v = null; }
  return typeof v === 'string' && /^#[A-Za-z0-9:_.%-]{1,120}$/.test(v) && v !== '#signup' ? v : null;
}
/* 처음 로그인한 사람: 처리방침 동의 · 만 14세 이상 */
export async function signup({ agree, age14, name }) {
  const r = await api('/auth/signup', { method: 'POST', body: { agree: !!agree, age14: !!age14, name: String(name || '').slice(0, 20) } });
  if (!r.ok) return { ok: false, err: r.data.error || 'fail' };
  A.signup = null; A.user = r.data.account; tell();
  await pull();
  return { ok: true };
}
export async function cancelSignup() { await api('/auth/signup/cancel', { method: 'POST', body: {} }).catch(() => null); A.signup = null; tell(); }
export async function setName(name) {
  const r = await api('/me/name', { method: 'POST', body: { name: String(name || '').slice(0, 20) } });
  if (r.ok && r.data.account) { A.user = r.data.account; tell(); }
  return r.ok;
}
export async function logout({ wipe = false } = {}) {
  await flush();
  await api('/logout', { method: 'POST', body: {} }).catch(() => null);
  A.user = null; A.sync = 'off'; A.rev = 0;
  if (wipe) store.reset();
  tell();
}
export async function deleteAccount() {
  const r = await api('/account/delete', { method: 'POST', body: { confirm: 'delete' } });
  if (!r.ok) return { ok: false, err: r.data.error || 'fail' };
  A.user = null; A.sync = 'off'; A.rev = 0; tell();
  return { ok: true, kakao: r.data.kakaoUnlink || '' };
}

/* ───────── 기록 동기화 ───────── */
let applying = false, pushT = 0, busy = false, again = false;
function setSync(s, err = '') { A.sync = s; A.err = err; if (s === 'saved') A.at = Date.now(); tell(); }

/* 서버 것을 받아 합치고, 달라졌으면 다시 올린다 */
export async function pull() {
  if (!A.user) return;
  setSync('saving');
  const r = await api('/record').catch(() => null);
  if (!r || !r.ok) { setSync('error', r ? r.data.error || String(r.status) : 'net'); if (r && r.status === 401) await refreshMe(); return; }
  const remote = r.data.data && typeof r.data.data === 'object' ? r.data.data : {};
  A.rev = Number(r.data.rev) || 0;
  const local = store.state();
  const merged = mergeState(local, remote);
  if (!sameState(merged, local)) { applying = true; store.replace(merged); applying = false; }
  if (!sameState(merged, remote)) await push(); else setSync('saved');
}
async function push() {
  if (!A.user) return;
  if (busy) { again = true; return; }
  busy = true; clearTimeout(pushT);
  try {
    setSync('saving');
    const r = await api('/record', { method: 'PUT', body: { base: A.rev, data: store.state() } });
    if (r.ok) { A.rev = Number(r.data.rev) || A.rev; setSync('saved'); }
    else if (r.status === 409) { busy = false; await pull(); return; }
    else if (r.status === 401) { await refreshMe(); }
    else setSync('error', r.data.error || String(r.status));
  } catch (e) { setSync('error', 'net'); }
  finally { busy = false; }
  if (again) { again = false; schedule(); }
}
function schedule(ms = 2500) { if (!A.user || applying) return; clearTimeout(pushT); pushT = setTimeout(push, ms); }
async function flush() { if (pushT) { clearTimeout(pushT); pushT = 0; await push(); } }
store.onSave(() => schedule());

let lastPull = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && A.user && Date.now() - lastPull > 30000) { lastPull = Date.now(); pull(); }
  if (document.visibilityState === 'hidden' && pushT) flush();
});
