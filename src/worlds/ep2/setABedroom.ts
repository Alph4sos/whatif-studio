import * as THREE from "three";
import { porcelainMat } from "../../engine/heroMaterials";
import { clayMat, createStylizedMesh } from "../../engine/materials";
import {
  createHardwoodTexture,
  createSignTexture,
  createTvStaticTexture,
  createWallCalendarTexture,
} from "./ep2Textures";

export type SetAMood = "dark_coldopen" | "morning_day" | "warm_night_twist";

export interface SetABedroomRig {
  root: THREE.Group;
  routerLedLight: THREE.PointLight;
  routerLedMat: THREE.MeshStandardMaterial;
  lampLight: THREE.PointLight;
  lampShadeMat: THREE.MeshStandardMaterial;
  tvMat: THREE.MeshStandardMaterial;
  billboardMats: THREE.MeshStandardMaterial[];
  sinkDroplet: THREE.Mesh;
  setMood: (mood: SetAMood) => void;
  update: (t: number) => void;
}

/**
 * SET A: HERO'S COZY APARTMENT (Bedroom + Tech Desk + City Window + Kitchenette/Calendar Nook)
 *
 * Used in:
 * - Cold Open (0:00-0:20): Pitch-black room, cyan phone glow, blinking red router, TV static, dying billboards
 * - Act 1A (0:20-0:50): Restarting router, waving phone in air
 * - Act 2A (1:55-3:10): Morning window weather check, shampoo bottle, leaking sink, red-circled wall calendar
 * - Act 4 (7:15-8:00): Warm bedside lamp reading paperback book -> dusty phone DING! 50,000 notifications!
 */
