/* Optional lens. The photograph remains in the document below the canvas. */
const vertexSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * .5 + .5;
    v_uv.y = 1. - v_uv.y;
    gl_Position = vec4(a_position, 0., 1.);
  }
`;

const fragmentSource = `
  precision mediump float;
  varying vec2 v_uv;
  uniform sampler2D u_photo;
  uniform vec2 u_pointer;
  uniform float u_amount;
  void main() {
    vec2 offset = v_uv - u_pointer;
    float influence = (1. - smoothstep(0., .43, length(offset))) * u_amount;
    vec2 uv = clamp(v_uv - offset * influence * .018, 0., 1.);
    gl_FragColor = texture2D(u_photo, uv);
  }
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Shader unavailable');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  throw new Error('Shader compilation failed');
}

function createLens(gl) {
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  let vertex;
  let fragment;
  try {
    if (!program || !buffer || !texture) throw new Error('Lens resources unavailable');
    vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Lens could not link');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, 'u_photo'), 0);
    return { pointer: gl.getUniformLocation(program, 'u_pointer'), amount: gl.getUniformLocation(program, 'u_amount') };
  } catch (error) {
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
    throw error;
  } finally {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
  }
}

export function attachLens(print, media, firstPointer) {
  const canvas = print.querySelector('canvas');
  const image = print.querySelector('img');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  let lens;
  let textureSource = '';
  let frame = 0;
  let inView = true;
  let failed = false;
  let hovering = false;
  let x = .5;
  let y = .5;
  let targetX = x;
  let targetY = y;
  let amount = 0;

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    amount = 0;
    print.classList.remove('gl-on');
  }

  function eligible() {
    return media.matches && inView && !document.hidden && !failed && !gl.isContextLost();
  }

  function schedule() {
    if (!frame && eligible() && (hovering || amount > .002)) frame = requestAnimationFrame(draw);
  }

  function draw() {
    frame = 0;
    if (!eligible() || !image.complete || !image.naturalWidth) return clear();
    try {
      lens ||= createLens(gl);
      if (textureSource !== image.currentSrc) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
        textureSource = image.currentSrc;
      }
      const size = Math.min(Math.round(print.clientWidth * Math.min(devicePixelRatio, 1.5)), 1100);
      if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);

      x += (targetX - x) * .2;
      y += (targetY - y) * .2;
      const targetAmount = hovering ? 1 : 0;
      amount += (targetAmount - amount) * .2;
      if (!hovering && amount < .01) return clear();
      gl.uniform2f(lens.pointer, x, y);
      gl.uniform1f(lens.amount, amount);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (gl.getError() !== gl.NO_ERROR) throw new Error('Lens draw failed');
      print.classList.add('gl-on');

      if (Math.abs(targetX - x) > .002 || Math.abs(targetY - y) > .002 ||
          Math.abs(targetAmount - amount) > .002) schedule();
    } catch {
      failed = true;
      clear();
    }
  }

  function aim(event) {
    const bounds = canvas.getBoundingClientRect();
    targetX = (event.clientX - bounds.left) / bounds.width;
    targetY = (event.clientY - bounds.top) / bounds.height;
    hovering = true;
    schedule();
  }

  print.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') aim(event);
  }, { passive: true });
  print.addEventListener('pointerleave', () => {
    hovering = false;
    schedule();
  });
  image.addEventListener('load', schedule);
  media.addEventListener('change', () => {
    if (!media.matches) clear();
    else schedule();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clear();
    else schedule();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) {
        hovering = false;
        clear();
      }
    }).observe(print);
  }
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(print);

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    clear();
    lens = null;
    textureSource = '';
  });
  canvas.addEventListener('webglcontextrestored', () => {
    failed = false;
    schedule();
  });

  if (print.matches(':hover')) aim(firstPointer);
}
