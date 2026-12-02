/* The Castle Photography mark, drawn live in polished silver, measured from the logo file (235 x 294):
   the thick C open towards the light, the low three-merlon crown resting on it, the thin lens ring with
   a real six-blade diaphragm that opens and closes, and the star flare where the C opens. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const stops = (g, list) => list.forEach(([o, c, op]) => el('stop', { offset: o, 'stop-color': c, ...(op != null ? { 'stop-opacity': op } : {}) }, g));
  let uid = 0;

  /* geometry, measured on the logo */
  const C = { x: 125, y: 168, r: 104, w: 42, gap: 54 };   // centre, mid radius, stroke, half opening (deg)
  const L = { x: 128, y: 165, r: 50, ring: 6 };           // lens ring: centre, outer radius, stroke
  const RIN = L.r - L.ring - .4;
  const T30 = Math.tan(Math.PI / 6);

  function create(host, opts = {}) {
    const id = 'mk' + (++uid), u = s => `url(#${id}${s})`;
    const svg = el('svg', { viewBox: '-6 -6 260 306', class: 'mark', 'aria-hidden': 'true', focusable: 'false' });
    const defs = el('defs', {}, svg);

    /* polished silver: bright, a dark reflection band, bright again */
    const sg = el('linearGradient', { id: id + 's', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    stops(sg, [['0', '#fbfbfa'], ['.22', '#d9dbde'], ['.42', '#8c9096'], ['.52', '#5d6168'], ['.62', '#b4b8bd'], ['.8', '#f2f3f4'], ['1', '#9a9ea4']]);
    [...sg.children].forEach((st, i) => st.setAttribute('class', 'mk-s' + i));
    /* edge highlight */
    stops(el('linearGradient', { id: id + 'e', x1: '0', y1: '0', x2: '0', y2: '1' }, defs), [['0', '#ffffff', '.9'], ['1', '#ffffff', '.15']]);
    /* gunmetal blades */
    stops(el('linearGradient', { id: id + 'b', x1: '0', y1: '0', x2: '1', y2: '1' }, defs), [['0', '#3a3e44'], ['.5', '#17191c'], ['1', '#0a0b0c']]);
    /* the light seen through the aperture */
    stops(el('radialGradient', { id: id + 'g', cx: '50%', cy: '50%', r: '50%' }, defs), [['0', '#ffffff'], ['.3', '#dfe6ee'], ['.7', '#59626e'], ['1', '#0b0c0e']]);
    /* flare */
    stops(el('radialGradient', { id: id + 'f' }, defs), [['0', '#ffffff', '1'], ['.22', '#f3f6fa', '.75'], ['.55', '#c9d3df', '.22'], ['1', '#c9d3df', '0']]);
    /* moving sheen */
    const sheen = el('linearGradient', { id: id + 'h', x1: '0', y1: '0', x2: '1', y2: '0', gradientUnits: 'userSpaceOnUse' }, defs);
    sheen.setAttribute('x1', '-120'); sheen.setAttribute('x2', '0');
    stops(sheen, [['0', '#fff', '0'], ['.5', '#fff', '.75'], ['1', '#fff', '0']]);

    const clip = el('clipPath', { id: id + 'c' }, defs); el('circle', { cx: L.x, cy: L.y, r: RIN }, clip);
    const crownMask = el('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: -10, y: -10, width: 280, height: 320 }, defs);
    el('rect', { x: -10, y: -10, width: 280, height: 320, fill: '#fff' }, crownMask);
    el('circle', { cx: C.x, cy: C.y, r: 137, fill: '#000' }, crownMask);

    /* shapes */
    const a0 = C.gap * Math.PI / 180, a1 = (360 - C.gap) * Math.PI / 180;
    const pt = a => `${(C.x + C.r * Math.cos(a)).toFixed(2)} ${(C.y + C.r * Math.sin(a)).toFixed(2)}`;
    const cPath = `M ${pt(a0)} A ${C.r} ${C.r} 0 1 1 ${pt(a1)}`;
    const crownPath = 'M66 6 H88 V25 H111 V6 H138 V25 H161 V6 H183 V70 H66 Z';
    const shadow = el('filter', { id: id + 'd', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs);
    el('feDropShadow', { dx: '0', dy: '9', stdDeviation: '9', 'flood-color': '#000', 'flood-opacity': opts.shadow ?? '.28' }, shadow);
    const body = el('g', { filter: u('d') }, svg);
    const metal = el('g', { class: 'mk-metal' }, body);
    el('path', { d: cPath, fill: 'none', stroke: u('s'), 'stroke-width': C.w }, metal);
    el('path', { d: crownPath, fill: u('s'), mask: u('m') }, metal);

    /* the lens */
    el('circle', { cx: L.x, cy: L.y, r: RIN + .5, fill: '#08090a' }, body);
    const hole = el('polygon', { fill: u('g') }, body);
    const iris = el('g', { 'clip-path': u('c') }, body);
    const rot = el('g', {}, iris);
    const blades = Array.from({ length: 6 }, () => el('path', { fill: u('b'), stroke: '#d6dade', 'stroke-width': '1.6', 'stroke-linejoin': 'round' }, rot));
    el('circle', { cx: L.x, cy: L.y, r: L.r - L.ring / 2, fill: 'none', stroke: u('s'), 'stroke-width': L.ring }, body);

    /* thin bright edge so the silver reads on light and dark paper */
    const edge = el('g', { fill: 'none', stroke: u('e'), 'stroke-width': '.9', opacity: '.55' }, svg);
    const ro = C.r + C.w / 2, ri = C.r - C.w / 2;
    const P = (r, a) => `${(C.x + r * Math.cos(a)).toFixed(2)} ${(C.y + r * Math.sin(a)).toFixed(2)}`;
    el('path', { d: `M ${P(ro, a0)} A ${ro} ${ro} 0 1 1 ${P(ro, a1)} M ${P(ri, a0)} A ${ri} ${ri} 0 1 1 ${P(ri, a1)}` }, edge);

    /* sheen sweeping across the metal */
    const shMask = el('mask', { id: id + 'k', maskUnits: 'userSpaceOnUse', x: -10, y: -10, width: 280, height: 320 }, defs);
    el('path', { d: cPath, fill: 'none', stroke: '#fff', 'stroke-width': C.w }, shMask);
    el('path', { d: crownPath, fill: '#fff', mask: u('m') }, shMask);
    el('circle', { cx: L.x, cy: L.y, r: L.r - L.ring / 2, fill: 'none', stroke: '#fff', 'stroke-width': L.ring }, shMask);
    const shRect = el('rect', { x: -10, y: -10, width: 280, height: 320, fill: u('h'), mask: u('k'), opacity: '.6' }, svg);

    /* flare, as in the logo: a soft glow and a four-point star on the ring's right edge */
    const flare = el('g', {}, svg);
    el('circle', { r: 34, fill: u('f') }, flare);
    el('path', { d: 'M-40 0 Q0 -1.8 40 0 Q0 1.8 -40 0 Z M0 -28 Q-1.5 0 0 28 Q1.5 0 0 -28 Z', fill: '#fff', opacity: '.9' }, flare);
    el('path', { d: 'M-16 -16 L0 -1.2 L16 -16 L1.2 0 L16 16 L0 1.2 L-16 16 L-1.2 0 Z', fill: '#fff', opacity: '.35' }, flare);
    el('circle', { r: 8, fill: '#fff' }, flare);

    host.appendChild(svg);

    /* aperture: 0 closed, 1 wide open. Blade k fills the band between two neighbouring sides of the hexagon */
    const rot60 = (x, y, k) => { const a = k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
    const R2 = RIN + 8;
    const state = { a: -1 };
    const f = q => `${(L.x + q[0]).toFixed(2)} ${(L.y + q[1]).toFixed(2)}`;
    function set(a) {
      a = Math.max(0, Math.min(1, a)); if (Math.abs(a - state.a) < .0005) return; state.a = a;
      const r = .012 * RIN + a * .82 * RIN, t = r * T30, ex = Math.sqrt(Math.max(R2 * R2 - r * r, 0));
      const pts = []; for (let k = 0; k < 6; k++) pts.push(f(rot60(t, -r, k)).replace(' ', ','));
      hole.setAttribute('points', pts.join(' '));
      blades.forEach((b, k) => b.setAttribute('d', `M ${f(rot60(t, -r, k))} L ${f(rot60(ex, -r, k))} A ${R2} ${R2} 0 0 1 ${f(rot60(ex, -r, k + 1))} L ${f(rot60(t, -r, k + 1))} Z`));
      rot.setAttribute('transform', `rotate(${(-(1 - a) * 34).toFixed(2)} ${L.x} ${L.y})`);
      flare.style.opacity = (.35 + a * .65).toFixed(3);
      flare.setAttribute('transform', `translate(${L.x + L.r - 2} ${L.y - 1}) scale(${(.55 + a * .5).toFixed(3)})`);
    }
    const shine = p => { const x = -140 + p * 420; sheen.setAttribute('x1', x); sheen.setAttribute('x2', x + 120); };
    shine(0);
    set(opts.aperture ?? .6);

    /* the shutter rhythm: breathe open, snap shut, open again, with a sheen across the silver */
    let loopTl = null;
    return {
      svg, set, shine, get aperture() { return state.a; },
      snap(after) {
        if (!window.gsap) return;
        const s = { a: state.a };
        return gsap.timeline({ onComplete: after })
          .to(s, { a: 0, duration: .14, ease: 'power4.in', onUpdate: () => set(s.a) })
          .to(s, { a: .92, duration: .55, ease: 'expo.out', onUpdate: () => set(s.a) }, '+=.12');
      },
      loop() {
        if (!window.gsap || loopTl) return loopTl;
        const s = { a: state.a, h: 0 };
        loopTl = gsap.timeline({ repeat: -1, paused: true, onUpdate: () => { set(s.a); shine(s.h); } })
          .to(s, { a: .95, duration: 1.6, ease: 'expo.out' })
          .fromTo(s, { h: 0 }, { h: 1, duration: 1.6, ease: 'power2.inOut' }, .2)
          .to(s, { a: .7, duration: 1.4, ease: 'sine.inOut' })
          .to(s, { a: 0, duration: .16, ease: 'power4.in' }, '+=.3')
          .to(s, { a: 0, duration: .22 })
          .to(s, { a: .35, duration: .7, ease: 'expo.out' })
          .to(s, { a: .1, duration: .6, ease: 'sine.inOut' })
          .to(s, { a: .95, duration: 1, ease: 'expo.out' });
        return loopTl;
      }
    };
  }

  window.CastleMark = { create };
})();
