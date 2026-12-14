/*
 * The jet in 3D, modeled in code: white fuselage, a taxiway blue stripe and fin, two engines,
 * gear down for landing. One scene, used once: the touchdown in chapter 9.
 *
 * Rules it keeps (from the plan): an environment for reflections (RoomEnvironment through
 * PMREM, generated in code, no download), one key light, a soft contact shadow, DPR capped
 * at 2, renders only on demand (progress or pointer changes) and only while on screen,
 * damped pointer tilt and no free spinning, and everything is disposed on the way out.
 *
 * Progress p runs 0 to 1 over the pinned scroll: approach and flare until TOUCHDOWN, then
 * the rollout. Units: the fuselage is 10 long; the runway is 34 wide.
 */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const TOUCHDOWN = 0.62;

const C = {
  white: 0xf4f7fb,
  cloud: 0xe2e8f0,
  taxi: 0x2f5bff,
  ink: 0x070a12,
  night: 0x05070d,
  midnight: 0x0b1a3a,
  gear: 0x3a4558,
  asphalt: 0x10141f,
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** White fuselage with the blue stripe, a window line and the cockpit, painted around a lathe. */
function fuselageTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#F4F7FB";
  g.fillRect(0, 0, c.width, c.height);
  // u runs around the body (0 = top, 0.25 = right side, 0.75 = left), v from tail (0) to nose (1)
  const band = (u0: number, u1: number, v0: number, v1: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(u0 * c.width, (1 - v1) * c.height, (u1 - u0) * c.width, (v1 - v0) * c.height);
  };
  // the stripe, both sides, under the windows
  band(0.272, 0.302, 0.06, 0.93, "#2F5BFF");
  band(0.698, 0.728, 0.06, 0.93, "#2F5BFF");
  // windows
  g.fillStyle = "#1A2233";
  for (let v = 0.24; v < 0.8; v += 0.018) {
    for (const u of [0.236, 0.764]) {
      g.beginPath();
      g.ellipse(u * c.width, (1 - v) * c.height, 3.2, 4.2, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  // cockpit
  g.fillStyle = "#0B0F19";
  for (const [u0, u1] of [
    [0.15, 0.215],
    [0.785, 0.85],
  ] as const)
    band(u0, u1, 0.905, 0.93, "#0B0F19");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A swept planform, extruded thin, lying flat: x along the span, z aft. */
function planform(points: [number, number][], thick: number) {
  const s = new THREE.Shape();
  points.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z)));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: thick * 0.45,
    bevelSize: thick * 0.45,
    bevelSegments: 2,
  });
  g.rotateX(Math.PI / 2); // shape y becomes z (aft), extrusion goes down
  g.translate(0, thick / 2, 0);
  g.computeVertexNormals();
  return g;
}

