/* Castle Photography: the hero lens. The client's photograph through a WebGL lens: live film grain, a slow
   focus breathing, and where the pointer looks the glass bends and splits the colour like an old prime.
   Without WebGL, on a phone, or under reduced motion, the plain photograph stays. */
(function () {
  const canvas = document.getElementById('lens');
  if (!canvas) return;
  const box = canvas.parentElement, img = box.querySelector('img'), stage = box;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine) and (min-width: 981px)').matches) return;
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  if (!gl) return;

  const vs = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(p, 0., 1.); }`;
  const fs = `precision mediump float;
  varying vec2 v; uniform sampler2D t; uniform vec2 res, ires, m, pos; uniform float time, hov;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    /* cover the frame exactly like the CSS object-fit and object-position of the photograph */
    float rc = res.x / res.y, ri = ires.x / ires.y;
    vec2 s = rc > ri ? vec2(1., ri / rc) : vec2(rc / ri, 1.);
    vec2 off = vec2((1. - s.x) * pos.x, (1. - s.y) * pos.y);
    vec2 uv = v * s + off;
    /* the lens under the pointer */
    vec2 d = v - m; d.x *= rc;
    float r = length(d);
    float f = smoothstep(.42, 0., r) * hov;
    uv -= d * f * .025 / max(rc, 1.);
    float ca = .005 * f + .001;
    vec2 dir = normalize(d + 1e-4);
    float cr = texture2D(t, uv + dir * ca).r;
    float cg = texture2D(t, uv).g;
    float cb = texture2D(t, uv - dir * ca).b;
    vec3 col = vec3(cr, cg, cb);
    /* halation: a warm bloom around the highlights */
    float lum = dot(col, vec3(.299, .587, .114));
    col += vec3(.18, .04, .02) * smoothstep(.72, 1., lum);
    /* grain and vignette */
    float g = h(v * res + fract(time * 13.)) - .5;
    col += g * .07;
    vec2 q = v - .5; col *= 1. - dot(q, q) * .55;
    gl_FragColor = vec4(col, 1.);
  }`;
  function sh(type, src) { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; }
  const a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
  if (!a || !b) return;
  const pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const uRes = U('res'), uI = U('ires'), uM = U('m'), uT = U('time'), uH = U('hov'), uP = U('pos');

  let ready = false, visible = !('IntersectionObserver' in window), raf = 0, lost = false;
  const mouse = { x: .5, y: .5, tx: .5, ty: .5, h: 0, th: 0 };
  function start() {
    if (lost || ready || !img.naturalWidth) return;
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (e) { gl.deleteTexture(tex); return; }
    gl.uniform2f(uI, img.naturalWidth, img.naturalHeight);
    ready = true; size(); schedule();
  }
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = box.clientWidth, h = box.clientHeight;
    const width = Math.max(1, Math.round(w * dpr)), height = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uRes, canvas.width, canvas.height);
    const op = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    gl.uniform2f(uP, isNaN(op[0]) ? .5 : op[0], isNaN(op[1]) ? .5 : op[1]);
  }
  function loop(t) {
    raf = 0;
    if (!ready || !visible || document.hidden || lost || gl.isContextLost()) return;
    mouse.x += (mouse.tx - mouse.x) * .08; mouse.y += (mouse.ty - mouse.y) * .08; mouse.h += (mouse.th - mouse.h) * .06;
    gl.uniform2f(uM, mouse.x, mouse.y); gl.uniform1f(uH, mouse.h); gl.uniform1f(uT, (t || 0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    box.classList.add('gl-on');
    schedule();
  }
  stage.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); mouse.tx = (e.clientX - r.left) / r.width; mouse.ty = (e.clientY - r.top) / r.height; mouse.th = 1; });
  stage.addEventListener('pointerleave', () => { mouse.th = 0; });
  function schedule() { if (ready && visible && !document.hidden && !lost && !raf) raf = requestAnimationFrame(loop); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) schedule(); else stop(); }).observe(box);
  }
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : schedule());
  canvas.addEventListener('webglcontextlost', () => { lost = true; ready = false; stop(); box.classList.remove('gl-on'); });
  let resizeFrame = 0;
  addEventListener('resize', () => {
    if (ready && !lost && !resizeFrame) resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; if (ready && !lost) size(); });
  }, { passive: true });
  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
})();
