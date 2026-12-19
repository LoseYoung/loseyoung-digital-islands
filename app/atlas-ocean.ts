// 在原画坐标系中分离四座岛、礁石、船只与码头。镜头移动时无需重建纹理。
const desktop = {
  width: 1672, height: 941, horizon: 315, moon: [890, 718], start: -100,
  coasts: [
    // 灯塔
    "M36 540 L62 519 L86 530 L120 500 L136 452 L340 361 L500 370 L538 472 L630 500 L656 571 L669 571 L686 589 L664 590 L673 607 L722 645 L687 655 L709 681 L688 689 L692 741 L636 740 L579 730 L535 735 L576 755 L524 765 L495 773 L530 794 L492 802 L464 791 L451 800 L420 806 L371 796 L347 796 L318 806 L265 797 L282 779 L264 754 L222 754 L209 746 L184 757 L143 745 L178 714 L113 714 L138 687 L82 686 L23 675 L52 651 L77 648 L41 639 L69 618 L111 618 L145 589 L99 582 L136 565 L46 558 L73 543 Z",
    // 港湾及停泊的帆船
    "M757 663 L770 638 L779 609 L821 570 L883 521 L965 487 L1119 481 L1247 531 L1293 564 L1385 611 L1392 650 L1411 685 L1401 703 L1362 706 L1381 724 L1291 722 L1297 709 L1194 708 L1187 715 L1089 715 L1084 704 L1062 692 L1077 687 L1100 631 L1079 629 L1059 623 L1001 621 L956 617 L875 639 L874 661 L896 690 L980 705 L1076 750 L1161 815 L1123 827 L1035 817 L1031 806 L922 790 L895 778 L840 762 L864 743 L864 736 L823 730 L841 717 L772 694 L764 681 Z",
    // 城堡
    "M627 319 L706 241 L853 147 L898 116 L910 82 L937 66 L948 35 L970 21 L985 79 L1076 151 L1191 173 L1221 251 L1256 319 L1231 320 L1239 327 L1112 347 L1022 337 L1028 358 L969 361 L977 368 L868 378 L783 369 L785 360 L725 358 L731 348 L658 338 L669 325 Z",
    // 峭壁
    "M1148 435 L1192 415 L1234 370 L1262 367 L1278 339 L1301 350 L1421 131 L1529 176 L1656 400 L1615 409 L1657 448 L1605 459 L1639 480 L1586 484 L1597 499 L1554 506 L1500 506 L1519 515 L1423 504 L1319 485 L1331 475 L1246 471 L1256 463 L1195 456 L1203 446 Z",
  ],
  falls: [
    "M997 242 L1009 244 L1015 264 L1018 245 L1025 243 L1030 316 L995 320 Z",
    "M974 187 L978 188 L987 229 L981 229 Z M967 242 L970 245 L978 305 L975 302 Z",
  ],
};

const portrait = {
  width: 863, height: 1823, horizon: 685, moon: [532, 345], start: 395,
  coasts: [
    "M26 884 L76 860 L87 835 L201 786 L235 798 L246 762 L276 775 L341 839 L423 906 L412 910 L442 936 L410 943 L429 956 L410 959 L408 982 L355 980 L314 982 L343 992 L304 997 L317 1009 L292 1012 L277 1008 L259 1015 L207 1010 L165 1010 L175 998 L124 989 L100 984 L116 971 L80 969 L100 958 L30 955 L44 942 L63 918 L84 920 L91 911 L64 903 L88 899 L41 894 L51 887 Z",
    "M379 702 L413 669 L492 604 L571 541 L603 508 L667 588 L778 612 L810 705 L791 711 L693 723 L647 719 L646 731 L544 740 L479 734 L484 729 L442 727 L451 718 L398 716 L403 706 Z",
    "M447 1132 L489 1100 L550 1059 L567 1064 L634 982 L647 934 L710 932 L730 1001 L831 1106 L806 1113 L833 1140 L797 1153 L818 1167 L781 1170 L794 1186 L732 1188 L729 1196 L642 1184 L589 1173 L592 1166 L517 1161 L531 1153 L482 1148 L497 1140 Z",
    "M78 1371 L100 1340 L181 1252 L280 1219 L382 1219 L527 1285 L599 1335 L623 1404 L582 1405 L596 1419 L518 1425 L518 1406 L447 1404 L432 1412 L358 1409 L336 1389 L346 1385 L362 1344 L357 1340 L284 1333 L236 1338 L191 1348 L198 1386 L296 1408 L429 1493 L382 1499 L324 1490 L300 1480 L231 1469 L221 1460 L153 1448 L179 1428 L149 1424 L163 1413 L102 1391 L110 1384 Z",
  ],
  falls: [
    "M623 651 L633 652 L637 670 L640 652 L645 651 L649 704 L624 704 Z",
    "M610 615 L614 615 L620 644 L616 644 Z M605 656 L608 656 L614 699 L611 698 Z",
  ],
};

