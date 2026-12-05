export interface Landscape {
  setPaused: (paused: boolean) => void;
  dispose: () => void;
}

type Point = [number, number, number];
type Color = [number, number, number];

const vertexSource = `
  precision mediump float;
  attribute vec3 position;
  attribute vec3 color;
  uniform vec2 aspect;
  uniform vec2 pointer;
  uniform float drift;
  uniform float time;
  uniform float pixelScale;
  uniform float kind;
  varying vec3 tint;
  varying vec2 worldPosition;
  void main() {
    vec3 p = position;
    float depth = 1.0 + p.z * 0.29;
    if (kind == 1.0) {
      p.x += sin(time * 0.1 + p.z) * 0.09;
      p.y += cos(time * 0.14 + p.x) * 0.035;
    }
    if (kind == 2.0) {
      p.x += sin(time * 0.42 + p.y * 12.0) * 0.065;
      p.y += cos(time * 0.36 + p.x * 16.0) * 0.055;
    }
    p.xy += pointer * (0.034 + 0.125 / depth);
    p.y += drift * (0.09 + 0.19 / depth);
    gl_Position = vec4(p.xy * aspect, p.z * 0.22, depth);
    gl_PointSize = (kind == 1.0 ? 54.0 + color.r * 116.0 : 2.0 + color.r * 2.8) * pixelScale / depth;
    tint = color;
    worldPosition = p.xy;
  }
`;

const fragmentSource = `
  precision mediump float;
  uniform float kind;
  uniform float time;
  uniform vec2 pointer;
  varying vec3 tint;
  varying vec2 worldPosition;
  void main() {
    if (kind > 0.0) {
      vec2 p = gl_PointCoord - 0.5;
      if (kind == 1.0) p.y *= 2.9;
      float radius = 1.0 - smoothstep(0.03, 0.5, length(p));
      if (kind == 1.0) {
        gl_FragColor = vec4(0.86, 0.81, 0.63, radius * (0.05 + tint.g * 0.13));
      } else {
        float flicker = 0.55 + sin(time * 0.8 + tint.r * 37.0) * 0.25;
        gl_FragColor = vec4(1.0, 0.82, 0.48, radius * flicker);
      }
    } else {
      float sun = smoothstep(-0.26, 1.4, worldPosition.x + pointer.x * 0.32);
      float rim = smoothstep(-0.85, 0.32, worldPosition.y + pointer.y * 0.18);
      float glow = sun * rim * (0.13 + sin(time * 0.19) * 0.026);
      gl_FragColor = vec4(tint * (1.0 + glow) + vec3(0.29, 0.17, 0.04) * glow, 1.0);
    }
  }
`;

function makeVertices() {
  const vertices: number[] = [];
  let seed = 427;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function point(position: Point, color: Color) {
    vertices.push(...position, ...color);
  }

  function triangle(a: Point, b: Point, c: Point, base: Color) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const slope = Math.abs(nx * .71 + ny * .68 + nz * .13) / (Math.hypot(nx, ny, nz) || 1);
    const light = .74 + slope * .36 + random() * .17;
    const lit = base.map(value => value * light) as Color;
    point(a, lit);
    point(b, lit);
    point(c, lit);
  }

  const ranges: { depth: number; base: number; height: number; color: Color }[] = [
    { depth: 2.8, base: -.32, height: .59, color: [.31, .43, .39] },
    { depth: 1.85, base: -.42, height: .57, color: [.20, .34, .29] },
    { depth: .98, base: -.57, height: .68, color: [.10, .25, .19] },
    { depth: .14, base: -.89, height: .76, color: [.067, .16, .115] },
  ];

  for (const [index, range] of ranges.entries()) {
    const segments = 58;
    const crest: Point[] = [];
    const fold: Point[] = [];
    const foot: Point[] = [];
    for (let i = 0; i <= segments; i++) {
      const x = -3.7 + i / segments * 7.4;
      const phase = index * 1.81;
      const peak = Math.exp(-Math.pow((x - (.76 - index * .16)) / (.75 + index * .12), 2));
      const ridge = Math.sin(x * 2.7 + phase) * .115 + Math.sin(x * 6.4 + phase) * .055;
      const y = range.base + peak * range.height + ridge + random() * .038;
      crest.push([x, y, range.depth + Math.sin(x * 2 + phase) * .15]);
      fold.push([x + (random() - .48) * .17, y - .18 - random() * .19, range.depth - .12 - random() * .19]);
      foot.push([x, -2.5, range.depth - .24]);
    }
    for (let i = 0; i < segments; i++) {
      triangle(crest[i], fold[i], crest[i + 1], range.color);
      triangle(crest[i + 1], fold[i], fold[i + 1], range.color);
      triangle(fold[i], foot[i], fold[i + 1], range.color);
      triangle(fold[i + 1], foot[i], foot[i + 1], range.color);
    }

    if (index < 2) continue;
    for (let i = 0; i < 140; i++) {
      const column = Math.floor(random() * segments);
      const c = crest[column];
      const x = c[0] + random() * .11;
      const y = c[1] - random() * .18;
      const z = c[2] - .08 - random() * .12;
      const height = .028 + random() * .085;
      const width = height * (.22 + random() * .26);
      const green: Color = [.055 + random() * .035, .17 + random() * .095, .096 + random() * .039];
      triangle([x - width, y, z], [x, y + height, z], [x, y, z - width], green);
      triangle([x, y, z - width], [x, y + height, z], [x + width, y, z], green);
    }
  }
  const terrain = vertices.length / 6;

  for (let i = 0; i < 58; i++) {
    const band = Math.floor(i / 19);
    const x = -2.9 + random() * 5.8;
    const y = -.17 + band * .22 + (random() - .5) * .10;
    point([x, y, .68 + band * .71], [random(), random(), 0]);
  }
  const clouds = vertices.length / 6 - terrain;

  for (let i = 0; i < 55; i++) {
    point([-2.4 + random() * 4.8, -.82 + random() * 1.55, .1 + random() * 1.2], [random(), 0, 0]);
  }
  return { data: new Float32Array(vertices), terrain, clouds, particles: vertices.length / 6 - terrain - clouds };
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
}

