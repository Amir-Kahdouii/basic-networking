import { glow, Pen, tau } from "./particles";
import type { Model } from "./scenes";
type Point = [number, number];
const { sin, cos } = Math;

export function polygon(
  c: Pen,
  pts: Point[],
  fill: string | CanvasGradient,
  edge: string,
  width = 1.4,
) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = edge;
  c.lineWidth = width;
  c.stroke();
}

export function device(
  c: Pen,
  model: Model,
  x: number,
  y: number,
  t: number,
  color: string,
  size: number,
  power: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.lineJoin = "round";
  c.lineCap = "round";
  const angle = 0.47 + 0.14 * sin(t * 1.1 + x);
  const point = (a: number, b: number, d: number): Point => [
    a * cos(angle) - d * sin(angle),
    b * 0.94 + 0.34 * (a * sin(angle) + d * cos(angle)),
  ];
  function box(
    w: number,
    h: number,
    d: number,
    b: number,
    dx = 0,
    dz = 0,
    lit = false,
  ) {
    const p = (u: number, v: number, k: number) =>
      point(dx + (u * w) / 2, b + (v * h) / 2, dz + (k * d) / 2);
    const top = c.createLinearGradient(-80, -90, 75, 20);
    top.addColorStop(0, lit ? "#ffffff" : color);
    top.addColorStop(0.55, lit ? color : "#524479");
    top.addColorStop(1, "#251e42");
    const edge = color + "b0";
    polygon(
      c,
      [p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)],
      lit ? color : "#2d2544",
      edge,
    );
    polygon(
      c,
      [p(-1, 1, 1), p(1, 1, 1), p(1, -1, 1), p(-1, -1, 1)],
      lit ? color : "#151427",
      edge,
    );
    polygon(
      c,
      [p(-1, -1, 1), p(1, -1, 1), p(1, -1, -1), p(-1, -1, -1)],
      top,
      "#e8e1ffcf",
    );
  }
  function light(a: number, b: number, d: number, r: number, col = color) {
    const [u, v] = point(a, b, d);
    glow(c, u, v, r * 4, col, 0.6);
    c.fillStyle = col;
    c.beginPath();
    c.arc(u, v, r, 0, tau);
    c.fill();
  }
  function loop(
    rx: number,
    ry: number,
    b: number,
    col: string,
    width: number,
    fill?: string | CanvasGradient,
  ) {
    c.beginPath();
    c.ellipse(0, b, rx, ry, 0, 0, tau);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke();
  }
  glow(c, 0, 0, 167, color, 0.11 + 0.19 * power);
  loop(119, 42, 85, color + "46", 1.7, color + "0b");
  loop(104, 36, 85, color + "99", 1.7);
  c.setLineDash([2, 10]);
  c.lineDashOffset = -t * 15;
  loop(129, 47, 85, color + "90", 2);
  c.setLineDash([]);
  c.translate(0, 5 * sin(t * 2 + x) - power * 6);
  if (model === "rack" || model === "router") {
    const router = model === "router";
    if (router) {
      for (const dx of [-65, 65]) {
        box(7, 66, 7, -26, dx, -32);
        light(dx, -60, -32, 3);
      }
      for (let i = 1; i <= 3; i++) {
        c.beginPath();
        c.arc(12, -22, i * 21, -2.31, -0.83);
        c.lineWidth = 6;
        c.strokeStyle = color;
        c.stroke();
      }
      light(0, -24, -28, 5);
    }
    for (let i = 0; i < (router ? 1 : 3); i++) {
      const b = 38 - 42 * i;
      box(144, 34, 85, b);
      for (let j = 0; j < 3; j++)
        light(-52 + j * 14, b, 44, 3.6, j === 2 ? "#f8ecff" : color);
      for (let k = 0; k < 6; k++) box(3, 10, 1, b, 14 + k * 8, 43, true);
    }
  } else if (model === "database") {
    const fill = c.createLinearGradient(-74, 0, 74, 0);
    fill.addColorStop(0, color);
    fill.addColorStop(0.15, "#443967");
    fill.addColorStop(0.6, "#16142d");
    fill.addColorStop(1, "#443769");
    for (let n = 0; n < 3; n++) {
      const b = 26 - n * 46;
      c.beginPath();
      c.ellipse(0, b + 37, 74, 24, 0, 0, Math.PI);
      c.lineTo(-74, b);
      c.lineTo(74, b);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
      c.strokeStyle = color;
      c.lineWidth = 1.6;
      c.stroke();
      loop(74, 24, b, "#d9c7ff", 2, "#4e4178");
      loop(62, 18, b, color, 1.6, "#241e40");
      for (let j = 0; j < 3; j++) light(-4 + j * 13, b + 15, 68, 3.2);
    }
    glow(c, 0, -67, 55, color, 0.55);
  } else if (model === "window" || model === "laptop") {
    const laptop = model === "laptop";
    if (laptop) box(180, 9, 110, 53, 0, 11);
    const d = laptop ? -34 : 0;
    box(174, 118, 10, -8, 0, d);
    c.save();
    c.transform(
      cos(angle),
      0.34 * sin(angle),
      0,
      0.94,
      -(d + 6) * sin(angle),
      0.34 * (d + 6) * cos(angle),
    );
    const panel = c.createLinearGradient(-80, -75, 66, 44);
    panel.addColorStop(0, color + "88");
    panel.addColorStop(1, "#151627");
    c.fillStyle = panel;
    c.fillRect(-78, -57, 156, 99);
    c.fillStyle = color;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(-67 + i * 10, -48, 2.6, 0, tau);
      c.fill();
    }
    c.strokeStyle = "#ede8ff";
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-57, -8, 114, 21, 11);
    c.stroke();
    c.beginPath();
    c.arc(-44, 1, 4, 0, tau);
    c.moveTo(-41, 4);
    c.lineTo(-38, 7);
    c.stroke();
    c.fillStyle = color;
    c.fillRect(-30, 0, 48 + power * 20, 3);
    c.restore();
    if (laptop)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 11; j++)
          polygon(
            c,
            [
              [0, 0],
              [9, 0],
              [9, 7],
              [0, 7],
            ].map(([u, v]) => point(-69 + 13 * j + u, 47, i * 11 - 18 + v)),
            "#171429",
            "#bcb3f15a",
            0.6,
          );
  } else if (model === "lock") {
    c.beginPath();
    c.arc(0, -34, 39, Math.PI, 0);
    c.lineTo(39, 4);
    c.moveTo(-39, -34);
    c.lineTo(-39, 4);
    c.strokeStyle = color;
    c.lineWidth = 16;
    c.stroke();
    c.strokeStyle = "#f7faff";
    c.lineWidth = 6;
    c.stroke();
    box(121, 86, 42, 21);
    light(0, 8, 22, 11);
    box(8, 20, 3, 24, 0, 22, true);
  } else if (model === "globe") {
    for (let n = 0; n < 9; n++) {
      const a = angle + t * 0.45 + (n * Math.PI) / 9;
      loop(Math.abs(cos(a) * 79), 79, -7, color + "a8", 1.7);
      for (let j = 0; j < 5; j++) {
        const b = (j - 2) * 0.48;
        if (sin(a) > 0) {
          c.fillStyle = "#fff";
          c.beginPath();
          c.arc(79 * cos(a) * cos(b), -7 + 79 * sin(b), 2.6, 0, tau);
          c.fill();
        }
      }
    }
    for (let i = -2; i <= 2; i++)
      loop(
        79 * cos(i * 0.48),
        8 * cos(i * 0.48),
        -7 + 79 * sin(i * 0.48),
        color,
        1.6,
      );
    loop(79, 79, -7, color, 2);
  } else if (model === "tree") {
    for (const dx of [-56, 56]) {
      c.beginPath();
      c.moveTo(0, -56);
      c.lineTo(dx, 0);
      for (const j of [-1, 1]) {
        c.moveTo(dx, 0);
        c.lineTo(dx + j * 25, 58);
      }
      c.strokeStyle = color;
      c.lineWidth = 3;
      c.stroke();
      for (const j of [-1, 1]) box(22, 22, 22, 58, dx + j * 25);
      box(31, 31, 31, 0, dx, 0, true);
    }
    box(43, 43, 43, -60, 0, 0, true);
  } else {
    for (let j = 0; j < 3; j++)
      box(152, 10, 112, 47 - j * (44 + power * 7), 0, 0, j === 2);
  }
  c.restore();
}

// Project the eight faces of a spinning octahedron. Paint back to front.
export function packet(
  c: Pen,
  x: number,
  y: number,
  t: number,
  color: string,
  scale = 1,
) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  glow(c, 0, 0, 72, color, 0.88);
  const ring = Array.from({ length: 4 }, (_, i) => t * 3 + (i * tau) / 4);
  const point = (a: number): Point => [25 * cos(a), 10 * sin(a)];
  ring.sort((a, b) => sin(a + 0.785) - sin(b + 0.785));
  for (const a of ring) {
    const p = point(a),
      q = point(a + tau / 4);
    polygon(
      c,
      [p, q, [0, -28]],
      cos(a + 0.785) > 0 ? "#fff9e7" : color,
      "#ffffff",
      1.6,
    );
    polygon(
      c,
      [p, q, [0, 28]],
      cos(a + 0.785) > 0 ? color : "#6d507e",
      "#fff1ee",
      1.4,
    );
  }
  c.restore();
}
