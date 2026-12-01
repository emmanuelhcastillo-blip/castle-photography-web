/* Castle Photography — effects rendered in the browser: film dust, red smoke, golden bokeh, anamorphic flares.
   Each layer draws only while it is on screen, and stays still for people who ask for less motion. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 980px)').matches;
  const weak = small || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const R = Math.random;

  /* run a draw loop only while its canvas is visible and the tab is open */
  const loop = (cv, draw, fps = 30) => {
    let on = false, raf = 0, last = 0;
    const tick = t => { raf = 0; if (!on || document.hidden || !cv.isConnected) return; if (t - last >= 1000 / fps) { last = t; draw(t / 1000); } go(); };
    const go = () => { if (on && !document.hidden && !raf) raf = requestAnimationFrame(tick); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { on = es[0].isIntersecting; on ? go() : stop(); }).observe(cv);
    else { on = true; go(); }
    cv.addEventListener('webglcontextlost', () => { on = false; stop(); cv.style.visibility = 'hidden'; });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : go());
  };
  const fit = (cv, scale) => {
    const r = () => {
      const w = Math.max(1, cv.clientWidth * scale | 0), h = Math.max(1, cv.clientHeight * scale | 0);
      if (cv.width !== w) cv.width = w;
      if (cv.height !== h) cv.height = h;
    };
    r(); if ('ResizeObserver' in window) new ResizeObserver(r).observe(cv); else addEventListener('resize', r, {passive:true}); return cv;
  };

  /* ---------- 35mm dust, hairs, scratches and gate flicker */
  document.querySelectorAll('[data-fx="dust"]').forEach(cv => {
    if (getComputedStyle(cv).display === 'none') return;
    const c = fit(cv, weak ? .35 : .6).getContext('2d'); if (!c) return;
    let scratches = [];
    const frame = () => {
      const w = cv.width, h = cv.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = `rgba(255,236,210,${R() * .025})`; c.fillRect(0, 0, w, h);
      const n = (w * h) / 9000 | 0;
      for (let i = 0; i < n; i++) {
        const s = R() < .9 ? R() * 1.3 + .3 : R() * 2.6 + 1.2;
        c.fillStyle = `rgba(255,245,230,${R() * .7 + .2})`;
        c.beginPath(); c.ellipse(R() * w, R() * h, s, s * (R() * .6 + .5), R() * 3, 0, 7); c.fill();
      }
      if (R() < .22) {
        const x = R() * w, y = R() * h, l = 10 + R() * 30;
        c.strokeStyle = `rgba(255,245,230,${R() * .5 + .3})`; c.lineWidth = .7;
        c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + R() * l, y - l, x - l, y + R() * l, x + R() * l - l / 2, y + l); c.stroke();
      }
      if (R() < .05) scratches.push({ x: R() * w, life: 2 + R() * 5 | 0, a: R() * .18 + .06 });
      scratches = scratches.filter(s => s.life-- > 0);
      scratches.forEach(s => { s.x += (R() - .5) * 1.4; c.fillStyle = `rgba(255,248,236,${s.a})`; c.fillRect(s.x, h * .1, .6, h * .8); });
    };
    frame();
    if (!reduce) loop(cv, frame, weak ? 10 : 18);
  });

  /* ---------- red darkroom smoke: domain-warped noise in a fragment shader */
  document.querySelectorAll('[data-fx="smoke"]').forEach(cv => {
    fit(cv, weak ? .2 : .5);
    const gl = cv.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: false });
    if (!gl) { cv.remove(); return; }
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `#define OCT ${weak ? 3 : 5}
    precision mediump float;uniform vec2 r;uniform float t;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<OCT;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
      void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*2.2;
        vec2 q=vec2(fbm(p+vec2(0.,-t*.12)),fbm(p+vec2(5.2,1.3)-t*.08));
        float f=fbm(p+2.6*q+vec2(t*.03,-t*.18));
        float m=smoothstep(.28,.85,f)*(.45+.75*uv.y)*smoothstep(0.,.35,uv.x+.15);
        vec3 col=mix(vec3(.45,.03,.02),vec3(1.,.36,.2),smoothstep(.55,1.,f));
        gl_FragColor=vec4(col*m*1.25,m);}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ur = gl.getUniformLocation(pr, 'r'), ut = gl.getUniformLocation(pr, 't');
    const draw = s => { if (gl.isContextLost()) return; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(ur, cv.width, cv.height); gl.uniform1f(ut, s); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    draw(12);
    if (!reduce) loop(cv, draw, weak ? 18 : 30);
  });

  /* ---------- golden-hour bokeh drifting up through the band */
  document.querySelectorAll('[data-fx="bokeh"]').forEach(cv => {
    const c = fit(cv, small ? .6 : .75).getContext('2d'); if (!c) return;
    const dots = Array.from({ length: weak ? 10 : 22 }, () => ({ x: R(), y: R(), r: R() * 18 + 4, v: R() * .02 + .006, a: R() * .2 + .05, ph: R() * 6, hue: 28 + R() * 18 }));
    const draw = s => {
      const w = cv.width, h = cv.height;
      c.clearRect(0, 0, w, h);
      dots.forEach(d => {
        if (!reduce) { d.y -= d.v / 30; if (d.y < -.1) { d.y = 1.1; d.x = R(); } }
        const x = (d.x + Math.sin(s * .3 + d.ph) * .02) * w, y = d.y * h, a = d.a * (.7 + .3 * Math.sin(s * 1.4 + d.ph));
        const g = c.createRadialGradient(x, y, 0, x, y, d.r);
        g.addColorStop(0, `hsla(${d.hue},95%,70%,${a})`); g.addColorStop(.7, `hsla(${d.hue},95%,62%,${a * .6})`); g.addColorStop(1, `hsla(${d.hue},95%,60%,0)`);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, d.r, 0, 7); c.fill();
      });
    };
    draw(0);
    if (!reduce) loop(cv, draw, 30);
  });

  /* ---------- an anamorphic flare sweeps through each scene title as it arrives */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target); if (typeof e.target.animate !== 'function') return;
      const f = document.createElement('span'); f.className = 'flare'; f.setAttribute('aria-hidden', 'true'); e.target.appendChild(f);
      f.animate([{ transform: 'translate(-100%,-50%) scaleY(1)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'translate(160%,-50%) scaleY(.4)', opacity: 0 }],
        { duration: 1500, delay: 250, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => f.remove();
    }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.sec .slate, .roll .slate').forEach(s => io.observe(s));
  }
})();