export function createLandscape(canvas: HTMLCanvasElement, hero: HTMLElement, onLost: () => void): Landscape | undefined {
  const context = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!context) return;
  const gl = context;

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();

  function deleteResources() {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
  }

  if (!vertex || !fragment || !program || !buffer) {
    deleteResources();
    return;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    deleteResources();
    return;
  }
  gl.useProgram(program);
  const { data, terrain, clouds, particles } = makeVertices();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  for (const [name, offset] of [['position', 0], ['color', 12]] as const) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, offset);
  }
  const aspect = gl.getUniformLocation(program, 'aspect');
  const pointer = gl.getUniformLocation(program, 'pointer');
  const drift = gl.getUniformLocation(program, 'drift');
  const time = gl.getUniformLocation(program, 'time');
  const pixelScale = gl.getUniformLocation(program, 'pixelScale');
  const kind = gl.getUniformLocation(program, 'kind');
  const clip = (value: number) => Math.max(-1, Math.min(1, value));
  let targetX = 0, targetY = 0, targetScroll = 0;
  let x = 0, y = 0, scroll = 0;
  let frame = 0, last = 0, elapsed = 0;
  let visible = true, paused = false, lost = false;

  function render() {
    if (lost) return;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(pointer, x, y);
    gl.uniform1f(drift, scroll);
    gl.uniform1f(time, elapsed);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.uniform1f(kind, 0);
    gl.drawArrays(gl.TRIANGLES, 0, terrain);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(kind, 1);
    gl.drawArrays(gl.POINTS, terrain, clouds);
    gl.disable(gl.DEPTH_TEST);
    gl.uniform1f(kind, 2);
    gl.drawArrays(gl.POINTS, terrain + clouds, particles);
    gl.depthMask(true);
  }

  function resize() {
    if (lost) return;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.35, 1320 / width, 780 / height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(aspect, Math.min(1.15, 1.53 * height / width), 1.08);
    gl.uniform1f(pixelScale, ratio);
    render();
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (last && now - last < 31) return;
    const delta = last ? Math.min((now - last) / 1000, .065) : 0;
    last = now;
    elapsed += delta;
    const ease = 1 - Math.exp(-delta * 6.5);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    scroll += (targetScroll - scroll) * ease;
    render();
  }

  function sync() {
    if (visible && !document.hidden && !paused && !lost) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
  }
  function move(event: PointerEvent) {
    const bounds = hero.getBoundingClientRect();
    targetX = clip(2 * (event.clientX - bounds.left) / bounds.width - 1);
    targetY = clip(1 - 2 * (event.clientY - bounds.top) / bounds.height);
  }
  function leave() { targetX = targetY = 0; }
  function onScroll() {
    if (!visible) return;
    const bounds = hero.getBoundingClientRect();
    targetScroll = clip(-bounds.top / bounds.height);
  }
  function contextLost() {
    lost = true;
    sync();
    onLost();
  }

  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) onScroll();
    sync();
  });
  const size = new ResizeObserver(resize);
  visibility.observe(hero);
  size.observe(canvas);
  hero.addEventListener('pointermove', move, { passive: true });
  hero.addEventListener('pointerleave', leave);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', contextLost);
  resize();
  sync();

  return {
    setPaused(value) {
      paused = value;
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('webglcontextlost', contextLost);
      deleteResources();
      // Keep the canvas reusable if the motion preference changes in this session.
      if (!lost) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    },
  };
}
