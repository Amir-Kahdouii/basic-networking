import { random } from "remotion";
import { land } from "./land";

export type Pen = CanvasRenderingContext2D;
export const purple = "#ad85ff",
  amber = "#ffbf59",
  mint = "#50f5cc",
  pink = "#ff92df";
const colors = [purple, amber, mint, pink, "#8261ff", "#d3bcff", "#fff1da"];
const { sin, cos, PI } = Math;
export const tau = 2 * PI;
const rad = PI / 180;

export function glow(
  c: Pen,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
) {
  const fill = c.createRadialGradient(x, y, 0, x, y, r);
  fill.addColorStop(0, color);
  fill.addColorStop(1, color + "00");
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = fill;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
function triangle(
  c: Pen,
  x: number,
  y: number,
  r: number,
  a: number,
  color: string,
  alpha: number,
) {
  const dx = cos(a) * r,
    dy = sin(a) * r;
  c.globalAlpha = alpha;
  c.strokeStyle = color;
  c.lineWidth = Math.max(1, r * 0.19);
  c.beginPath();
  c.moveTo(x + dx, y + dy);
  c.lineTo(x - 0.5 * dx - 0.866 * dy, y - 0.5 * dy + 0.866 * dx);
  c.lineTo(x - 0.5 * dx + 0.866 * dy, y - 0.5 * dy - 0.866 * dx);
  c.closePath();
  c.stroke();
}
const dust = Array.from({ length: 950 }, (_, i) => ({
  x: random(i + 50) * 1920,
  y: random(i + 88) * 1080,
  z: random(i + 211),
  color: colors[i % 7],
}));
export function field(c: Pen, t: number, cover: boolean) {
  c.save();
  const phase = (t * tau) / 36;
  for (const [i, p] of dust.entries()) {
    const a = p.x + phase,
      r = p.z ** 5;
    const x = p.x + cos(a) * (10 + 50 * r),
      y = p.y + sin(a) * (16 + 68 * r);
    const weight = cover
      ? Math.min(1, Math.max(0.03, (1080 - x) / 350))
      : Math.min(0.25, Math.max(0, (y - 260) / 420)) *
        Math.min(1, Math.max(0, (1500 - x) / 240));
    if (weight < 0.01 || y > 985 || (x < 245 && y < 122)) continue;
    if (i % 3 === 0)
      triangle(c, x, y, 2 + 11 * r, a, p.color, weight * (0.16 + r * 0.52));
    else {
      c.fillStyle = p.color;
      c.globalAlpha = weight * (0.28 + r * 0.44);
      c.fillRect(x, y, 1 + 2 * r, 1 + 2 * r);
    }
  }
  c.restore();
}

// Distribute samples uniformly on a sphere. Classify land once, before playback.
const earth = Array.from({ length: 16500 }, (_, i) => {
  const lon = random("lon" + i) * 360 - 180,
    lat = Math.asin(random("lat" + i) * 2 - 1);
  const onLand =
    land[Math.floor(lat / rad + 90)].filter((x) => x < lon).length % 2;
  const seed = random("size" + i);
  const tint =
    sin(lon * 0.04 + lat * 6) + 0.65 * sin(lat * 10 - lon * 0.02) + seed;
  const color =
    tint > 1.24 ? amber : tint > 0.3 ? purple : tint > -0.32 ? mint : pink;
  return {
    lon: lon * rad,
    y: -sin(lat),
    ring: cos(lat),
    seed,
    color: seed > 0.92 ? "#fff4ea" : color,
    onLand,
  };
});
// Longitudes and latitudes of illustrative network endpoints.
const sites = [
  [-0.1, 51],
  [51, 35],
  [104, 1],
  [-74, 40],
  [-46, -23],
  [139, 36],
  [18, -34],
  [77, 28],
  [151, -34],
  [-122, 37],
  [3, 6],
  [-99, 19],
];
const routes = [
  [0, 1],
  [1, 2],
  [0, 3],
  [0, 10],
  [3, 4],
  [1, 6],
  [2, 5],
  [7, 5],
  [2, 8],
  [3, 9],
  [9, 5],
  [4, 10],
  [9, 11],
  [11, 4],
  [6, 10],
  [0, 7],
  [5, 8],
];
export function globe(c: Pen, time: number) {
  c.save();
  c.translate(530, 532);
  c.rotate(-0.18);
  // At the loop boundary the rotating sphere breaks into a cloud and reassembles.
  const seam = Math.abs(time - 32);
  const scatter = seam >= 2.3 ? 0 : cos((seam * Math.PI) / 4.6) ** 2;
  const yaw = -(0.59 + (time * tau) / 36),
    radius = 370;
  glow(c, 0, 0, 545, "#6c42ff", 0.28);
  glow(c, -160, -180, 340, "#b06cff", 0.15);
  c.globalAlpha = 1 - scatter * 0.9;
  c.beginPath();
  c.arc(0, 0, radius, 0, tau);
  c.fillStyle = "#0b0a19";
  c.fill();
  const rim = c.createRadialGradient(0, 0, 120, 0, 0, radius);
  rim.addColorStop(0, "#101124");
  rim.addColorStop(0.8, "#291c54");
  rim.addColorStop(1, "#7052dd");
  c.globalAlpha = 0.62 * (1 - scatter);
  c.fillStyle = rim;
  c.fill();
  const project = (x: number, y: number, z: number, r = radius) => {
    const h = y * 0.96 + z * 0.28,
      d = z * 0.96 - y * 0.28;
    return [x * r, h * r, d];
  };
  const position = ([lon, lat]: number[]) =>
    project(
      sin(lon * rad + yaw) * cos(lat * rad),
      -sin(lat * rad),
      cos(lon * rad + yaw) * cos(lat * rad),
      1,
    );
  for (const p of earth) {
    const a = p.lon + yaw;
    const [px, py, z] = project(
      sin(a) * p.ring,
      p.y,
      cos(a) * p.ring,
      radius + (p.seed - 0.5) * 7,
    );
    if (z < 0) continue;
    const spread = scatter * (0.08 + p.seed ** 2);
    const turn = spread * (p.y + z);
    const dx = px * cos(turn) - py * sin(turn),
      dy = px * sin(turn) + py * cos(turn);
    const x = dx * (1 + spread * 1.5);
    const y = dy * (1 + spread * 1.5);
    if (x > 700 || x < -700 || y > 700 || y < -700) continue;
    if (p.onLand) {
      triangle(
        c,
        x,
        y,
        (2.1 + p.seed * 5.8 + spread * 10) * (0.6 + 0.4 * z),
        a * 9 + p.seed * 12,
        p.color,
        0.56 + 0.44 * p.seed,
      );
    } else {
      c.globalAlpha = 0.2 + p.seed * 0.36;
      c.fillStyle = "#ac9aea";
      c.fillRect(x, y, 1.8, 1.8);
    }
  }
  c.globalAlpha = 1 - scatter;
  routes.forEach(([a, b], i) => {
    const p = position(sites[a]),
      q = position(sites[b]);
    const curve = (u: number) => {
      const v = p.map((n, k) => n + (q[k] - n) * u);
      const scale = (1 + 0.28 * sin(PI * u)) / Math.hypot(...v);
      return v.map((n) => n * radius * scale);
    };
    const color = [mint, "#c4a1ff", amber, pink][i % 4];
    c.beginPath();
    let visible = false;
    for (let k = 0; k <= 72; k++) {
      const [x, y, z] = curve(k / 72);
      if (z < 0 && x * x + y * y < radius * radius) {
        visible = false;
        continue;
      }
      if (!visible) c.moveTo(x, y);
      else c.lineTo(x, y);
      visible = true;
    }
    c.lineWidth = 1.8;
    c.strokeStyle = color + "88";
    c.stroke();
    const [x, y, z] = curve((time / 4 + i * 0.371) % 1);
    if (z > 0 || x * x + y * y > radius * radius) {
      glow(c, x, y, 25, color, 0.9);
      c.beginPath();
      c.arc(x, y, 4, 0, tau);
      c.fillStyle = "#fff";
      c.fill();
    }
  });
  for (const site of sites) {
    const [px, py, z] = position(site);
    if (z < 0) continue;
    const x = px * radius,
      y = py * radius;
    glow(c, x, y, 38, "#fff2cb", 0.95);
    c.beginPath();
    c.arc(x, y, 10, 0, tau);
    c.strokeStyle = "#fff";
    c.lineWidth = 1.6;
    c.stroke();
    c.beginPath();
    c.arc(x, y, 4, 0, tau);
    c.fillStyle = "#fff";
    c.fill();
  }
  c.restore();
}
