import {
  CatmullRomCurve3,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Mood } from "./byte";

// Use the same 320 × 296 frame as the illustrated fallback.
export function mountByte(host: HTMLElement, mood: Mood) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene(),
    camera = new OrthographicCamera(-160, 160, 148, -148, 1, 900);
  camera.position.z = 480;
  const materials = new Set<Material>(),
    geometries = new Set<BufferGeometry>();
  function material(color: number, metalness = 0, roughness = 0.38) {
    return new MeshStandardMaterial({ color, metalness, roughness });
  }
  const ice = material(0xf6f5ff),
    violet = material(0x6441ec, 0.24),
    rim = material(0xb2a0ff, 0.3),
    gold = material(0xffaf2d, 0.44, 0.29),
    screen = material(0x171338, 0.14, 0.28),
    cyan = new MeshBasicMaterial({ color: 0x64eaff }),
    glint = new MeshBasicMaterial({ color: 0xffffff }),
    rose = new MeshBasicMaterial({ color: 0xff82ae });
  const body = new Group(),
    eyes = new Group();
  scene.add(body);
  body.add(eyes);
  function part(
    parent: Group,
    geometry: BufferGeometry,
    paint: Material,
    x: number,
    y: number,
    z: number,
  ) {
    materials.add(paint);
    geometries.add(geometry);
    const mesh = new Mesh(geometry, paint);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const sphere = new SphereGeometry(1, 24, 16);
  function bean(
    parent: Group,
    paint: Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = part(parent, sphere, paint, x, y, z);
    mesh.scale.set(w, h, d);
    return mesh;
  }
  function plate(
    w: number,
    h: number,
    r: number,
    z: number,
    depth: number,
    paint: Material,
    bevel: number,
  ) {
    const x = w / 2,
      y = h / 2,
      shape = new Shape();
    shape.moveTo(-x + r, -y);
    shape.lineTo(x - r, -y);
    shape.quadraticCurveTo(x, -y, x, -y + r);
    shape.lineTo(x, y - r);
    shape.quadraticCurveTo(x, y, x - r, y);
    shape.lineTo(-x + r, y);
    shape.quadraticCurveTo(-x, y, -x, y - r);
    shape.lineTo(-x, -y + r);
    shape.quadraticCurveTo(-x, -y, -x + r, -y);
    part(
      body,
      new ExtrudeGeometry(shape, {
        depth,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 5,
      }),
      paint,
      0,
      0,
      z,
    );
  }
  function tube(parent: Group, paint: Material, r: number, points: number[][]) {
    const line = new CatmullRomCurve3(
      points.map(([x, y, z]) => new Vector3(x, y, z)),
    );
    part(parent, new TubeGeometry(line, 20, r, 10, false), paint, 0, 0, 0);
    for (const p of [points[0], points.at(-1)!])
      bean(parent, paint, p[0], p[1], p[2], r, r, r);
  }
  plate(175, 151, 37, -31, 35, violet, 8);
  plate(174, 150, 38, 1, 19, ice, 8);
  plate(150, 116, 32, 25, 3, rim, 5);
  plate(146, 112, 30, 30, 3, screen, 4);
  bean(body, violet, 0, 69, 28, 4, 4, 3);
  const pin = new RoundedBoxGeometry(17, 32, 22, 3, 5);
  for (const sign of [-1, 1]) {
    for (const pos of [-48, -16, 16, 48]) {
      part(body, pin, gold, pos, sign * 82, -8);
      part(body, pin, gold, sign * 94, pos * 0.86, -8).rotation.z = Math.PI / 2;
    }
    const x = sign * 32;
    if (mood === "joy")
      tube(eyes, cyan, 3.8, [
        [x - 10, 5, 40],
        [x, 15, 40],
        [x + 10, 5, 40],
      ]);
    else {
      bean(eyes, cyan, x, 9, 39, 11, 18, 4);
      bean(eyes, glint, x - 3, 17, 43, 4, 5, 2);
      bean(eyes, glint, x + 4, 4, 43, 1.7, 2, 1);
    }
    bean(body, rose, sign * 46, -16, 38, 10, 4.2, 2);
    tube(body, violet, 7, [
      [sign * 38, -71, 0],
      [sign * 41, -93, 6],
      [sign * 53, -105, 16],
    ]);
    bean(body, violet, sign * 54, -108, 18, 23, 14, 22).rotation.z =
      -sign * 0.32;
    bean(body, ice, sign * 55, -114, 19, 23, 9, 23).rotation.z = -sign * 0.32;
  }
  tube(body, cyan, 2.75, [
    [-10, -13, 39],
    [0, mood === "kind" ? -18 : -21, 39],
    [10, -13, 39],
  ]);
  tube(body, rim, 1.5, [
    [-66, 23, 37],
    [-62, 36, 37],
    [-51, 46, 37],
    [-40, 48, 37],
  ]);
  tube(body, violet, 8, [
    [-86, -7, 2],
    [-115, -32, 15],
    [-117, -57, 30],
  ]);
  bean(body, ice, -117, -62, 33, 16, 18, 14);
  bean(body, ice, -106, -57, 42, 8, 10, 7);
  tube(body, violet, 8, [
    [85, -15, 1],
    [117, -9, 5],
    [125, 19, 17],
  ]);
  const hand = new Group();
  body.add(hand);
  hand.position.set(125, 17, 18);
  bean(hand, ice, 0, 15, 0, 17, 19, 12);
  for (let i = -1; i < 3; i++) {
    const x = (i - 0.5) * 8;
    bean(hand, ice, x, 33 - Math.abs(x) * 0.4, 0, 5, 16, 5).rotation.z =
      -x * 0.029;
  }
  bean(hand, ice, -16, 14, 7, 7, 13, 6).rotation.z = 0.78;
  scene.add(new HemisphereLight(0xf6f6ff, 0xb4a5ff, 1.68));
  const key = new DirectionalLight(0xfff4ea, 2.25),
    fill = new DirectionalLight(0x94adff, 2.15);
  key.position.set(-4, 6, 5);
  fill.position.set(3, 2, -4);
  scene.add(key, fill);
  let x = 0,
    y = 0,
    aimX = 0,
    aimY = 0,
    frame = 0,
    last = 0;
  function follow(event: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    aimX = Math.tanh(
      (event.clientX - r.left - r.width / 2) / Math.max(r.width, 150),
    );
    aimY = Math.tanh(
      (event.clientY - r.top - r.height / 2) / Math.max(r.height, 150),
    );
  }
  function idle() {
    aimX = aimY = 0;
  }
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 40) return;
    const ease = 1 - Math.exp(-Math.min(now - last, 60) / 120);
    last = now;
    x += (aimX - x) * ease;
    y += (aimY - y) * ease;
    const t = now / 1000;
    body.position.y = 9 + Math.sin(t * 1.9) * 6;
    body.rotation.set(
      0.09 + y * 0.26 + 0.035 * Math.cos(t * 1.5),
      -0.11 + x * 0.32 + 0.06 * Math.sin(t * 1.4),
      0.115 + 0.04 * Math.sin(t * 1.7) - x * 0.055,
    );
    eyes.position.set(x * 8, -y * 7, 0);
    eyes.scale.y = 1 - 0.94 * Math.pow(Math.max(0, Math.cos(t * 1.5)), 140);
    hand.rotation.z = -0.15 + 0.3 * Math.sin(t * 4.6);
    renderer.render(scene, camera);
  }
  const visible = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  });
  const resize = new ResizeObserver(() => {
    const scale = Math.min(2, devicePixelRatio);
    const w = Math.max(
      1,
      Math.min(canvas.clientWidth, (canvas.clientHeight * 320) / 296) * scale,
    );
    renderer.setSize(w, (w * 296) / 320, false);
  });
  host.append(canvas);
  resize.observe(canvas);
  visible.observe(canvas);
  window.addEventListener("pointermove", follow, { passive: true });
  document.addEventListener("pointerleave", idle);
  return () => {
    cancelAnimationFrame(frame);
    visible.disconnect();
    resize.disconnect();
    window.removeEventListener("pointermove", follow);
    document.removeEventListener("pointerleave", idle);
    canvas.remove();
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    renderer.dispose();
  };
}
