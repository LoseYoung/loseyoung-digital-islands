// Render just the ocean. Coordinates are relative to the uncropped photograph,
// so the waterline stays fixed when the composition changes on mobile.
const vertex = `
attribute vec2 pos;
varying vec2 uv;
void main(){
  gl_Position = vec4(pos,0.,1.);
  uv = vec2(.5 + pos.x*.5, .5 - pos.y*.5);
}`;

const fragment = `
precision highp float;
uniform sampler2D photo;
uniform float seconds;
uniform float shore;
uniform vec3 splash;
varying vec2 uv;

void main() {
  float z = uv.y;
  float t = seconds;
  // Perspective compresses wave crests near the horizon.
  vec2 p = vec2(uv.x * 17., log(1.+z*5.) * 46.);
  float longWave = sin(p.y - 1.55*t + 1.6*sin(p.x*.84 + t*.45));
  float chop = cos(1.92*p.y + 1.2*t + 1.45*sin(p.x*2.1 - t*.58));
  float swell = sin(.36*p.y - .87*t + p.x*.73);
  float glint = sin(4.8*p.y - 2.6*t + p.x + chop*1.7);
  float depth = smoothstep(shore, shore + .16, z);
  vec2 st = vec2(uv.x, .64 + z*.36);
  vec2 drift = vec2(.0035 * (chop + swell) + .0018*glint,
                    .0022 * longWave + .0008 * chop + .0024 * swell);
  float age = t-splash.z;
  vec2 delta = (uv.xy-splash.xy)*vec2(1.,.58);
  float distance = length(delta);
  float ring = distance - age*.085;
  float wake = sin(315.*ring) * exp(-abs(ring)*64.) * max(0.,1.-age*.42);
  drift += .012 * wake * delta / (.001+distance);
  vec3 color = texture2D(photo,st+depth*(.55+z)*drift).rgb;
  color *= 1. + depth*(.12*longWave+.09*chop+.23*wake);
  color += vec3(.08,.14,.18)*depth*(max(0.,wake) + .45*pow(max(0.,glint*longWave),5.));
  gl_FragColor = vec4(color,1.);
}`;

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
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, "pos");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
  const seconds = gl.getUniformLocation(program, "seconds");
  const splash = gl.getUniformLocation(program, "splash");
  gl.uniform1f(gl.getUniformLocation(program, "shore"), shore);
  gl.uniform3f(splash, 0, 0, -10);
  const resize = () => {
    const scale = Math.min(devicePixelRatio, 1720 / canvas.clientWidth);
    canvas.width = Math.ceil(canvas.clientWidth * scale);
    canvas.height = Math.ceil(canvas.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const start = performance.now();
  let frame = 0, last = -100;
  const render = (time: number) => {
    if (time - last >= 1000 / 30 - 1) {
      gl.uniform1f(seconds, (time - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      last = time;
    }
    frame = requestAnimationFrame(render);
  };
  const disturb = (e: PointerEvent) => {
    if ((e.target as Element).closest("button,a,[data-play-surface]")) return;
    const bounds = canvas.getBoundingClientRect();
    if (e.clientY < bounds.top || e.clientY > bounds.bottom) return;
    gl.uniform3f(splash, (e.clientX - bounds.left)/bounds.width, (e.clientY - bounds.top)/bounds.height, (performance.now()-start)/1000);
  };
  window.addEventListener("pointerdown", disturb, { passive: true });
  render(start);
  canvas.dataset.running = "true";
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("pointerdown", disturb);
    delete canvas.dataset.running;
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}
