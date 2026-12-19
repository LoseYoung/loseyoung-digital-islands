// 只重绘原图下方的海面。所有光源、岸线、波纹共享未裁切的全景坐标。
const vertex = `
attribute vec2 pos;
varying vec2 uv;
void main() {
  gl_Position = vec4(pos, 0., 1.);
  uv = vec2(.5 + .5 * pos.x, .5 - .5 * pos.y);
}`;

// 四个落水点与四段指针尾流分开保留，滑动不会把刚点击的水圈挤掉。
const slots = 4;
const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D photo;
uniform sampler2D slopes;
uniform float time;
uniform float shore;
uniform vec4 drops[${slots * 2}];
uniform int count;

vec2 slope(vec2 p) { return texture2D(slopes, p).ra * 2. - 1.; }

void main() {
  float z = uv.y;
  float depth = smoothstep(shore, shore + .115, z);
  float perspective = .29 + z;
  vec2 st = vec2(uv.x, .64 + z*.36);

  // 从视线反投影到水面，越接近地平线，浪峰的间距越小。
  vec2 p = vec2(1.65*(uv.x-.687), -1.42) / perspective;
  vec2 swell = slope(p + vec2(.011, -.029) * time);
  vec2 chop = slope(p * vec2(1.56, 1.94) + vec2(-.024, -.036) * time + swell*.012);
  vec2 wind = slope(p * vec2(3.47, 4.18) + vec2(.043, -.059) * time + chop*.009);
  vec2 normal = swell + .59*chop + .39*wind;

  // 带衰减的环状波包。中心离岸越近，视线上越扁，波速与屏幕上的半径都相应缩小。
  vec2 wake = vec2(0.);
  float crest = 0.;
  for (int i = 0; i < ${slots * 2}; ++i) {
    if (i >= count) break;
    vec4 drop = drops[i];
    float age = drop.z;
    vec2 delta = uv - drop.xy;
    delta.y *= .205 / (.14 + .26*drop.y);
    float d = length(delta);
    float scale = .58 + drop.y;
    float r = d / scale - age * .080;
    float band = r / (.011 + age*.009);
    if (abs(band) > 2.5) continue;
    float wave = exp(-band*band) * drop.w;
    // 波峰沿原海面的斜率弯折，风纹打散反光，尾波比外沿更密。
    float phase = r*(445.-1500.*r) + (1.1 + age*1.6)*swell.y + .68*chop.y;
    wake += wave * sin(phase) * delta / max(d, .0005);
    float lip = max(0., cos(phase));
    crest += wave * lip * lip * clamp(.82 + wind.y*1.55 + chop.y, .26, 1.65);
  }
  normal += wake * 1.38;

  // 长浪抬升底片里的波峰，细浪控制法线和月光的切面，远岸保留原图轮廓。
  vec2 flow = (swell + .36*chop) * vec2(.010, .013) + .008*wake;
  vec3 water = texture2D(photo, st + depth*perspective*flow).rgb;
  float light = dot(water, vec3(.24, .65, .11));
  float path = (uv.x-.686) / (.021 + .073*z);
  float reflection = exp(-.72*path*path);
  // 取月光和视线的半角。仅朝向观者的细小水面反射高光，避免整条光带一起闪烁。
  vec3 view = normalize(vec3(1.35*(.686-uv.x), .14+.34*z, -1.));
  vec3 halfRay = normalize(view + normalize(vec3(.0, .28, 1.)));
  vec3 facet = normalize(vec3(.15*normal.x, 1., .23*normal.y));
  float shine = pow(max(dot(facet,halfRay), 0.), 540.);
  float sky = clamp(.24 + normal.y, 0., 1.);
  vec3 silver = mix(vec3(.34,.58,.84), vec3(1.,.945,.84), reflection);
  vec3 glow = silver * shine * (.032 + .6*reflection + .21*light);
  glow += vec3(.36,.6,.81) * .056*sky;
  glow += vec3(.53,.73,.85) * crest * (.52 + .52*sky);
  vec3 lit = water * (1. + .47*normal.y - .23*abs(normal.x)) + glow*(1.-water*.75);
  gl_FragColor = vec4(mix(water, lit, depth), 1.);
}`;

// 用整数频率合成一张可平铺的双通道斜率纹理，三层波谱共用。
// 只在第一次进入时计算，远处由 mipmap 自动滤除小于像素的风纹。
const size = 128;
let field: Uint8Array | undefined;
function waveField() {
  if (field) return field;
  const harmonics = [
    [1, 3], [3, 5], [-2, 4], [-4, 6], [1, 7], [5, 6], [-2, 9], [3, 11],
    [-6, 8], [5, 10], [-1, 13], [-5, 15], [7, 12], [-9, 17], [9, 21], [4, 23],
  ];
  const sine = Float32Array.from({ length: size }, (_, i) => Math.sin(2 * Math.PI * i / size));
  const values = new Float32Array(size * size * 2);
  harmonics.forEach(([kx, ky], n) => {
    const amplitude = 1 / (Math.hypot(kx, ky) * (1 + n*.12));
    let offset = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const sample = sine[(x*kx + y*ky + 41*n*n) & (size-1)] * amplitude;
        values[offset++] += sample * kx * 1.85;
        values[offset++] += sample * ky;
      }
    }
  });
  field = Uint8Array.from(values, v => Math.round(Math.max(0, Math.min(255, 127.5 + 26*v))));
  return field;
}

export function beginTides(canvas: HTMLCanvasElement, photo: HTMLImageElement, shore: number) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { gl.deleteProgram(program); return; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return; }
  gl.useProgram(program);
  const buffer = gl.createBuffer(), texture = gl.createTexture(), map = gl.createTexture();
  const dispose = () => {
    gl.deleteTexture(map);
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  if (!buffer || !texture || !map) { dispose(); return; }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, "pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, size, size, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, waveField());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(gl.getUniformLocation(program, "slopes"), 1);
  gl.uniform1f(gl.getUniformLocation(program, "shore"), shore);
  const seconds = gl.getUniformLocation(program, "time");
  const drops = gl.getUniformLocation(program, "drops[0]");
  const count = gl.getUniformLocation(program, "count");

  // 触屏只处理落水，不跟踪滑动，保留页面原生滚动和横滑切岛。
  const hero = canvas.closest("section");
  const events = new Float32Array(slots * 2 * 4);
  const active = new Float32Array(events.length);
  let impact = 0, trail = 0, lastSample = -Infinity, lastX = 0, lastY = 0;
  const splash = (x: number, y: number, small = false) => {
    const now = performance.now();
    if (small && (now-lastSample < 87 || Math.hypot(x-lastX, y-lastY) < 12)) return;
    lastSample = now;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const u = (x - rect.left) / rect.width;
    const v = (y - rect.top) / rect.height;
    if (u < 0 || u > 1 || v <= shore || v > 1) return;
    const offset = (small ? slots + trail++ % slots : impact++ % slots) * 4;
    events[offset] = u;
    events[offset + 1] = v;
    events[offset + 2] = now;
    events[offset + 3] = small ? .59 : 1;
    lastX = x;
    lastY = y;
  };
  const disturb = (event: PointerEvent) => {
    if (!event.isPrimary || event.button > 0) return;
    const moving = event.type === "pointermove";
    if (moving && event.pointerType === "touch") return;
    if (!(event.target instanceof Element) || event.target.closest("button,a,input,select,dialog,.deck,[data-play-surface]")) return;
    if (hero && !hero.contains(event.target)) return;
    splash(event.clientX, event.clientY, moving);
  };
  const star = (event: Event) => {
    const point = (event as CustomEvent<{x: number; y: number}>).detail;
    if (point && Number.isFinite(point.x) && Number.isFinite(point.y)) splash(point.x, point.y);
  };

  let frame = 0, last = -Infinity;
  const mobile = matchMedia("(pointer: coarse)");
  const resize = () => {
    const scale = Math.min(devicePixelRatio, (mobile.matches ? 1220 : 1860) / Math.max(canvas.clientWidth, 1));
    const width = Math.max(1, Math.round(canvas.clientWidth * scale));
    const height = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    last = -Infinity;
  };
  const render = (time: number) => {
    const interval = 1000 / (mobile.matches ? 24 : 30);
    if (time - last >= interval - 1) {
      // 只把仍活跃的波包发到 GPU，海面空闲时着色器跳过所有水圈计算。
      let n = 0;
      for (let i = 0; i < events.length; i += 4) {
        if (!events[i+3]) continue;
        const age = Math.max(0, time - events[i+2]) / 1000;
        const life = 1 - age / (i < slots*4 ? 2.45 : .65);
        if (life <= 0) { events[i+3] = 0; continue; }
        active[n++] = events[i];
        active[n++] = events[i+1];
        active[n++] = age;
        active[n++] = events[i+3] * life * life;
      }
      gl.uniform1f(seconds, time / 1000);
      gl.uniform1i(count, n / 4);
      if (n) gl.uniform4fv(drops, active);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // 保留未用完的时间，60 Hz 屏幕上的 24 Hz 绘制不会被量化成 20 Hz。
      last = time - last >= interval * 2 ? time : last + interval;
    }
    frame = requestAnimationFrame(render);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  window.addEventListener("pointerdown", disturb, { passive: true });
  window.addEventListener("pointermove", disturb, { passive: true });
  window.addEventListener("island-splash", star);
  render(performance.now());
  canvas.dataset.running = "true";
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("pointerdown", disturb);
    window.removeEventListener("pointermove", disturb);
    window.removeEventListener("island-splash", star);
    delete canvas.dataset.running;
    dispose();
  };
}