export function buildSetABedroom(): SetABedroomRig {
  const root = new THREE.Group();

  // Floor & Cozy Two-Tone Walls (reference6 lavender/warm-cream Pixar palette!)
  const floorTex = createHardwoodTexture("#b9845a", "#9c6b43", "#734a2b");
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 0.16, 7.6),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 })
  );
  floor.position.set(0, -0.08, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const wallUpperMat = clayMat("#dfd6ea", { roughness: 0.88 });
  const wallLowerMat = clayMat("#9c8ab8", { roughness: 0.86 });
  const trimMat = clayMat("#f5f2f8", { roughness: 0.65 });
  const woodMat = clayMat("#c48b5c", { roughness: 0.68 });
  const darkWoodMat = clayMat("#6b4a36", { roughness: 0.70 });

  // Back wall (-Z = -3.6) with large recessed city window cutout
  const backLower = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.15, 0.22), wallLowerMat);
  backLower.position.set(0, 0.575, -3.65);
  backLower.receiveShadow = true;
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 0.22), wallUpperMat);
  backLeft.position.set(-2.9, 2.65, -3.65);
  backLeft.receiveShadow = true;
  const backRight = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 0.22), wallUpperMat);
  backRight.position.set(2.9, 2.65, -3.65);
  backRight.receiveShadow = true;
  const backTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 0.22), wallUpperMat);
  backTop.position.set(0, 3.78, -3.65);
  root.add(backLower, backLeft, backRight, backTop);

  // Left wall (-X = -4.2) — Bed & Bedside Lamp wall
  const leftLower = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, 7.6), wallLowerMat);
  leftLower.position.set(-4.2, 0.575, 0);
  leftLower.receiveShadow = true;
  const leftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, 7.6), wallUpperMat);
  leftUpper.position.set(-4.2, 2.65, 0);
  leftUpper.receiveShadow = true;
  root.add(leftLower, leftUpper);

  // Right wall (+X = +4.2) — Wall Calendar + Kitchenette Sink Nook
  const rightLower = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, 7.6), wallLowerMat);
  rightLower.position.set(4.2, 0.575, 0);
  rightLower.receiveShadow = true;
  const rightUpper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, 7.6), wallUpperMat);
  rightUpper.position.set(4.2, 2.65, 0);
  rightUpper.receiveShadow = true;
  root.add(rightLower, rightUpper);

  // Crisp White Chair-Rail Trim & Baseboards
  const trimBack = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.08, 0.06), trimMat);
  trimBack.position.set(0, 1.16, -3.52);
  const trimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 7.4), trimMat);
  trimLeft.position.set(-4.07, 1.16, 0);
  const trimRight = trimLeft.clone();
  trimRight.position.x = 4.07;
  root.add(trimBack, trimLeft, trimRight);

  // Soft Woven Bedroom Rug in center
  const rug = createStylizedMesh(
    new THREE.BoxGeometry(3.2, 0.03, 2.4),
    clayMat("#4b5a8c", { roughness: 0.94 }),
    { outline: 0.004 }
  );
  rug.position.set(-0.2, 0.015, 0.25);
  root.add(rug);

  // =========================================================================
  // 1. LARGE CITY WINDOW + OUTSIDE 3D DISTANT SKYLINE & BILLBOARDS!
  // =========================================================================
  const winFrame = new THREE.Group();
  winFrame.position.set(0, 2.28, -3.58);
  const sill = createStylizedMesh(new THREE.BoxGeometry(3.24, 0.10, 0.34), trimMat, { outline: 0.005 });
  sill.position.y = -1.12;
  const topBar = createStylizedMesh(new THREE.BoxGeometry(3.24, 0.10, 0.28), trimMat, { outline: 0.005 });
  topBar.position.y = 1.12;
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 0.08), trimMat);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.06, 0.08), trimMat);
  mullionH.position.y = 0.15;
  winFrame.add(sill, topBar, mullionV, mullionH);

  // Soft Draped Curtains on left & right of window
  const curtainMat = clayMat("#5c6ea8", { roughness: 0.88 });
  for (const s of [-1, 1]) {
    const curt = createStylizedMesh(
      new THREE.CylinderGeometry(0.22, 0.28, 2.45, 14),
      curtainMat,
      { outline: 0.005 }
    );
    curt.position.set(s * 1.62, -0.02, 0.12);
    curt.scale.set(0.85, 1, 0.52);
    winFrame.add(curt);
  }
  root.add(winFrame);

  // Distant 3D City Skyline outside window with glowing billboards!
  const skyline = new THREE.Group();
  skyline.position.set(0, -0.8, -9.5);
  const bldgSpecs: Array<[number, number, number, number, string]> = [
    [-4.8, 5.2, 2.2, -1.0, "#3a3f5c"],
    [-2.4, 7.0, 2.1, -2.2, "#2f354d"],
    [0.1, 6.2, 2.3, -3.0, "#383e59"],
    [2.5, 7.6, 2.2, -1.8, "#2d334a"],
    [4.9, 5.5, 2.1, -1.2, "#3c4361"],
  ];
  const billboardMats: THREE.MeshStandardMaterial[] = [];
  bldgSpecs.forEach(([bx, bh, bw, bz, col], idx) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, 2.0),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
    );
    b.position.set(bx, bh / 2, bz);
    skyline.add(b);

    // Glowing city billboard on select towers (flickers off in dark cold open!)
    if (idx === 1 || idx === 3) {
      const bbMat = new THREE.MeshStandardMaterial({
        color: idx === 1 ? "#38bdf8" : "#f472b6",
        emissive: idx === 1 ? "#0284c7" : "#db2777",
        emissiveIntensity: 1.4,
        roughness: 0.3,
      });
      const bb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.08), bbMat);
      bb.position.set(bx, bh * 0.68, bz + 1.04);
      skyline.add(bb);
      billboardMats.push(bbMat);
    }
  });
  root.add(skyline);

  // =========================================================================
  // 2. COZY BED + NIGHTSTAND + GLOWING BEDSIDE LAMP (Left Side)
  // =========================================================================
  const bed = new THREE.Group();
  bed.position.set(-2.75, 0, -1.25);

  const bedFrame = createStylizedMesh(new THREE.BoxGeometry(2.15, 0.42, 2.65), darkWoodMat, { outline: 0.006 });
  bedFrame.position.y = 0.21;
  const headboard = createStylizedMesh(new THREE.BoxGeometry(2.20, 1.15, 0.16), darkWoodMat, { outline: 0.006 });
  headboard.position.set(0, 0.72, -1.28);
  const mattress = createStylizedMesh(new THREE.BoxGeometry(2.02, 0.30, 2.50), porcelainMat("#f7f5f0"), { outline: 0.005 });
  mattress.position.y = 0.52;
  const duvet = createStylizedMesh(
    new THREE.BoxGeometry(2.08, 0.26, 1.85),
    clayMat("#3c6ec9", { roughness: 0.88 }),
    { outline: 0.005 }
  );
  duvet.position.set(0, 0.58, 0.32);
  const pillow = createStylizedMesh(
    new THREE.CapsuleGeometry(0.22, 0.85, 8, 14),
    porcelainMat("#ffffff"),
    { outline: 0.004 }
  );
  pillow.rotation.z = Math.PI / 2;
  pillow.scale.set(1, 1, 0.62);
  pillow.position.set(0, 0.76, -0.82);
  bed.add(bedFrame, headboard, mattress, duvet, pillow);
  root.add(bed);

  // Nightstand + Warm Bedside Lamp (Act 4 Cozy Glow!)
  const nightstand = new THREE.Group();
  nightstand.position.set(-3.55, 0, 0.68);
  const nsBody = createStylizedMesh(new THREE.BoxGeometry(0.75, 0.68, 0.65), woodMat, { outline: 0.005 });
  nsBody.position.y = 0.34;
  const lampBase = createStylizedMesh(new THREE.CylinderGeometry(0.08, 0.13, 0.24, 14), porcelainMat("#e8dfd1"), { outline: 0.004 });
  lampBase.position.y = 0.80;
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: "#ffe8bd",
    emissive: "#ffb347",
    emissiveIntensity: 0.35,
    roughness: 0.72,
  });
  const lampShade = createStylizedMesh(new THREE.CylinderGeometry(0.14, 0.24, 0.28, 18), lampShadeMat, { outline: 0.004 });
  lampShade.position.y = 1.04;
  const lampLight = new THREE.PointLight("#ffb85c", 0.5, 6.5, 1.8);
  lampLight.position.set(0.15, 1.12, 0.10);
  nightstand.add(nsBody, lampBase, lampShade, lampLight);
  root.add(nightstand);

  // =========================================================================
  // 3. TECH DESK + BLINKING RED WI-FI ROUTER + PC MONITOR + STACK OF BOOKS
  // =========================================================================
  const desk = new THREE.Group();
  desk.position.set(0.95, 0, -2.85);
  const deskTop = createStylizedMesh(new THREE.BoxGeometry(2.35, 0.10, 0.96), woodMat, { outline: 0.005 });
  deskTop.position.y = 0.82;
  desk.add(deskTop);
  for (const lx of [-1.05, 1.05]) {
    for (const lz of [-0.38, 0.38]) {
      const leg = createStylizedMesh(new THREE.CylinderGeometry(0.038, 0.032, 0.82, 10), darkWoodMat, { outline: 0.004 });
      leg.position.set(lx, 0.41, lz);
      desk.add(leg);
    }
  }

  // PC Monitor showing NO SIGNAL
  const tvTex = createTvStaticTexture();
  const tvMat = new THREE.MeshStandardMaterial({
    map: tvTex,
    emissive: new THREE.Color("#93c5fd"),
    emissiveMap: tvTex,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const monitor = createStylizedMesh(new THREE.BoxGeometry(0.92, 0.56, 0.06), clayMat("#232733"), { outline: 0.005 });
  monitor.position.set(-0.22, 1.24, -0.22);
  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.48), tvMat);
  monScreen.position.set(-0.22, 1.24, -0.185);
  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.10), clayMat("#2c3140"));
  monStand.position.set(-0.22, 0.94, -0.22);
  desk.add(monitor, monScreen, monStand);

  // Blinking Red Wi-Fi Router with Twin Antennas (iconic Act 1 prop!)
  const router = new THREE.Group();
  router.position.set(0.68, 0.87, -0.12);
  const rBox = createStylizedMesh(new THREE.BoxGeometry(0.38, 0.08, 0.24), clayMat("#20242e"), { outline: 0.004 });
  rBox.position.y = 0.04;
  for (const ax of [-0.13, 0.13]) {
    const ant = createStylizedMesh(new THREE.CylinderGeometry(0.012, 0.016, 0.32, 8), clayMat("#181b24"), { outline: 0.003 });
    ant.position.set(ax, 0.20, -0.06);
    ant.rotation.z = ax > 0 ? -0.16 : 0.16;
    router.add(ant);
  }
  const routerLedMat = new THREE.MeshStandardMaterial({
    color: "#ff2a3c",
    emissive: "#ff1a2c",
    emissiveIntensity: 2.4,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), routerLedMat);
  led.position.set(0.08, 0.045, 0.125);
  const routerLedLight = new THREE.PointLight("#ff2233", 0.9, 2.2, 2);
  routerLedLight.position.set(0.08, 0.08, 0.22);
  router.add(rBox, led, routerLedLight);
  desk.add(router);

  // Stack of physical paperback books on left corner of desk (Act 4 detail!)
  const bookColors = ["#d95d46", "#3a8f7b", "#e6b44c"];
  bookColors.forEach((col, i) => {
    const bk = createStylizedMesh(new THREE.BoxGeometry(0.26, 0.055, 0.34), clayMat(col), { outline: 0.003 });
    bk.position.set(-0.92, 0.90 + i * 0.058, 0.14);
    bk.rotation.y = (i - 1) * 0.14;
    desk.add(bk);
  });

  // Swivel Desk Chair
  const chair = new THREE.Group();
  chair.position.set(0.75, 0, -1.85);
  chair.rotation.y = 0.45;
  const cSeat = createStylizedMesh(new THREE.BoxGeometry(0.62, 0.10, 0.58), clayMat("#3b4459"), { outline: 0.005 });
  cSeat.position.y = 0.52;
  const cBack = createStylizedMesh(new THREE.BoxGeometry(0.60, 0.64, 0.10), clayMat("#3b4459"), { outline: 0.005 });
  cBack.position.set(0, 0.86, 0.25);
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.46, 10), clayMat("#232733"));
  cStem.position.y = 0.26;
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 12), clayMat("#232733"));
  cBase.position.y = 0.03;
  chair.add(cSeat, cBack, cStem, cBase);
  root.add(desk, chair);

  // =========================================================================
  // 4. WALL CALENDAR (RED CIRCLES!) + LEAKING SINK NOOK + SHAMPOO BOTTLE (Right Wall)
  // =========================================================================
  const calTex = createWallCalendarTexture();
  const calendar = createStylizedMesh(
    new THREE.BoxGeometry(0.04, 1.18, 0.92),
    new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.78 }),
    { outline: 0.004 }
  );
  calendar.position.set(4.06, 2.02, -1.65);
  root.add(calendar);

  // Compact Kitchenette Counter + Leaking Sink + Vintage Battery Radio
  const counter = new THREE.Group();
  counter.position.set(3.48, 0, 0.45);
  const cab = createStylizedMesh(new THREE.BoxGeometry(1.15, 0.92, 2.45), clayMat("#e6e2dc"), { outline: 0.005 });
  cab.position.y = 0.46;
  const cTop = createStylizedMesh(new THREE.BoxGeometry(1.22, 0.08, 2.52), woodMat, { outline: 0.005 });
  cTop.position.y = 0.96;
  const basin = createStylizedMesh(new THREE.BoxGeometry(0.68, 0.12, 0.82), clayMat("#c7ced9", { roughness: 0.35, metalness: 0.45 }), { outline: 0.004 });
  basin.position.set(-0.08, 1.01, -0.35);
  // Curved silver faucet
  const faucet = createStylizedMesh(new THREE.CylinderGeometry(0.024, 0.028, 0.36, 10), clayMat("#d6dce6", { roughness: 0.25, metalness: 0.7 }), { outline: 0.003 });
  faucet.position.set(0.30, 1.18, -0.35);
  const spout = createStylizedMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10), clayMat("#d6dce6", { roughness: 0.25, metalness: 0.7 }), { outline: 0.003 });
  spout.rotation.z = Math.PI / 2;
  spout.position.set(0.18, 1.34, -0.35);

  // Animated leaking cyan water droplet!
  const sinkDroplet = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 12, 12),
    new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.45, roughness: 0.15 })
  );
  sinkDroplet.scale.set(0.85, 1.35, 0.85);
  sinkDroplet.position.set(0.08, 1.24, -0.35);

  // Chunky Shampoo Bottle (hilarious bathroom-reading beat prop!)
  const shampoo = createStylizedMesh(
    new THREE.CylinderGeometry(0.085, 0.095, 0.32, 14),
    clayMat("#38a89d", { roughness: 0.42 }),
    { outline: 0.004 }
  );
  shampoo.position.set(-0.12, 1.16, 0.55);
  const shLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.18),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("SHAMPOO", "INGREDIENTS", { bg: "#ffffff", fg: "#0f766e", accent: "#334155" }),
      roughness: 0.6,
    })
  );
  shLabel.rotation.y = -Math.PI / 2;
  shLabel.position.set(-0.218, 1.16, 0.55);

  // Vintage Battery-Powered Portable Radio (Act 1 news beat!)
  const radio = createStylizedMesh(new THREE.BoxGeometry(0.24, 0.28, 0.44), clayMat("#d97736"), { outline: 0.004 });
  radio.position.set(0.02, 1.14, 0.96);
  const radioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.55, 8), clayMat("#dde2ec", { metalness: 0.8 }));
  radioAnt.position.set(0.05, 1.48, 0.82);
  radioAnt.rotation.x = -0.32;

  counter.add(cab, cTop, basin, faucet, spout, sinkDroplet, shampoo, shLabel, radio, radioAnt);
  root.add(counter);

  // Potted Clay Indoor Plant in back-left corner
  const plant = new THREE.Group();
  plant.position.set(-3.55, 0, -2.95);
  const pot = createStylizedMesh(new THREE.CylinderGeometry(0.26, 0.19, 0.46, 16), clayMat("#c86d4b"), { outline: 0.005 });
  pot.position.y = 0.23;
  const leafMat = clayMat("#55a858");
  for (const [lx, ly, lz, r] of [[0, 0.68, 0, 0.28], [-0.14, 0.92, 0.08, 0.22], [0.15, 0.86, -0.06, 0.20]]) {
    const lf = createStylizedMesh(new THREE.SphereGeometry(r, 14, 12), leafMat, { outline: 0.004 });
    lf.position.set(lx, ly, lz);
    plant.add(lf);
  }
  plant.add(pot);
  root.add(plant);

  // =========================================================================
  // MOOD SWITCHER & REAL-TIME ANIMATION
  // =========================================================================
  let currentMood: SetAMood = "dark_coldopen";

  const setMood = (mood: SetAMood) => {
    currentMood = mood;
    if (mood === "dark_coldopen") {
      lampLight.intensity = 0.0;
      lampShadeMat.emissiveIntensity = 0.02;
      tvMat.emissiveIntensity = 0.95;
      billboardMats.forEach((m) => (m.emissiveIntensity = 0.25));
    } else if (mood === "morning_day") {
      lampLight.intensity = 0.15;
      lampShadeMat.emissiveIntensity = 0.10;
      tvMat.emissiveIntensity = 0.15;
      billboardMats.forEach((m) => (m.emissiveIntensity = 0.4));
    } else {
      // Warm Lamp Night (Act 4 Peaceful Book -> Phone DING!)
      lampLight.intensity = 2.6;
      lampShadeMat.emissiveIntensity = 1.6;
      tvMat.emissiveIntensity = 0.05;
      billboardMats.forEach((m) => (m.emissiveIntensity = 1.1));
    }
  };

  setMood("dark_coldopen");

  const update = (t: number) => {
    // Blinking red Wi-Fi router LED!
    const blink = Math.sin(t * 6.5) > 0 ? 1 : 0.15;
    routerLedMat.emissiveIntensity = blink * 2.5;
    routerLedLight.intensity = (currentMood === "dark_coldopen" ? 1.3 : 0.55) * blink;

    // Animated falling sink droplet
    const dropPhase = (t * 0.95) % 1.0;
    sinkDroplet.position.y = 1.29 - dropPhase * dropPhase * 0.26;
    sinkDroplet.scale.setScalar(0.85 + Math.sin(dropPhase * Math.PI) * 0.25);

    // Subtle billboard flicker during dark cold open
    if (currentMood === "dark_coldopen") {
      const flick = Math.sin(t * 17) > 0.72 ? 0.05 : 0.35;
      billboardMats.forEach((m, i) => {
        m.emissiveIntensity = i === 0 ? flick : 0.18;
      });
    }
  };

  return {
    root,
    routerLedLight,
    routerLedMat,
    lampLight,
    lampShadeMat,
    tvMat,
    billboardMats,
    sinkDroplet,
    setMood,
    update,
  };
}
