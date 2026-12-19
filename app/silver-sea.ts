// 海平线和月光在两张原画上的位置。画面缩放只影响帧缓冲的尺寸。
const landscape = { width: 1839, height: 855, horizon: 604, moon: 1180 };
const portrait = { width: 862, height: 1825, horizon: 1192, moon: 430 };

const vertex = `
attribute vec2 pos;
varying vec2 uv;
void main() {
  gl_Position = vec4(pos, 0., 1.);
  uv = vec2(.5 + .5 * pos.x, .5 - .5 * pos.y);
}`;

const taps = 3, trails = 4;
const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D plate, waves;
uniform vec2 size;
uniform float time, horizon, moon, coverage;
uniform vec4 hits[${taps + trails}];
uniform int count;

vec3 spectrum(vec2 p) { return texture2D(waves, p).rgb * 2. - 1.; }

void main() {
  // 视口只占海平线以下的像素。coverage 吸收整个像素取整带来的偏差。
  vec2 tex = vec2(uv.x, 1. - (1.-uv.y)*coverage);
  vec2 p = tex * size;
  float z = (p.y-horizon)/(size.y-horizon);
  float veil = smoothstep(0., .095, z);
  float depth = .32 + .81*z;
  vec2 sea = vec2((p.x-moon)/(.78 + .34*z), log(.32 + z)*(size.y-horizon));

  // 长波作近似椭圆轨道运动。短波角频率更高、相速度更低，三列波峰在海面上相交。
  vec3 phase = sea.x*vec3(.008, -.014, .022) + sea.y*vec3(.052, .085, .139)
             - time*vec3(1.43, 1.84, 2.34);
  vec3 rise = sin(phase);
  vec3 roll = cos(phase);
  vec2 orbit = vec2(dot(roll, vec3(5.2,-2.8,1.3)), dot(rise, vec3(4.4,2.2,1.1)));
  vec2 st = sea/vec2(403., 217.);
  vec3 chop = spectrum(st + vec2(.024,-.062)*time + .002*orbit);
  vec3 wind = spectrum(st*2.39 - vec2(.043,.092)*time + .015*chop.xy);
  vec3 spray = spectrum(st*5.12 + vec2(-.063,-.136)*time + .012*wind.xy);
  vec2 normal = vec2(dot(roll,vec3(.14,-.095,.082)), dot(roll,vec3(.21,.17,.13)))
              + .69*chop.xy + .39*wind.xy + .23*spray.xy;

  // 落点周围的同心波与掠过海面的 V 形尾流。先裁掉波包之外的像素。
  vec2 wake = vec2(0.);
  float foam = 0.;
  for (int i = 0; i < ${taps + trails}; ++i) {
    if (i >= count) break;
    vec4 hit = hits[i];
    float age = hit.z;
    float h = (hit.y-horizon)/(size.y-horizon);
    vec2 d = p - hit.xy;
    d.y *= 1./(.18 + .36*h);
    d /= .53 + .77*h;
    float dist = length(d);
    float r, width, pulse;
    vec2 dir;
    if (hit.w < 0.) {
      r = dist - 152.*age;
      width = 17.+age*15.;
      if (abs(r) > 2.5*width) continue;
      dir = d / max(1.,dist);
      pulse = 1.-age/2.5;
    } else {
      if (dist > 138.) continue;
      vec2 along = vec2(cos(hit.w), sin(hit.w));
      vec2 side = vec2(-along.y, along.x);
      float behind = -dot(d, along);
      float crosswise = dot(d, side);
      r = abs(crosswise) - max(0.,behind)*.36 - 54.*age;
      width = 9.+8.*age;
      if (abs(r) > 2.5*width) continue;
      dir = side*sign(crosswise);
      pulse = .68*(1.-age/.71)*smoothstep(-15.,12.,behind)*(1.-smoothstep(25.,125.,behind));
    }
    float band = r/width;
    float strength = exp(-band*band) * pulse*pulse;
    float angle = r*(.275-.0013*r) + 1.2*chop.x + .66*wind.y;
    wake += strength*sin(angle)*dir;
    float lip = max(0.,cos(angle));
    foam += strength*lip*lip*clamp(.96 + 1.24*wind.z + .75*spray.z,.27,1.7);
  }

  // 折射仅影响底片中的海浪。收住边缘的采样，避免海平线、远岛或图像边缘被拉伸。
  vec2 flow = orbit + vec2(chop.x*3.6, chop.z*2.3) + vec2(wind.x,wind.z)*.73 + vec2(9.,6.)*wake;
  vec2 margin = min(p-vec2(0.,horizon), size-p);
  vec2 at = tex + smoothstep(vec2(0.), vec2(18.), margin)*veil*depth*flow/size;
  vec3 water = texture2D(plate, at).rgb;
  float light = dot(water, vec3(.24,.65,.11));
  normal += wake*1.5;

  // 月亮映在朝向观察者的小浪面上。长浪抬升时，破碎浪尖聚起细小白沫。
  float path = (p.x-moon) / (103.+139.*z);
  float silver = exp(-path*path);
  vec2 tilt = normal - vec2(-.18*path, .26+.095*z);
  float facet = exp(-dot(tilt*tilt,vec2(10.,48.)));
  float sheen = facet*(.016+.16*light + silver*(.19+.44*light));
  float peak = smoothstep(.16,.88,.57*rise.x+.38*rise.y+.4*chop.z+.3*wind.z);
  float froth = peak*smoothstep(.04,.31,light)*max(0.,.29+.66*spray.z+.48*wind.y);
  vec3 lit = water*(1.+.33*normal.y-.05*abs(normal.x));
  lit += vec3(.35,.67,1.)*.042*max(0.,normal.y+.18);
  lit += (vec3(.86,.93,1.)*sheen + vec3(.67,.84,1.)*(froth+.82*foam))*(1.-.75*water);
  gl_FragColor = vec4(lit, veil);
}`;

// 每一项在纹理边缘恰好完成整数个周期。RG 储存两个方向上的坡度，B 储存与坡度相差四分之一周期的高度。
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
  const values = new Float32Array(size * size * 3);
  harmonics.forEach(([kx, ky], n) => {
    const amplitude = 1 / (Math.hypot(kx, ky) * (1 + n*.12));
    let offset = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const angle = x*kx + y*ky + 41*n*n;
        const sample = sine[(angle+size/4) & (size-1)] * amplitude;
        values[offset++] += sample * kx * 1.85;
        values[offset++] += sample * ky;
        values[offset++] += sine[angle & (size-1)] * amplitude * 5;
      }
    }
  });
  field = Uint8Array.from(values, v => Math.round(Math.max(0, Math.min(255, 127.5 + 26*v))));
  return field;
}

export function beginOcean(canvas: HTMLCanvasElement, plate: HTMLImageElement) {
  if (!plate.naturalWidth || !plate.naturalHeight) return;
  const scene = plate.naturalHeight > plate.naturalWidth ? portrait : landscape;
  const { width, height, horizon, moon } = scene;
  const gl = canvas.getContext("webgl", {
    alpha: true, premultipliedAlpha: false, antialias: false, depth: false, powerPreference: "low-power",
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  const buffer = gl.createBuffer(), image = gl.createTexture(), waves = gl.createTexture();
  const dispose = () => {
    gl.deleteTexture(image);
    gl.deleteTexture(waves);
    gl.deleteBuffer(buffer);
    gl.useProgram(null);
    gl.deleteProgram(program);
    delete canvas.dataset.running;
  };
  if (!buffer || !image || !waves) { dispose(); return; }
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { dispose(); return; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, "pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate);
  } catch {
    dispose();
    return;
  }
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, waves);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, size, size, 0, gl.RGB, gl.UNSIGNED_BYTE, waveField());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(gl.getUniformLocation(program, "plate"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "waves"), 1);
  gl.uniform2f(gl.getUniformLocation(program, "size"), width, height);
  gl.uniform1f(gl.getUniformLocation(program, "moon"), moon);
  gl.uniform1f(gl.getUniformLocation(program, "horizon"), horizon);
  const seconds = gl.getUniformLocation(program, "time");
  const hits = gl.getUniformLocation(program, "hits[0]");
  const count = gl.getUniformLocation(program, "count");
  const coverage = gl.getUniformLocation(program, "coverage");

  // 触点和尾流分开保留。拖过时只更新最近几段方向，不打断刚刚产生的涟漪。
  const events = new Float32Array((taps + trails) * 4);
  const active = new Float32Array(events.length);
  const surface = canvas.closest(".exposure");
  let impact = 0, trail = 0, lastSample = -Infinity, lastX = 0, lastY = 0;
  const disturb = (event: PointerEvent) => {
    if (!event.isPrimary || event.button > 0) return;
    if (!(event.target instanceof Element) || event.target.closest("button,a,input,select,dialog,[role=button]")) return;
    const now = performance.now();
    const moving = event.type === "pointermove";
    if (moving && now-lastSample < 54) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) / rect.width * width;
    const y = (event.clientY - rect.top) / rect.height * height;
    if (x < 0 || x > width || y <= horizon || y > height) return;
    if (surface?.parentElement && !surface.parentElement.contains(event.target)) return;
    const dx = x-lastX, dy = y-lastY;
    if (moving && Math.hypot(dx,dy) < 9) return;
    if (!moving || now-lastSample < 350) {
      const offset = (moving ? taps + trail++ % trails : impact++ % taps) * 4;
      const aspect = .18 + .36 * (y-horizon)/(height-horizon);
      events[offset] = x;
      events[offset+1] = y;
      events[offset+2] = now;
      events[offset+3] = moving ? Math.atan2(dy/aspect, dx) + Math.PI*2 : -1;
    }
    lastX = x;
    lastY = y;
    lastSample = now;
  };
  let frame = 0, last = -Infinity;
  const mobile = matchMedia("(pointer: coarse)");
  const resize = () => {
    const scale = Math.min(1, (mobile.matches ? 1460 : 1840) / Math.max(width,height),
      devicePixelRatio * canvas.clientWidth / width);
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    // 仅在下方海面范围内运行片元着色器，透明的天空与鲸由底图直接显示。
    const seaHeight = Math.max(1, Math.floor(h * (height-horizon) / height));
    gl.viewport(0, 0, w, seaHeight);
    gl.uniform1f(coverage, seaHeight / h);
    last = -Infinity;
  };
  const render = (time: number) => {
    const interval = 1000 / (!mobile.matches && time - lastSample < 850 ? 60 : 30);
    if (time - last >= interval - 1) {
      let n = 0;
      for (let i = 0; i < events.length; i += 4) {
        if (!events[i+3]) continue;
        const age = Math.max(0, time - events[i+2]) / 1000;
        if (age >= (i < taps*4 ? 2.5 : .71)) { events[i+3] = 0; continue; }
        active[n++] = events[i];
        active[n++] = events[i+1];
        active[n++] = age;
        active[n++] = events[i+3];
      }
      gl.uniform1f(seconds, time / 1000);
      gl.uniform1i(count, n / 4);
      if (n) gl.uniform4fv(hits, active);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      last = time - last >= interval * 2 ? time : last + interval;
    }
    frame = requestAnimationFrame(render);
  };
  const observer = new ResizeObserver(resize);
  resize();
  render(performance.now());
  if (gl.getError() !== gl.NO_ERROR) {
    cancelAnimationFrame(frame);
    dispose();
    return;
  }
  observer.observe(canvas);
  window.addEventListener("pointerdown", disturb, { passive: true });
  window.addEventListener("pointermove", disturb, { passive: true });
  canvas.dataset.running = "true";
  const stop = () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("pointerdown", disturb);
    window.removeEventListener("pointermove", disturb);
    canvas.removeEventListener("webglcontextlost", stop);
    dispose();
  };
  canvas.addEventListener("webglcontextlost", stop);
  // 海面已经完全淡出时保留纹理，反向滚动无需重新编译着色器。
  let suspended = false;
  return {
    dispose: stop,
    suspend(value: boolean) {
      if (value === suspended) return;
      suspended = value;
      if (suspended) {
        cancelAnimationFrame(frame);
        delete canvas.dataset.running;
      } else {
        last = -Infinity;
        canvas.dataset.running = "true";
        frame = requestAnimationFrame(render);
      }
    },
  };
}
