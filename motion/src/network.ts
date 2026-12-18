import { Easing, interpolate } from "remotion";
import { device, packet } from "./models";
import {
  amber,
  field,
  globe,
  glow,
  mint,
  Pen,
  pink,
  purple,
} from "./particles";
import type { Scene } from "./scenes";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const palette = [purple, mint, amber, pink, "#8bafff"];
export function pathColor(scene: Scene, step: number) {
  const [a, b] = scene.steps[step];
  return a > b ? mint : amber;
}
function link(
  c: Pen,
  scene: Scene,
  index: number,
  progress: number | null,
  t: number,
) {
  const [a, b] = scene.steps[index];
  if (a === b) return;
  const [, , , x1, y1] = scene.devices[a],
    [, , , x2, y2] = scene.devices[b];
  const dx = x2 - x1,
    dy = y2 - y1;
  const dir = Math.sign(dx);
  const lane = 450 + index * 134;
  const arch = scene.lanes
    ? 0
    : Math.abs(dx) > 740
      ? 192
      : scene.branch
        ? 0
        : 44;
  const at = (u: number) => {
    const x = x1 + dx * u;
    const y = scene.lanes ? lane : y1 + dy * u - arch * Math.sin(Math.PI * u);
    return { x, y };
  };
  const color = pathColor(scene, index);
  const active = progress !== null;
  const start =
    (scene.lanes ? 142 : scene.branch && a > 1 ? 64 : 95) / Math.abs(dx);
  const end =
    1 - (scene.lanes ? 142 : scene.branch && b > 1 ? 64 : 95) / Math.abs(dx);
  const travel = (p: number) => start + (end - start) * p;
  c.save();
  c.beginPath();
  for (let i = 0; i <= 60; i++) {
    const { x, y } = at(travel(i / 60));
    c.lineTo(x, y);
  }
  c.lineWidth = active ? 3.6 : 2.5;
  c.strokeStyle = active ? color : "#60577e";
  if (!active) c.setLineDash([6, 8]);
  c.stroke();
  c.setLineDash([]);
  if (active || scene.lanes) {
    const { x, y } = at(end),
      prev = at(end - 0.02);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(y - prev.y, x - prev.x));
    c.beginPath();
    c.moveTo(-14, -9);
    c.lineTo(0, 0);
    c.lineTo(-14, 9);
    c.stroke();
    c.restore();
  }
  if (active) {
    const u = interpolate(progress, [0.04, 0.84], [0, 1], {
      ...clamp,
      easing: Easing.bezier(0.34, 0.03, 0.56, 1),
    });
    for (let i = 1; i < 22; i++) {
      const f = u - i * 0.017;
      if (f < 0) break;
      const { x, y } = at(travel(f));
      c.globalAlpha = 1 - i / 22;
      c.fillStyle = color;
      c.beginPath();
      c.arc(
        x,
        y + Math.sin(i * 4 + t * 9) * i * 0.55,
        4 - i * 0.14,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.globalAlpha = 1;
    const { x, y } = at(travel(u));
    packet(c, x, y, t, color, 0.84 + 0.14 * Math.sin(u * Math.PI));
    if (u === 1) glow(c, x + dir * 20, y, 80, color, 0.38);
  }
  c.restore();
}

export function draw(
  c: Pen,
  scene: Scene,
  step: number,
  progress: number,
  t: number,
) {
  c.clearRect(0, 0, 1920, 1080);
  const cover = !scene.steps.length;
  field(c, t, cover);
  if (cover) {
    globe(c, t);
    return;
  }
  const [a, b] = scene.steps[step];
  const seen = new Set<string>();
  scene.steps.forEach(([from, to], i) => {
    const key = [from, to].sort().join("-");
    if (scene.lanes || !seen.has(key)) link(c, scene, i, null, t);
    seen.add(key);
  });
  scene.devices.forEach(([model, , , x, y], i) => {
    const power =
      a === i && b === i ? 1 : a === i ? 1 - progress : b === i ? progress : 0;
    const size =
      scene.branch && i > 1
        ? 0.6
        : scene.devices.length === 5 && !scene.branch
          ? 0.84
          : scene.lanes
            ? 1.14
            : 1;
    device(c, model, x, y, t, palette[i], size, power);
  });
  link(c, scene, step, progress, t);
}
