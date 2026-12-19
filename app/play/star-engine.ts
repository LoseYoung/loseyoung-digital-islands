import { clamp, makeSkipPlan, pointOnHop, releaseVelocity, type Point, type Hop } from "./physics";
import { motionAllowed, PLAY_EVENT, watchRest } from "./runtime";

/** 首屏局部的星体轨迹 + 透视水圈。不增加第二套全屏 WebGL。 */
export function mountStar(host: HTMLElement, report: (message: string) => void) {
  const button = host.querySelector<HTMLButtonElement>(".throw-star")!;
  const canvas = host.querySelector<HTMLCanvasElement>("canvas")!;
  const ctx = canvas.getContext("2d");
  if (!ctx) { button.hidden = true; return () => {}; }
  const abort = new AbortController(), { signal } = abort;
  let width = 1, height = 1, frame = 0, plan: Hop[] = [], index = 0, hopStart = 0, busy = false;
  let rings: { x: number; y: number; at: number; scale: number }[] = [];
  let trail: Point[] = [];
  let pointer: number | null = null, dragged = false, origin: Point = { x: .82, y: .14 };
  let samples: { point: Point; time: number }[] = [];
  let suppressClick = false;
  const portrait = matchMedia("(max-aspect-ratio: 9/10)");
  const goal = { x:.47, y:.883 };
  // 横图的水道在港口前方，竖图的水道在两座近岛之间。落点预览和实际轨迹共用同一投影。
  const overWater = (start:Point, velocity:Point) => {
    const hops = makeSkipPlan(start, velocity);
    const tall = portrait.matches;
    return hops.map((hop, i) => {
      const x = hop.to.x;
      // 竖图将投掷范围限制在石塔以西，横图将落点放在岸线以南。
      if (tall) hop.to.x = .08 + x*.48;
      const offset = tall ? -.005 : .025;
      hop.to.y = goal.y + offset - i*(tall ? .006 : .011);
      hop.height *= tall ? .54 : .69;
      return hop;
    });
  };
  const drawGoal = (alpha = .24) => {
    ctx.strokeStyle = `rgba(215,226,200,${alpha})`; ctx.lineWidth = 1;
    ctx.setLineDash([3, 8]); ctx.beginPath(); ctx.ellipse(goal.x * width, goal.y * height, width * .045, height * .024, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  };
  const landsInMoonlight = (p: Point) => Math.hypot((p.x - goal.x) / .045, (p.y - goal.y) / .024) <= 1;

  const restore = () => {
    button.style.removeProperty("left"); button.style.removeProperty("top");
    button.dataset.flying = "false"; button.dataset.dragging = "false";
    button.setAttribute("aria-busy", "false");
  };
  const cancel = () => {
    cancelAnimationFrame(frame); frame = 0; busy = false; rings = []; trail = []; plan = [];
    if (pointer !== null && button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer);
    pointer = null; samples = []; restore(); ctx.clearRect(0, 0, width, height);
  };
  const resize = () => {
    cancel();
    goal.x = portrait.matches ? .4 : .47;
    goal.y = portrait.matches ? .633 : .883;
    const rect = host.getBoundingClientRect(); width = rect.width; height = rect.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.25, 1600 / Math.max(width, height, 1));
    canvas.width = Math.max(1, Math.round(width * ratio)); canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const local = (event: PointerEvent): Point => {
    const rect = host.getBoundingClientRect();
    return { x: clamp((event.clientX - rect.left) / Math.max(rect.width, 1), .04, .96), y: clamp((event.clientY - rect.top) / Math.max(rect.height, 1), .03, .86) };
  };
  const star = (p: Point, alpha = 1) => {
    ctx.globalAlpha = alpha; ctx.fillStyle = "#eef4df"; ctx.shadowColor = "#d7e9ee"; ctx.shadowBlur = 16;
    const x = p.x * width, y = p.y * height;
    ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 3, y - 2); ctx.lineTo(x + 7, y); ctx.lineTo(x + 2, y + 2); ctx.lineTo(x, y + 7); ctx.lineTo(x - 2, y + 2); ctx.lineTo(x - 7, y); ctx.lineTo(x - 2, y - 2); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  };
  const drawRings = (now: number) => {
    rings = rings.filter(r => now - r.at < 2000);
    for (const ring of rings) {
      const t = Math.max(0, (now - ring.at) / 2000);
      // 接触高光先出现，然后少量水珠回落，最后只剩透明透视涟漪。
      if (t < .24) {
        const impact = t / .24;
        ctx.globalAlpha = 1 - impact;
        ctx.fillStyle = "#e1edf0";
        ctx.beginPath(); ctx.ellipse(ring.x * width, ring.y * height, (2 + impact * 15) * ring.scale, 1.5 * ring.scale, 0, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 9; i++) {
          const a = i * 2.39996;
          const dx = Math.cos(a) * impact * 30 * ring.scale;
          const dy = Math.sin(a) * impact * 6 - Math.sin(impact * Math.PI) * (12 + i % 3 * 5) * ring.scale;
          ctx.beginPath(); ctx.arc(ring.x * width + dx, ring.y * height + dy, .7 + (i % 2) * .3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      for (let band = 0; band < 3; band++) {
        const age = t - band * .10; if (age <= 0) continue;
        const radius = (8 + age * Math.min(width * .14, 190)) * ring.scale;
        ctx.strokeStyle = `rgba(209, 229, 234, ${Math.max(0, (1 - t) * (.48 - band * .09))})`;
        ctx.lineWidth = band ? 1 : 1.5;
        ctx.beginPath(); ctx.ellipse(ring.x * width, ring.y * height, radius, radius * .24, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
  };
  const render = (now: number) => {
    frame = 0; ctx.clearRect(0, 0, width, height);
    // 按时间推进，而不是按帧数；卡顿时可跨过多段，但每个落点只触发一次。
    while (index < plan.length && now - hopStart >= plan[index].duration * 1000) {
      hopStart += plan[index].duration * 1000;
      const point = plan[index].to;
      rings.push({ ...point, at: hopStart, scale: 1 - index * .085 });
      const rect = host.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("island-splash", {
        detail: { x: rect.left + point.x * width, y: rect.top + point.y * height },
      }));
      index++;
    }
    drawGoal(busy ? .23 : .1); drawRings(now);
    if (index < plan.length) {
      const position = pointOnHop(plan[index], (now - hopStart) / (plan[index].duration * 1000));
      trail.push(position); if (trail.length > 8) trail.shift();
      trail.forEach((p, i) => { ctx.fillStyle = `rgba(202,223,235,${i / trail.length * .18})`; ctx.beginPath(); ctx.arc(p.x * width, p.y * height, 1.3, 0, Math.PI * 2); ctx.fill(); });
      star(position);
    } else if (busy) {
      const reached = plan.length > 0 && landsInMoonlight(plan.at(-1)!.to);
      busy = false; restore(); trail = [];
      report((plan.length === 1 ? "轻轻落水，一圈涟漪。" : `这颗星，跳过了 ${plan.length} 次海面。`) + (reached ? "最后一跳，停在了月光里。" : "试着让最后一跳，停进那片月光。"));
      if (reached) rings.push({ ...goal, at: now, scale: 1.6 });
    }
    if (busy || rings.length) frame = requestAnimationFrame(render);
  };
  const launch = (start: Point, velocity: Point) => {
    cancelAnimationFrame(frame); ctx.clearRect(0, 0, width, height);
    plan = overWater(start, velocity); index = 0; hopStart = performance.now(); rings = []; trail = [];
    if (!motionAllowed()) {
      // 减少动态效果时提供等价结果和静态落点，不强行播放飞行。
      rings = plan.map((hop, i) => ({ ...hop.to, at: hopStart - 500, scale: 1 - i * .085 }));
      drawRings(hopStart); restore(); busy = false;
      report(`静态模式：这次投掷落水 ${plan.length} 次。开启动效后可观看轨迹。`); return;
    }
    busy = true; button.dataset.flying = "true"; button.setAttribute("aria-busy", "true");
    report("星光正掠过海面……"); frame = requestAnimationFrame(render);
  };
  const announce = () => window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: "star" }));
  button.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || busy) return;
    event.stopPropagation(); announce(); cancelAnimationFrame(frame); frame = 0; rings = []; trail = []; ctx.clearRect(0, 0, width, height); drawGoal(); pointer = event.pointerId; dragged = false; suppressClick = false;
    origin = local(event); samples = [{ point: origin, time: event.timeStamp }];
    button.setPointerCapture(pointer); button.dataset.dragging = "true";
  }, { signal });
  button.addEventListener("pointermove", event => {
    if (pointer !== event.pointerId) return;
    event.stopPropagation(); const p = local(event); const time = event.timeStamp;
    dragged ||= Math.hypot((p.x - origin.x) * width, (p.y - origin.y) * height) > 8;
    samples.push({ point: p, time });
    // 不能把低帧率下超过采样窗口的前一点全部删掉，否则快甩会被误算为零速度。
    while (samples.length > 2 && (time - samples[1].time > 150 || samples.length > 16)) samples.shift();
    if (dragged) {
      button.style.left = `${p.x * 100}%`; button.style.top = `${p.y * 100}%`;
      ctx.clearRect(0, 0, width, height); drawGoal(.4);
      const landing = overWater(p, releaseVelocity(samples, p, time))[0].to;
      ctx.strokeStyle = "rgba(219,234,230,.34)"; ctx.lineWidth = 1; ctx.setLineDash([2,6]);
      ctx.beginPath(); ctx.moveTo(p.x * width, p.y * height); ctx.lineTo(landing.x * width, landing.y * height); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.ellipse(landing.x * width, landing.y * height, 16, 4, 0, 0, Math.PI * 2); ctx.stroke();
      report("松手投掷 · 虚线提示首次落点，月光圈等待最后一跳。");
    }
  }, { signal });
  button.addEventListener("pointerup", event => {
    if (pointer !== event.pointerId) return;
    event.stopPropagation(); const end = local(event); const now = event.timeStamp;
    pointer = null; button.dataset.dragging = "false";
    if (dragged) {
      suppressClick = true;
      launch(end, releaseVelocity(samples, end, now));
    } else restore();
  }, { signal });
  button.addEventListener("click", event => {
    event.stopPropagation();
    if (suppressClick) { suppressClick = false; return; }
    if (busy) return;
    announce(); const rect = button.getBoundingClientRect(), parent = host.getBoundingClientRect();
    launch({ x: (rect.left + rect.width / 2 - parent.left) / width, y: (rect.top + rect.height / 2 - parent.top) / height }, { x: portrait.matches ? 1.18 : -.95, y: .22 });
  }, { signal });
  button.addEventListener("pointercancel", cancel, { signal });
  button.addEventListener("lostpointercapture", () => { if (pointer !== null) cancel(); }, { signal });
  host.addEventListener("keydown", event => { if (event.key === "Escape") { cancel(); report("星光回到了原处。 "); } }, { signal });
  window.addEventListener(PLAY_EVENT, event => { if ((event as CustomEvent).detail !== "star") cancel(); }, { signal });
  const unwatch = watchRest(host, cancel);
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  return () => { cancel(); abort.abort(); observer.disconnect(); unwatch(); };
}