function regions(chart: typeof desktop) {
  const { width, height, horizon, moon, coasts, falls, start } = chart;
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const brush = mask.getContext("2d", { alpha: false });
  if (!brush) throw new Error("Missing ocean mask");

  // R 为波浪强度，B 为离岸浪花的包络。远山间仅保留一缕月光。
  const haze = brush.createLinearGradient(0, horizon * .76, 0, horizon + height * .16);
  haze.addColorStop(0, "#000000");
  haze.addColorStop(.38, "#6a0000");
  haze.addColorStop(1, "#ff0000");
  brush.fillStyle = haze;
  brush.fillRect(0, 0, width, height);
  const channel = brush.createLinearGradient(moon[0]-width*.08, 0, moon[0]+width*.08, 0);
  channel.addColorStop(0, "transparent");
  channel.addColorStop(.5, "#a00000");
  channel.addColorStop(1, "transparent");
  brush.globalCompositeOperation = "lighten";
  brush.fillStyle = channel;
  brush.fillRect(0, 0, width, height);
  brush.globalCompositeOperation = "source-over";
  if (start > 0) {
    const fade = brush.createLinearGradient(0, start, 0, start + 140);
    fade.addColorStop(0, "black");
    fade.addColorStop(1, "transparent");
    brush.fillStyle = fade;
    brush.fillRect(0, 0, width, height);
  }

  brush.globalCompositeOperation = "lighten";
  brush.lineJoin = "round";
  const land = new Path2D(coasts.join(" "));
  for (const [radius, blue] of [[30, 20], [21, 54], [14, 110], [8, 201], [4, 255]]) {
    brush.strokeStyle = `rgb(0,0,${blue})`;
    brush.lineWidth = radius * 2;
    brush.stroke(land);
  }
  brush.globalCompositeOperation = "source-over";
  brush.fillStyle = "#000";
  brush.fill(land, "nonzero");
  // G 限制纵向流动，峡谷两侧建筑始终使用清晰的原图。
  brush.fillStyle = "#00ff00";
  brush.fill(new Path2D(falls.join(" ")));
  brush.filter = "blur(2.6px)";
  brush.drawImage(mask, 0, 0);
  return mask;
}

const vertex = `
attribute vec2 pos;
varying vec2 uv;
void main() {
  gl_Position = vec4(pos, 0., 1.);
  uv = vec2(.5 + .5 * pos.x, .5 - .5 * pos.y);
}`;

const slots = 3;
const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D plate;
uniform sampler2D regions;
uniform sampler2D waves;
uniform vec2 size, moon;
uniform float time;
uniform vec4 drops[${slots * 2}];
uniform int count;

vec2 slope(vec2 p) { return texture2D(waves, p).ra * 2. - 1.; }
float luma(vec3 c) { return dot(c, vec3(.24, .65, .11)); }

