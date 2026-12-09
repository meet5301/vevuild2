/* VeVuild Technologies: 6-wall CSS 3D corridor engine (Home page only) */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);

  const run = $('#corridor');
  const stage = $('.stage');
  const world = $('.world');
  const hud = $('#hud');
  if (!run || !stage || !world) return;

  /* 1. The plan: 6 walls and corners */
  const walls = $$('.wall', run);
  const NAMES = ['Next', 'Who we are', 'What we build', 'Why VeVuild', 'Industries', 'Contact'];
  const TURN = walls.map((w) => ({ L: -1, R: 1, '': 0 })[w.dataset.turn]);
  const M = 3;
  const LEGM = [9, 9.6, 8.4, 9.6, 8.4, 9.6];

  const legs = (() => {
    let x = 0;
    let y = 0;
    let h = 0;
    return LEGM.map((len, i) => {
      const d = [Math.sin(h), -Math.cos(h)].map(Math.round);
      const l = { x, y, h, d, len, i };
      x += d[0] * len;
      y += d[1] * len;
      h += TURN[i] * Math.PI / 2;
      return l;
    });
  })();

  /* 2. Fold walls into 3D corridor */
  let W = 1;
  let H = 1;
  let CW = 900;
  let CH = 700;
  let P = 900;
  let px = 300;
  let planes = [];
  let track = [];
  let total = 1;
  let target = 0;
  let cur = 0;

  const on3d = !calm && CSS.supports('transform-style', 'preserve-3d');
  if (on3d) root.classList.add('js3');

  const hh = () => ($('.top')?.offsetHeight || 64);

  const place = (el, w, h, x, y, z, e, extra = '') => {
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${Math.atan2(-e[1], e[0])}rad) ${extra}`;
  };

  function plane(cls, leg, html = '') {
    const el = document.createElement('div');
    el.className = 'pl ' + cls;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = html;
    el._leg = leg;
    world.append(el);
    planes.push(el);
    return el;
  }

  const tone = (e) => (Math.abs(e[0]) > 0.5 ? 'ta' : 'tb');

  function fold() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    const tall = W < H;
    CW = tall ? W * 0.86 : Math.min(W * 0.68, H * 1.28);
    CH = tall ? Math.min(H * 0.86, CW * 2.1) : Math.min(H * 0.82, CW * 0.78);
    P = CW * (tall ? 1.05 : 0.95);
    px = CW / M;
    stage.style.perspective = P + 'px';

    planes.forEach((p) => p.remove());
    planes = [];

    legs.forEach((l, i) => {
      const d = l.d;
      const r = [-d[1], d[0]];
      const L = l.len * px;
      const ox = l.x * px;
      const oz = l.y * px;
      const hw = CW / 2;
      const a = i ? hw : -hw * 5;
      const b = L - hw;
      const pt = (f, s) => [ox + d[0] * f + r[0] * s, oz + d[1] * f + r[1] * s];
      const big = CH * 0.44;

      let q = pt(a, -hw);
      let el = plane(
        'sd ' + tone(d),
        i,
        TURN[i] < 0 || i === 5
          ? `<b data-t="${NAMES[i]}" style="font-size:${big}px;right:${CW * 0.18}px;top:${CH * 0.28}px"></b>`
          : ''
      );
      place(el, b - a, CH, q[0], -CH, q[1], d);

      q = pt(b, hw);
      el = plane(
        'sd ' + tone(d),
        i,
        TURN[i] > 0
          ? `<b data-t="${NAMES[i]}" style="font-size:${big}px;left:${CW * 0.18}px;top:${CH * 0.28}px"></b>`
          : ''
      );
      place(el, b - a, CH, q[0], -CH, q[1], [-d[0], -d[1]]);

      if (TURN[i]) {
        if (TURN[i] > 0) {
          q = pt(b, -hw);
          place(plane(tone(d), i), CW, CH, q[0], -CH, q[1], d);
        } else {
          q = pt(L + hw, hw);
          place(plane(tone(d), i), CW, CH, q[0], -CH, q[1], [-d[0], -d[1]]);
        }
      } else {
        q = pt(b, -hw);
        place(plane(tone(d), i), CW, CH, q[0], -CH, q[1], d);
        q = pt(L + hw, hw);
        place(plane(tone(d), i), CW, CH, q[0], -CH, q[1], [-d[0], -d[1]]);
      }

      const fl = L + hw - a;
      const sw = CW * 0.055;
      const turnBar = TURN[i]
        ? `<i style="top:${hw - sw / 2}px;height:${sw}px;${TURN[i] < 0 ? `left:0;width:${hw + sw / 2}px` : `right:0;width:${hw + sw / 2}px`}"></i>`
        : '';

      q = pt(L + hw, -hw);
      el = plane(
        'fl',
        i,
        `<i style="left:${hw - sw / 2}px;width:${sw}px;top:${TURN[i] ? hw - sw / 2 : 0}px;bottom:0"></i>${turnBar}`
      );
      place(el, CW, fl, q[0], 0, q[1], r, 'rotateX(90deg)');

      el = plane(
        'ce',
        i,
        `<i style="left:${hw - CW * 0.02}px;width:${CW * 0.04}px;top:${hw}px;bottom:0"></i>`
      );
      place(el, CW, fl, q[0], -CH, q[1], r, 'rotateX(90deg)');

      const w = walls[i];
      place(w, CW, CH, q[0], -CH, q[1], r);
      w.classList.toggle('tb', tone(r) === 'tb');
    });

    track = [];
    let s = 0;
    const push = (k, i, w) => {
      track.push({ k, i, s, w });
      s += w;
    };
    legs.forEach((l, i) => {
      if (i) push('walk', i, 1.5);
      push('hold', i, i ? 0.9 : 0.55);
      push(TURN[i] ? 'turn' : 'out', i, TURN[i] ? 1.25 : 1);
    });
    total = s;
    run.style.height = `calc(${100 * (1 + total * 0.95)}svh)`;
  }

  const stopOf = (i) => {
    const t = track.find((q) => q.k === 'hold' && q.i === i);
    return t ? t.s + t.w * 0.5 : 0;
  };

  const eyeF = (l) => l.len * px + CW / 2 - P;

  function cam(s) {
    let t = track[0];
    for (const q of track) if (s >= q.s) t = q;
    const l = legs[t.i];
    const f = clamp((s - t.s) / t.w);
    const hw = CW / 2;
    const at = (leg, fwd) => [leg.x * px + leg.d[0] * fwd, leg.y * px + leg.d[1] * fwd];
    const L = l.len * px;

    if (t.k === 'hold') {
      const p = at(l, eyeF(l) + (f - 0.5) * CW * 0.03);
      return { p, h: l.h, t, f, fwd: eyeF(l) };
    }
    if (t.k === 'out') {
      const dw = CW * (W < 640 ? 0.78 : 0.56);
      const k = Math.max(W / dw, H / 2 / (CH * 0.32)) * 1.04;
      const fwd = mix(eyeF(l) + CW * 0.015, L + hw - P / k, f);
      return { p: at(l, fwd), h: l.h, t, f, fwd };
    }
    if (t.k === 'walk') {
      const prevEnd = hw * 0.9;
      const fwd = mix(prevEnd, eyeF(l) - CW * 0.015, 1 - Math.pow(1 - f, 1.8));
      return { p: at(l, fwd), h: l.h, t, f, fwd };
    }

    const R = hw * 0.9;
    const a0 = eyeF(l) + CW * 0.015;
    const a1 = L - R;
    const e = ease(f);
    const k = 0.42;
    if (e < k) {
      const fwd = mix(a0, a1, e / k);
      return { p: at(l, fwd), h: l.h + TURN[t.i] * 0.5 * Math.pow(e / k, 2) * 0.25, t, f, fwd };
    }
    const u = (e - k) / (1 - k);
    const an = u * Math.PI / 2;
    const c = at(l, a1);
    const r = [-l.d[1] * TURN[t.i], l.d[0] * TURN[t.i]];
    return {
      p: [
        c[0] + l.d[0] * R * Math.sin(an) + r[0] * R * (1 - Math.cos(an)),
        c[1] + l.d[1] * R * Math.sin(an) + r[1] * R * (1 - Math.cos(an))
      ],
      h: l.h + TURN[t.i] * mix(0.125, Math.PI / 2, u),
      t,
      f,
      fwd: L,
      turned: u > 0.5
    };
  }

  function draw(s) {
    const c = cam(s);
    world.style.transform = `translateZ(${P}px) rotateY(${c.h}rad) translate3d(${-c.p[0]}px,${CH * 0.5}px,${-c.p[1]}px)`;

    const i = c.t.i;
    const turning = c.t.k === 'turn';
    for (const p of planes) {
      const v = p._leg >= i - (c.t.k === 'walk' ? 1 : 0) && p._leg <= i + (turning ? 1 : c.t.k === 'out' ? 0 : 1);
      p.style.visibility = v ? '' : 'hidden';
    }
    walls.forEach((w, j) => {
      const v = j === i || (turning && j === i + 1) || (c.t.k === 'walk' && j === i - 1);
      w.classList.toggle('far', !v);
    });

    if (hud) {
      const face = turning && c.turned ? i + 1 : i;
      hud.textContent = `0${face + 1} / 0${walls.length} · ${NAMES[face]}`;
      hud.style.opacity = c.t.k === 'out' ? clamp(1 - c.f * 4) : 1;
    }
  }

  const read = () => {
    const r = run.getBoundingClientRect();
    const m = r.height - innerHeight;
    target = m > 0 ? clamp((hh() - r.top) / m) * total : 0;
  };

  const yOf = (s) => run.offsetTop - hh() + (s / total) * (run.offsetHeight - innerHeight);

  let raf = 0;
  let last = 0;

  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    cur = Math.abs(target - cur) < 0.0005 ? target : cur + (target - cur) * Math.min(1, dt * 6.5);
    draw(cur);
    if (cur !== target) raf = requestAnimationFrame(tick);
  }

  const kick = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  if (on3d) {
    fold();
    read();
    cur = target;
    draw(cur);

    addEventListener('scroll', () => {
      read();
      kick();
    }, { passive: true });

    let rt;
    addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        if (Math.abs(stage.clientWidth - W) > 1 || Math.abs(stage.clientHeight - H) > 90) {
          fold();
          read();
          cur = target;
          draw(cur);
        }
      }, 100);
    });

    if (document.fonts) {
      document.fonts.ready.then(() => {
        fold();
        read();
        cur = target;
        draw(cur);
      });
    }

    run.addEventListener('focusin', (e) => {
      const w = e.target.closest('.wall');
      if (!w) return;
      const j = walls.indexOf(w);
      if (j >= 0 && w.classList.contains('far')) {
        scrollTo({ top: yOf(stopOf(j)), behavior: 'instant' });
        read();
        cur = target;
        draw(cur);
      }
    });
  }
})();
