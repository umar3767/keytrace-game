import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { keys } from "./game";

// XY is the keyboard plane. Batch rigid pieces so the joints, screws and trim
// don't each cost a draw call on a phone.
class Parts {
  parts: T.BufferGeometry[] = [];
  add(
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    angle = 0,
  ) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute("uv");
    g.rotateZ(angle).translate(x, y, z);
    const rgb = new T.Color(color);
    const colors = new Float32Array(3 * g.attributes.position.count);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    this.parts.push(g);
  }
  box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.045,
    a = 0,
  ) {
    this.add(new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z, a);
  }
  disc(c: string, x: number, y: number, z: number, r: number, d: number) {
    this.add(
      new T.CylinderGeometry(r, r, d, 24).rotateX(Math.PI / 2),
      c,
      x,
      y,
      z,
    );
  }
  build() {
    return mergeGeometries(this.parts);
  }
}
const ink = "#101727",
  steel = "#4b607c",
  light = "#e1edff",
  lime = "#b6ff32";
export function chassis() {
  const p = new Parts();
  p.box("#131e35", 0, 0, -0.43, 15.96, 4.95, 0.65, 0.26);
  p.box("#607592", 0, 0, -0.23, 15.94, 4.94, 0.37, 0.17);
  p.box("#344763", 0, 0, -0.15, 15.88, 4.88, 0.39, 0.16);
  p.box("#070d19", 0, 0, 0.01, 15.21, 4.23, 0.16, 0.08);
  for (const x of [-7.72, 7.72])
    for (const y of [-2.2, 2.2]) {
      p.disc(ink, x, y, 0.05, 0.088, 0.03);
      p.disc(steel, x, y, 0.072, 0.052, 0.018);
      p.box(ink, x, y, 0.086, 0.077, 0.017, 0.01, 0.004, 0.7);
    }
  for (let i = 0; i < 3; i++)
    p.box(i ? "#8ba3c8" : lime, 6.14 + i * 0.4, 2.26, 0.056, 0.26, 0.07, 0.035);
  for (let i = 0; i < 9; i++)
    p.box(ink, -7 + i * 0.15, -2.26, 0.056, 0.075, 0.16, 0.035, 0.01, -0.38);
  p.box(lime, 0, -2.47, -0.28, 2.2, 0.02, 0.035);
  return p.build();
}
export function cap(width: number, letter: boolean, space: boolean) {
  const p = new Parts();
  p.box(
    space ? "#609221" : letter ? "#526889" : "#243049",
    0,
    0,
    0.22,
    width - 0.05,
    0.95,
    0.31,
    0.088,
  );
  p.box(
    space ? lime : letter ? "#edf3ff" : "#526584",
    0,
    0.015,
    0.39,
    width - 0.114,
    0.875,
    0.29,
    0.103,
  );
  if (space) p.box("#83b62c", 0, -0.21, 0.537, 1.14, 0.042, 0.015);
  return p.build();
}
export function buildCaps() {
  const shapes = new Map<string, T.BufferGeometry>();
  return keys.map((k) => {
    const id = k.width + "-" + !!k.letter;
    if (!shapes.has(id))
      shapes.set(id, cap(k.width, !!k.letter, k.letter === " "));
    return shapes.get(id)!;
  });
}
export function robot() {
  const p = new Parts();
  const black = "#101727",
    metal = "#637b96",
    white = "#e2ecfc",
    blue = "#394f70";
  // A curved thumb, three shorter flexed fingers and an extended index.
  function segment(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle = 0,
  ) {
    p.box(black, x, y, z, w * 0.86, h + 0.16, 0.31, 0.095, angle);
    p.box(white, x, y, z + 0.12, w, h, 0.32, 0.096, angle);
    p.box(
      metal,
      x + Math.sin(angle) * h * 0.26,
      y - Math.cos(angle) * h * 0.26,
      z + 0.282,
      w * 0.53,
      0.035,
      0.015,
      0.006,
      angle,
    );
  }
  function knuckle(x: number, y: number, z: number, r: number) {
    p.disc(black, x, y, z, r, 0.38);
    p.disc(metal, x, y, z + 0.2, r * 0.69, 0.038);
    p.disc(ink, x, y, z + 0.23, r * 0.36, 0.04);
  }
  // fingertip is at local origin
  p.box(black, 0, 0.12, 0.14, 0.32, 0.35, 0.28, 0.125);
  segment(0, 0.39, 0.21, 0.4, 0.5);
  p.box(lime, 0, 0.29, 0.5, 0.29, 0.06, 0.02);
  knuckle(0, 0.75, 0.35, 0.205);
  segment(0, 1.12, 0.46, 0.43, 0.57);
  knuckle(0, 1.51, 0.56, 0.23);
  segment(0, 1.94, 0.7, 0.49, 0.65);
  for (let i = 0; i < 3; i++) {
    const x = 0.59 + i * 0.54,
      y = 2.29 + i * 0.096,
      z = 0.8 - i * 0.04;
    const a = 0.07 + 0.1 * i;
    segment(x, y - 0.33, z, 0.49 - 0.03 * i, 0.63 - i * 0.05, a);
    knuckle(x + 0.04, y - 0.75, z - 0.08, 0.235 - i * 0.014);
    segment(x + 0.025, y - 1.04, z - 0.22, 0.43 - i * 0.026, 0.39, -0.23);
    p.box(black, x - 0.055, y - 1.24, z - 0.43, 0.32, 0.29, 0.34, 0.12);
  }
  segment(-0.48, 2.82, 0.65, 0.61, 0.91, -0.73);
  knuckle(-0.87, 2.42, 0.51, 0.272);
  segment(-1.04, 2.09, 0.44, 0.46, 0.55, -0.46);
  p.box(black, -1.19, 1.83, 0.34, 0.36, 0.35, 0.36, 0.14, -0.46);
  // wrist drive and layered ceramic armour
  p.box(black, 0.74, 4.17, 0.77, 1.38, 0.92, 0.86, 0.25);
  for (let j = 0; j < 4; j++)
    p.box(
      j === 2 ? lime : metal,
      0.74,
      4.13 + j * 0.137,
      0.81,
      1.46,
      0.075,
      0.79,
      0.035,
    );
  p.box(white, 0.74, 4.89, 0.79, 1.89, 0.64, 0.93, 0.18);
  p.box(black, 0.74, 5.2, 0.8, 1.52, 0.14, 0.7, 0.06);
  p.box(black, 0.8, 3.13, 0.78, 2.38, 1.72, 0.78, 0.27);
  p.box(metal, 0.8, 3.23, 0.97, 2.32, 1.69, 0.57, 0.24);
  p.box(white, 0.8, 3.31, 1.1, 2.23, 1.65, 0.54, 0.22);
  for (let i = 0; i < 4; i++) {
    const x = i * 0.551;
    p.box(blue, x, 2.49, 0.95, 0.47, 0.41, 0.41, 0.1);
    p.box(light, x, 2.54, 1.1, 0.44, 0.43, 0.28, 0.1);
  }
  for (let i = 0; i < 3; i++)
    p.box(blue, 1.55, 3.14 + i * 0.15, 1.377, 0.31, 0.063, 0.034, 0.012, 0.18);
  p.disc(steel, 0.61, 3.35, 1.37, 0.57, 0.09);
  p.disc(black, 0.61, 3.35, 1.43, 0.49, 0.08);
  p.disc(lime, 0.61, 3.35, 1.48, 0.385, 0.045);
  p.disc(ink, 0.61, 3.35, 1.51, 0.29, 0.04);
  for (let i = 0; i < 3; i++)
    p.box(lime, 0.49 + i * 0.119, 3.35, 1.539, 0.069, 0.23, 0.03, 0.01, -0.34);
  for (const x of [-0.07, 1.69]) p.disc(steel, x, 3.87, 1.37, 0.063, 0.035);
  return p.build();
}