void main() {
  vec3 zone = texture2D(regions, uv).rgb;
  if (max(zone.r, zone.g) < .02) { gl_FragColor = vec4(0.); return; }
  vec2 p = uv * size;

  if (zone.g > .02) {
    // 水帘顺着崖壁下坠。水线与雾滴的流速不同，避开桥墩与崖顶。
    vec2 stream = slope(p*vec2(.064,.004) - vec2(.004,.23)*time);
    vec2 mist = slope(p*vec2(.028,.0033) + stream*.008 - vec2(0.,.24)*time);
    vec3 fall = texture2D(plate, uv + vec2(stream.x*.66, mist.y*5.)/size).rgb;
    float spray = .26*stream.y + .21*mist.y;
    gl_FragColor = vec4(fall*(1.+spray) + vec3(.42,.74,.98)*max(spray,0.), zone.g*.87);
    return;
  }

  // 风向和潮向交错。低频长浪负责折射，短浪只改变反射，避免远景抖动。
  float depth = smoothstep(.08, .96, uv.y);
  float scale = .43 + depth*.72;
  vec2 st = vec2((p.x-.5*size.x)/(scale*250.), log(.28 + uv.y)*size.y/112.);
  vec2 swell = slope(st + vec2(.012, -.028)*time);
  vec2 chop = slope(st * vec2(1.87, 2.05) - vec2(.041, .058)*time + .025*swell);
  vec2 wind = slope(st * vec2(3.21, 3.65) + vec2(.076, -.102)*time + .014*chop);
  vec2 normal = swell + .59*chop + .34*wind;

  vec2 push = vec2(0.);
  float crest = 0.;
  for (int i = 0; i < ${slots * 2}; ++i) {
    if (i >= count) break;
    vec4 hit = drops[i];
    vec2 delta = p-hit.xy;
    delta.y *= 2.9 - hit.y/size.y;
    float d = length(delta);
    // 负值代表游标掠过的短尾流，点击与星星入海则激发宽而持久的波环。
    bool trail = hit.w < 0.;
    float r = d - hit.z*(trail ? 82. : 80. + scale*61.);
    float band = r / (trail ? 9. : 14. + hit.z*17.);
    if (abs(band) > 2.5) continue;
    float pulse = exp(-band*band) * abs(hit.w);
    float phase = r*(trail ? .41 : .24 - .0008*r) + (1.3 + hit.z)*swell.y + chop.y;
    push += pulse * sin(phase) * delta / max(1., d);
    float lip = max(0., cos(phase));
    crest += pulse * lip * lip * clamp(.82 + wind.y*1.55 + chop.y, .26, 1.65);
  }

  // 潮水越靠近岸边，折射越弱。起伏的白沫仅沿原画中已有的碎浪生长。
  float tide = .5 + .5*sin(zone.b*7. - 2.6*time + 2.8*swell.x);
  float openSea = smoothstep(.15,.94,zone.r) * (1.-.84*zone.b);
  vec2 flow = ((swell + .37*chop) * vec2(3.55,2.38) + push*vec2(8.,4.)) * scale;
  vec3 water = texture2D(plate, uv + flow*openSea/size).rgb;
  float light = luma(water);
  float foam = zone.b * smoothstep(.16, .6, light) * tide * (.72 + chop.y + .6*wind.y);
  normal += 1.5*push;

  // 利用原画亮度与色温判断银色的月影和港口的暖光，分别切出短促的波峰。
  float axis = mix(moon.x, moon.y, smoothstep(.0,.91,uv.y));
  float path = (p.x-axis)/(65.+depth*60.);
  float silver = exp(-path*path);
  float amber = smoothstep(.02,.23,water.r-water.b);
  float tilt = normal.y - .29 + .075*path;
  float facet = exp(-43.*tilt*tilt-7.*normal.x*normal.x);
  vec3 spec = mix(vec3(.69,.86,1.), vec3(1.,.65,.21), amber);
  float flash = facet * (.013 + silver*(.094 + .39*light) + light*(.14 + .72*amber));
  vec3 lit = water * (1. + .245*normal.y - .045*abs(normal.x));
  lit += (spec*flash + vec3(.65,.86,1.)*(.58*crest + .65*foam))*(1.-water*.64);
  gl_FragColor = vec4(lit, smoothstep(.03,1.,zone.r)*min(.93,.68 + .18*zone.b + .52*crest));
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

export function beginOcean(canvas: HTMLCanvasElement, plate: HTMLImageElement): (() => void) | undefined {
  if (!plate.naturalWidth || !plate.naturalHeight) return;
  const chart = plate.naturalHeight > plate.naturalWidth ? portrait : desktop;
  const gl = canvas.getContext("webgl", {
    alpha: true, premultipliedAlpha: false, antialias: false, depth: false, powerPreference: "low-power",
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  const buffer = gl.createBuffer(), image = gl.createTexture(), mask = gl.createTexture(), waves = gl.createTexture();
  const dispose = () => {
    gl.deleteTexture(image);
    gl.deleteTexture(mask);
    gl.deleteTexture(waves);
    gl.deleteBuffer(buffer);
    gl.useProgram(null);
    gl.deleteProgram(program);
    delete canvas.dataset.running;
  };
  if (!buffer || !image || !mask || !waves) { dispose(); return; }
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

  try {
    const shore = regions(chart);
    for (const [unit, name, texture, source] of [
      [0, "plate", image, plate], [1, "regions", mask, shore],
    ] as const) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.uniform1i(gl.getUniformLocation(program, name), unit);
    }
  } catch {
    // 老设备或资源不可用时，由下方原图无缝接替整层。
    dispose();
    return;
  }
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, waves);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, size, size, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, waveField());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(gl.getUniformLocation(program, "waves"), 2);
  gl.uniform2f(gl.getUniformLocation(program, "size"), chart.width, chart.height);
  gl.uniform2f(gl.getUniformLocation(program, "moon"), chart.moon[0], chart.moon[1]);
  if (gl.getError() !== gl.NO_ERROR) { dispose(); return; }
  const seconds = gl.getUniformLocation(program, "time");
  const drops = gl.getUniformLocation(program, "drops[0]");
  const count = gl.getUniformLocation(program, "count");

  // 触屏只处理落水，不跟踪滑动，保留页面原生滚动和横滑切岛。
  const hero = canvas.closest(".world-map");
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
    if (u < 0 || u > 1 || v < 0 || v > 1) return;
    const offset = (small ? slots + trail++ % slots : impact++ % slots) * 4;
    events[offset] = u * chart.width;
    events[offset + 1] = v * chart.height;
    events[offset + 2] = now;
    events[offset + 3] = small ? -.47 : 1;
    lastX = x;
    lastY = y;
  };
  const disturb = (event: PointerEvent) => {
    if (!event.isPrimary || event.button > 0) return;
    const moving = event.type === "pointermove";
    if (moving && (event.buttons !== 0 || event.pointerType === "touch")) return;
    if (!(event.target instanceof Element) || event.target.closest("button,a,input,select,dialog,[role=button],[data-play-surface]")) return;
    if (!hero?.contains(event.target)) return;
    splash(event.clientX, event.clientY, moving);
  };
  const star = (event: Event) => {
    const point = (event as CustomEvent<{x: number; y: number}>).detail;
    if (point && Number.isFinite(point.x) && Number.isFinite(point.y)) splash(point.x, point.y);
  };

  let frame = 0, last = -Infinity;
  const mobile = matchMedia("(pointer: coarse)");
  const resize = () => {
    const scale = Math.min(1, (mobile.matches ? 1220 : 1672) / Math.max(chart.width, chart.height),
      devicePixelRatio * canvas.clientWidth / chart.width);
    const width = Math.max(1, Math.round(chart.width * scale));
    const height = Math.max(1, Math.round(chart.height * scale));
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
  render(performance.now());
  if (gl.getError() !== gl.NO_ERROR) {
    cancelAnimationFrame(frame);
    observer.disconnect();
    dispose();
    return;
  }
  window.addEventListener("pointerdown", disturb, { passive: true });
  window.addEventListener("pointermove", disturb, { passive: true });
  window.addEventListener("island-splash", star);
  canvas.dataset.running = "true";
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("pointerdown", disturb);
    window.removeEventListener("pointermove", disturb);
    window.removeEventListener("island-splash", star);
    dispose();
  };
}