function buildJet(env: THREE.Texture) {
  const jet = new THREE.Group();
  const mat = (color: number, rough = 0.38, metal = 0.08) =>
    new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMap: env, envMapIntensity: 0.9 });

  // Fuselage: a lathe from tail (y -5) to nose (y +5), turned to point down -Z
  const profile = [
    [0.0, -5.0],
    [0.12, -4.85],
    [0.3, -4.45],
    [0.46, -3.6],
    [0.56, -2.5],
    [0.58, -1.0],
    [0.58, 2.6],
    [0.55, 3.35],
    [0.48, 3.95],
    [0.37, 4.4],
    [0.22, 4.75],
    [0.08, 4.95],
    [0.0, 5.0],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.LatheGeometry(profile, 56);
  body.rotateX(-Math.PI / 2);
  const bodyMat = mat(0xffffff, 0.32, 0.06);
  bodyMat.map = fuselageTexture();
  jet.add(new THREE.Mesh(body, bodyMat));

  // Wings, swept, with a little dihedral
  const wingG = planform(
    [
      [0.35, -1.25],
      [5.1, 1.35],
      [5.35, 1.85],
      [4.9, 1.95],
      [0.35, 0.95],
    ],
    0.09,
  );
  const wingMat = mat(C.cloud, 0.42, 0.1);
  wingMat.side = THREE.DoubleSide;
  for (const side of [1, -1]) {
    const w = new THREE.Mesh(wingG, wingMat);
    w.scale.x = side;
    w.position.set(0, -0.28, 0.35);
    w.rotation.z = side * THREE.MathUtils.degToRad(5);
    jet.add(w);
  }

  // Tailplane
  const tailG = planform(
    [
      [0.2, -0.45],
      [2.0, 0.45],
      [2.1, 0.8],
      [1.9, 0.85],
      [0.2, 0.55],
    ],
    0.06,
  );
  for (const side of [1, -1]) {
    const t = new THREE.Mesh(tailG, wingMat);
    t.scale.x = side;
    t.position.set(0, 0.05, 3.95);
    t.rotation.z = side * THREE.MathUtils.degToRad(7);
    jet.add(t);
  }

  // Fin, in taxiway blue
  const fin = new THREE.Shape();
  [
    [2.85, 0.35],
    [4.35, 2.45],
    [4.85, 2.45],
    [4.95, 0.35],
  ].forEach(([z, y], i) => (i ? fin.lineTo(z!, y!) : fin.moveTo(z!, y!)));
  fin.closePath();
  const finG = new THREE.ExtrudeGeometry(fin, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  finG.rotateY(-Math.PI / 2);
  finG.translate(0.04, 0, 0);
  jet.add(new THREE.Mesh(finG, mat(C.taxi, 0.36, 0.1)));

  // Engines under the wings
  const nacelleProfile = [
    [0.27, -0.75],
    [0.33, -0.55],
    [0.34, 0.2],
    [0.3, 0.6],
    [0.2, 0.78],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const nacelleG = new THREE.LatheGeometry(nacelleProfile, 32);
  nacelleG.rotateX(-Math.PI / 2);
  const intakeG = new THREE.CircleGeometry(0.27, 32);
  const nacMat = mat(C.white, 0.3, 0.12);
  nacMat.side = THREE.DoubleSide;
  const intakeMat = mat(C.ink, 0.6, 0.2);
  for (const side of [1, -1]) {
    const n = new THREE.Mesh(nacelleG, nacMat);
    n.position.set(side * 1.85, -0.62, -0.25);
    jet.add(n);
    const intake = new THREE.Mesh(intakeG, intakeMat);
    intake.position.set(side * 1.85, -0.62, -0.99);
    intake.rotation.y = Math.PI;
    jet.add(intake);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.7), nacMat);
    pylon.position.set(side * 1.85, -0.42, -0.05);
    jet.add(pylon);
  }

  // Gear, down
  const gear = new THREE.Group();
  const strutMat = mat(C.gear, 0.5, 0.4);
  const tyreMat = mat(C.ink, 0.85, 0);
  const strutG = new THREE.CylinderGeometry(0.045, 0.045, 0.62, 10);
  const tyreG = new THREE.CylinderGeometry(0.2, 0.2, 0.16, 20);
  tyreG.rotateZ(Math.PI / 2);
  const leg = (x: number, z: number) => {
    const s = new THREE.Mesh(strutG, strutMat);
    s.position.set(x, -0.75, z);
    gear.add(s);
    for (const dx of [-0.11, 0.11]) {
      const t = new THREE.Mesh(tyreG, tyreMat);
      t.position.set(x + dx, -1.08, z);
      gear.add(t);
    }
  };
  leg(0.95, 0.75);
  leg(-0.95, 0.75);
  leg(0, -3.45);
  jet.add(gear);

  return jet;
}

/** The runway: asphalt with centerline, threshold keys and edge lines, plus edge and approach lights. */
function runwayTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#10141F";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "rgba(244,247,251,0.75)";
  g.fillRect(14, 0, 5, c.height);
  g.fillRect(c.width - 19, 0, 5, c.height);
  for (let y = 0; y < c.height; y += 128) g.fillRect(c.width / 2 - 3, y + 20, 6, 70);
  const t = new THREE.CanvasTexture(c);
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A soft round shadow, drawn once, laid under the jet. */
function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, "rgba(0,0,0,0.55)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export type LandingScene = {
  setProgress: (p: number) => void;
  setPointer: (x: number, y: number) => void;
  setVisible: (v: boolean) => void;
  resize: () => void;
  dispose: () => void;
};

