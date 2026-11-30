/* The Castle Photography mark, drawn live: the C, the crown on top, the lens ring and a real
   six-blade diaphragm whose blades slide to open and close the aperture, with the flare of the logo. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  let uid = 0;

  /* geometry, in a 200 x 250 box */
  const C = { x: 96, y: 150, r: 78, w: 32, gap: 38 };            // the C: centre, mid radius, stroke, half-opening in degrees
  const L = { x: 118, y: 150, r: 41, ring: 4.5 };                  // the lens ring
  const RIN = L.r - L.ring / 2 - .6;                               // the glass inside the ring
  const T30 = Math.tan(Math.PI / 6);

  function create(host, opts = {}) {
    const id = 'mk' + (++uid);
    const svg = el('svg', { viewBox: '0 0 200 250', class: 'mark', 'aria-hidden': 'true', focusable: 'false' });
    const defs = el('defs', {}, svg);
    const glow = el('radialGradient', { id: id + 'g', cx: '50%', cy: '50%', r: '50%' }, defs);
    el('stop', { offset: '0', 'stop-color': '#fff3d6' }, glow);
    el('stop', { offset: '.35', 'stop-color': '#ffb15c' }, glow);
    el('stop', { offset: '.75', 'stop-color': '#c42a1f' }, glow);
    el('stop', { offset: '1', 'stop-color': '#3a0a06' }, glow);
    const fl = el('radialGradient', { id: id + 'f' }, defs);
    el('stop', { offset: '0', 'stop-color': '#fff', 'stop-opacity': '1' }, fl);
    el('stop', { offset: '.25', 'stop-color': '#fff1d8', 'stop-opacity': '.7' }, fl);
    el('stop', { offset: '1', 'stop-color': '#ffb15c', 'stop-opacity': '0' }, fl);
    const bl = el('linearGradient', { id: id + 'b', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    el('stop', { offset: '0', 'stop-color': 'var(--mk-blade-hi, #2b2520)' }, bl);
    el('stop', { offset: '1', 'stop-color': 'var(--mk-blade, #0b0a08)' }, bl);
    const clip = el('clipPath', { id: id + 'c' }, defs); el('circle', { cx: L.x, cy: L.y, r: RIN }, clip);
    const crownMask = el('mask', { id: id + 'm' }, defs);
    el('rect', { x: 0, y: 0, width: 200, height: 250, fill: '#fff' }, crownMask);
    el('circle', { cx: C.x, cy: C.y, r: C.r + C.w / 2 + 5, fill: '#000' }, crownMask);

    /* the C, cut square at both ends, open towards the light */
    const a0 = C.gap * Math.PI / 180, a1 = (360 - C.gap) * Math.PI / 180;
    const p = a => `${(C.x + C.r * Math.cos(a)).toFixed(2)} ${(C.y + C.r * Math.sin(a)).toFixed(2)}`;
    el('path', { class: 'mk-solid', d: `M ${p(a0)} A ${C.r} ${C.r} 0 1 1 ${p(a1)}`, fill: 'none', stroke: 'currentColor', 'stroke-width': C.w }, svg);
    /* the crown: three merlons sitting on the C */
    el('path', { class: 'mk-solid', mask: `url(#${id}m)`, fill: 'currentColor',
      d: 'M62 6 H82 V22 H94 V6 H110 V22 H122 V6 H142 V80 H62 Z' }, svg);

    /* the lens: glass, diaphragm, ring */
    const lens = el('g', { class: 'mk-lens' }, svg);
    el('circle', { cx: L.x, cy: L.y, r: RIN, fill: 'var(--mk-blade, #0b0a08)' }, lens);
    const hole = el('polygon', { fill: `url(#${id}g)`, class: 'mk-hole' }, lens);
    const iris = el('g', { 'clip-path': `url(#${id}c)` }, lens);
    const rot = el('g', {}, iris);
    const blades = Array.from({ length: 6 }, () => el('path', { class: 'mk-blade', fill: `url(#${id}b)`, stroke: 'var(--mk-line, #ede7dc)', 'stroke-width': '1.1', 'stroke-linejoin': 'round' }, rot));
    el('circle', { class: 'mk-ring', cx: L.x, cy: L.y, r: L.r - L.ring / 2, fill: 'none', stroke: 'currentColor', 'stroke-width': L.ring }, svg);

    /* the flare where the C opens */
    const flare = el('g', { class: 'mk-flare', transform: `translate(${L.x + L.r + 2} ${L.y})` }, svg);
    el('circle', { r: 30, fill: `url(#${id}f)` }, flare);
    el('path', { d: 'M-34 0 Q0 -1.6 34 0 Q0 1.6 -34 0 Z M0 -24 Q-1.4 0 0 24 Q1.4 0 0 -24 Z', fill: '#fff', opacity: '.85' }, flare);
    el('circle', { r: 6.5, fill: '#fff' }, flare);

    host.appendChild(svg);

    /* aperture: 0 closed, 1 wide open. Blade i owns the band between two neighbouring sides of the hexagon */
    const rot60 = (x, y, k) => { const a = k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
    const R2 = RIN + 6;
    const state = { a: -1 };
    function set(a) {
      a = Math.max(0, Math.min(1, a)); if (Math.abs(a - state.a) < .0005) return; state.a = a;
      const r = .015 * RIN + a * .83 * RIN, t = r * T30;
      const ex = Math.sqrt(Math.max(R2 * R2 - r * r, 0));
      const pts = [];
      for (let k = 0; k < 6; k++) { const [x, y] = rot60(t, -r, k); pts.push([L.x + x, L.y + y]); }
      hole.setAttribute('points', pts.map(q => q.map(n => n.toFixed(2)).join(',')).join(' '));
      blades.forEach((b, k) => {
        const B0 = rot60(t, -r, k), E0 = rot60(ex, -r, k), E1 = rot60(ex, -r, k + 1), B1 = rot60(t, -r, k + 1);
        const f = q => `${(L.x + q[0]).toFixed(2)} ${(L.y + q[1]).toFixed(2)}`;
        b.setAttribute('d', `M ${f(B0)} L ${f(E0)} A ${R2} ${R2} 0 0 1 ${f(E1)} L ${f(B1)} Z`);
      });
      rot.setAttribute('transform', `rotate(${(-(1 - a) * 34).toFixed(2)} ${L.x} ${L.y})`);
      flare.style.opacity = (.25 + a * .75).toFixed(3);
      flare.setAttribute('transform', `translate(${L.x + L.r + 2} ${L.y}) scale(${(.6 + a * .55).toFixed(3)})`);
    }
    set(opts.aperture ?? .6);

    /* a real shutter rhythm: breathe open, snap shut, open again */
    let loopTl = null;
    const api = {
      svg, set, get aperture() { return state.a; },
      snap(after) {
        if (!window.gsap) return;
        const s = { a: state.a };
        return gsap.timeline({ onComplete: after })
          .to(s, { a: 0, duration: .14, ease: 'power4.in', onUpdate: () => set(s.a) })
          .to(s, { a: .92, duration: .55, ease: 'expo.out', onUpdate: () => set(s.a) }, '+=.12');
      },
      loop() {
        if (!window.gsap || loopTl) return loopTl;
        const s = { a: state.a };
        loopTl = gsap.timeline({ repeat: -1, paused: true, onUpdate: () => set(s.a) })
          .to(s, { a: .95, duration: 1.6, ease: 'expo.out' })
          .to(s, { a: .7, duration: 1.4, ease: 'sine.inOut' })
          .to(s, { a: 0, duration: .16, ease: 'power4.in' }, '+=.3')
          .to(s, { a: 0, duration: .22 })
          .to(s, { a: .35, duration: .7, ease: 'expo.out' })
          .to(s, { a: .1, duration: .6, ease: 'sine.inOut' })
          .to(s, { a: .95, duration: 1, ease: 'expo.out' });
        return loopTl;
      }
    };
    return api;
  }

  window.CastleMark = { create };
})();
