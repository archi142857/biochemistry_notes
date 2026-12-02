/* 직접 해 보는 그림 붙이기: 화면에 가까워지면 그 그림 파일(js/sim/<id>.js)만 불러 붙이고, 화면을 바꾸면 모두 정리한다.
   절 데이터의 sims: ['atp']가 그 절의 표 다음, 카드 앞에 <div class="sim" data-sim="atp">를 만든다(pages.js). 개념(설명, 그림, 포인트, 함정, 표)을 먼저 읽고 해 보게.
   'zscheme:count'처럼 쓰면 같은 그림을 다른 처음 모습(variant)으로 붙인다. id는 sim-zscheme-count */
let live = [];
let io = null;
let watched = [];
let held = false;

export function unmountSims() {
  live.forEach((x) => { try { x.destroy(); } catch (e) { /* 이미 사라짐 */ } });
  live = [];
  watched = [];
  if (io) { io.disconnect(); io = null; }
}

export function mountSims(scope) {
  unmountSims();
  const els = [...scope.querySelectorAll('.sim[data-sim]')];
  if (!els.length) return;
  watched = els;
  const start = (el) => {
    if (el.dataset.on) return;
    el.dataset.on = '1';
    const [name, variant] = el.dataset.sim.split(':');
    import(`./${name}.js`)
      .then((m) => { if (el.isConnected) { const inst = m.mount(el, variant); inst.el = el; live.push(inst); } })
      .catch((e) => { console.error(e); el.textContent = '그림을 불러오지 못했어요. 새로 고침해 주세요.'; });
  };
  if (!('IntersectionObserver' in window)) { els.forEach(start); return; }
  io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !held) { io.unobserve(e.target); start(e.target); } }), { rootMargin: '600px 0px' });
  els.forEach((el) => io.observe(el));
}

/* 목차나 링크로 먼 절에 가는 동안에는 붙이지 않는다. 지나가며 붙은 그림은 자리 잡는 글(240px)보다 길어서, 그만큼 도착할 자리가 밀려난다
   (js/main.js의 scrollToAnchor). 다 가면 놓아 주고, 그때 화면 가까이에 있는 것만 붙인다(다시 observe하면 지금 모습으로 한 번 알려 준다) */
export function holdSims(on) {
  held = on;
  if (!on && io) watched.forEach((el) => { if (!el.dataset.on && el.isConnected) { io.unobserve(el); io.observe(el); } });
}

/* 시험용: 붙어 있는 그림 찾기 */
export const sims = () => live;