export function createLandingScene(canvas: HTMLCanvasElement): LandingScene {
  // high-density screens skip MSAA: it costs the most there and shows the least
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: window.devicePixelRatio < 1.5, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // capped at 2, adapts down below
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a1530, 40, 210); // fades the ground into the sky at the horizon

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  room.dispose?.();
  scene.environment = env;

  // One key light (a low moon from the left) and a faint sky fill
  const key = new THREE.DirectionalLight(0xdfe8ff, 1.5);
  key.position.set(-30, 40, 20);
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0x5aa9ff, C.night, 0.18));

  // Ground and runway
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ color: 0x03050a, roughness: 1, envMapIntensity: 0 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  scene.add(ground);

  const rwTex = runwayTexture();
  const RW_W = 34;
  const RW_L = 700;
  rwTex.repeat.set(1, RW_L / 60);
  const runway = new THREE.Mesh(new THREE.PlaneGeometry(RW_W, RW_L), new THREE.MeshStandardMaterial({ map: rwTex, color: 0x2a303c, roughness: 0.95, envMapIntensity: 0.08 }));
  runway.rotation.x = -Math.PI / 2;
  runway.position.z = -RW_L / 2 + 120;
  scene.add(runway);

  // Threshold keys at z = -40
  const keys = new THREE.Group();
  const keyMat = new THREE.MeshBasicMaterial({ color: 0x8994a6 });
  for (let i = -6; i <= 6; i++) {
    if (Math.abs(i) < 1) continue;
    const k = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 9), keyMat);
    k.rotation.x = -Math.PI / 2;
    k.position.set(i * 2.3, 0.01, -46);
    keys.add(k);
  }
  scene.add(keys);

  // Edge lights and approach lights, one instanced mesh
  const lightPos: THREE.Vector3[] = [];
  for (let z = -200; z <= 0; z += 9) for (const x of [-RW_W / 2 - 0.6, RW_W / 2 + 0.6]) lightPos.push(new THREE.Vector3(x, 0.18, z));
  for (let z = -60; z >= -190; z -= 9) for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) lightPos.push(new THREE.Vector3(x, 0.25, z));
  const lights = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.22, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xf4f7fb }),
    lightPos.length,
  );
  const m = new THREE.Matrix4();
  lightPos.forEach((p, i) => lights.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
  scene.add(lights);

  // The jet faces +Z (toward the camera side of the runway) and lands along it
  const jet = buildJet(env);
  const holder = new THREE.Group();
  holder.add(jet);
  jet.rotation.y = Math.PI;
  scene.add(holder);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 11),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  scene.add(shadow);

  // Touchdown puffs at the main wheels
  const puffTex = shadowTexture();
  const puffs = [-0.95, 0.95].map((x) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xc9d3e2, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData.x = x;
    scene.add(s);
    return s;
  });

  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 600);
  const look = new THREE.Vector3();

  let progress = 0;
  let visible = true;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  let raf = 0;
  let dead = false;

  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // a phone sees the scene from further back so the jet and runway both fit
    const tall = camera.aspect < 1;
    camera.fov = tall ? 50 : 32;
    camera.position.set(tall ? 20 : 18, tall ? 6.5 : 4.2, tall ? 22 : 16);
    camera.updateProjectionMatrix();
    request();
  };

  const place = () => {
    const p = progress;
    let z: number, y: number, pitch: number, roll: number;
    if (p < TOUCHDOWN) {
      const a = p / TOUCHDOWN;
      const e = easeInOut(a);
      z = lerp(-130, -12, a);
      y = lerp(20, 1.28, Math.pow(e, 0.85)); // a steady glide, flattening into the flare
      const flare = clamp((a - 0.72) / 0.28);
      pitch = lerp(1.5, 5.5, flare);
      roll = Math.sin(a * Math.PI) * -3 * (1 - flare);
    } else {
      const a = (p - TOUCHDOWN) / (1 - TOUCHDOWN);
      z = lerp(-12, 3, easeOut(a));
      y = 1.28;
      pitch = lerp(5.5, 0, clamp(a / 0.35)); // nose wheel comes down
      roll = 0;
    }
    holder.position.set(-2, y, z);
    jet.rotation.x = -THREE.MathUtils.degToRad(pitch) + tilt.y * 0.05;
    jet.rotation.z = THREE.MathUtils.degToRad(roll) + tilt.x * 0.05;
    jet.rotation.y = Math.PI + tilt.x * 0.08;

    shadow.position.set(-2, 0.02, z + 0.3);
    const lift = clamp((y - 1.28) / 18);
    (shadow.material as THREE.MeshBasicMaterial).opacity = lerp(0.9, 0.12, lift);
    shadow.scale.setScalar(lerp(1, 1.8, lift));

    const pa = clamp((p - TOUCHDOWN) / 0.14);
    puffs.forEach((s) => {
      s.position.set(-2 + s.userData.x, 0.6 + pa * 0.8, z + 0.6 - pa * 3);
      s.scale.setScalar(lerp(0.6, 4.2, pa));
      s.material.opacity = p < TOUCHDOWN ? 0 : 0.75 * (1 - pa);
    });

    look.set(-2.5, lerp(1.6, y, 0.4), lerp(-14, z, 0.7));
    camera.lookAt(look);
  };

  // Adaptive sharpness: if frames run slow, step the pixel ratio down (never below 1)
  const maxDpr = Math.min(window.devicePixelRatio, 2);
  let dpr = maxDpr;
  let slow = 0;
  const frame = () => {
    raf = 0;
    if (dead || !visible) return;
    tilt.x += (tilt.tx - tilt.x) * 0.08;
    tilt.y += (tilt.ty - tilt.y) * 0.08;
    place();
    const t0 = performance.now();
    renderer.render(scene, camera);
    const took = performance.now() - t0;
    slow = took > 10 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 6 && dpr > 1) {
      dpr = Math.max(1, dpr - 0.25);
      renderer.setPixelRatio(dpr);
      slow = 0;
    }
    if (Math.abs(tilt.tx - tilt.x) > 0.001 || Math.abs(tilt.ty - tilt.y) > 0.001) request();
  };
  function request() {
    if (!raf && !dead) raf = requestAnimationFrame(frame);
  }

  resize();
  // Compile the shaders ahead of the first frame, off the main path where the browser allows,
  // so the scene does not hitch the first time it comes into view.
  place();
  void renderer
    .compileAsync(scene, camera)
    .catch(() => undefined)
    .then(() => request());

  return {
    setProgress(p) {
      progress = clamp(p);
      request();
    },
    setPointer(x, y) {
      tilt.tx = clamp(x, -1, 1);
      tilt.ty = clamp(y, -1, 1);
      request();
    },
    setVisible(v) {
      visible = v;
      if (v) request();
    },
    resize,
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        mats.forEach((mm) => {
          const sm = mm as THREE.MeshStandardMaterial;
          sm.map?.dispose();
          sm.dispose();
        });
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
