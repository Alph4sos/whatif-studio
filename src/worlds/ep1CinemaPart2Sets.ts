import * as THREE from "three";
import { clayMat, createStylizedMesh } from "../engine/materials";

function makeTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * High-contrast crisp WHITE menu board with bold BLACK & RED prices (zero glare washout!).
 */
function makeInflatedMenuTex(): THREE.CanvasTexture {
  return makeTex(1024, 560, (ctx, w, h) => {
    ctx.fillStyle = "#f7f5f0";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#b83b32";
    ctx.lineWidth = 22;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Header bar
    ctx.fillStyle = "#b83b32";
    ctx.fillRect(24, 24, w - 48, 108);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 58px 'Arial Black', Arial, sans-serif";
    ctx.fillText("TODAY'S NEW MENU", w / 2, 98);

    // Main item
    ctx.fillStyle = "#14161f";
    ctx.font = "bold 46px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("1 CLASSIC BURGER", w / 2, 210);

    ctx.fillStyle = "#c92626";
    ctx.font = "900 108px 'Arial Black', Arial, sans-serif";
    ctx.fillText("$450,000", w / 2, 338);

    // Funny hyperinflated side items
    ctx.strokeStyle = "#d4cec3";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(90, 385);
    ctx.lineTo(w - 90, 385);
    ctx.stroke();

    ctx.fillStyle = "#3a3d47";
    ctx.font = "bold 36px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("FRIES: $120,000   •   SODA: $85,000", w / 2, 465);
  });
}

function makeCarAppPhoneTex(soldOut: boolean): THREE.CanvasTexture {
  return makeTex(512, 960, (ctx, w, h) => {
    ctx.fillStyle = "#f5f7fa";
    ctx.fillRect(0, 0, w, h);

    // App bar
    ctx.fillStyle = "#161b29";
    ctx.fillRect(0, 0, w, 132);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("APEX MOTORS", w / 2, 84);

    // Car preview card
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(28, 175, w - 56, 360);
    ctx.strokeStyle = soldOut ? "#d63031" : "#cbd5e1";
    ctx.lineWidth = 8;
    ctx.strokeRect(28, 175, w - 56, 360);

    // Stylized red car silhouette illustration inside phone card
    ctx.fillStyle = "#d63031";
    ctx.beginPath();
    ctx.roundRect(85, 310, 342, 76, 18);
    ctx.fill();
    ctx.fillStyle = "#242c3d";
    ctx.beginPath();
    ctx.roundRect(145, 258, 210, 62, 16);
    ctx.fill();
    ctx.fillStyle = "#181a20";
    ctx.beginPath();
    ctx.arc(155, 392, 34, 0, Math.PI * 2);
    ctx.arc(355, 392, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#141824";
    ctx.font = "900 40px 'Arial Black', Arial, sans-serif";
    ctx.fillText("HYPER GT 2026", w / 2, 480);

    // Price / Buyers info
    ctx.fillStyle = "#525e75";
    ctx.font = "bold 28px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(soldOut ? "50,000,000 BUYERS CLICKED" : "IN STOCK • INSTANT DELIVERY", w / 2, 600);

    // Action button
    ctx.fillStyle = soldOut ? "#d63031" : "#169c56";
    ctx.beginPath();
    ctx.roundRect(44, 650, w - 88, 125, 22);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 50px 'Arial Black', Arial, sans-serif";
    ctx.fillText(soldOut ? "SOLD OUT!" : "BUY  $250K", w / 2, 730);

    if (soldOut) {
      // Bold diagonal stamp across card
      ctx.save();
      ctx.translate(w / 2, 350);
      ctx.rotate(-0.22);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-195, -52, 390, 104);
      ctx.strokeStyle = "#d63031";
      ctx.lineWidth = 10;
      ctx.strokeRect(-195, -52, 390, 104);
      ctx.fillStyle = "#d63031";
      ctx.font = "900 58px 'Arial Black', Arial, sans-serif";
      ctx.fillText("SOLD OUT", 0, 20);
      ctx.restore();
    }
  });
}

function makeSoldStampTex(subtitle: string): THREE.CanvasTexture {
  return makeTex(512, 220, (ctx, w, h) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#d63031";
    ctx.lineWidth = 18;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.textAlign = "center";
    ctx.fillStyle = "#d63031";
    ctx.font = "900 76px 'Arial Black', Arial, sans-serif";
    ctx.fillText("SOLD OUT", w / 2, 118);

    ctx.fillStyle = "#181c26";
    ctx.font = "bold 34px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(subtitle, w / 2, 182);
  });
}

export interface Ep1Part2Sets {
  inflatedMenuBoard: THREE.Group;
  carPovPhone: THREE.Group;
  carPovScreen: THREE.Mesh;
  texCarBuy: THREE.CanvasTexture;
  texCarSold: THREE.CanvasTexture;
  showroom: THREE.Group;
  heroCar: THREE.Group;
  carSoldStamp: THREE.Group;
  housePedestal: THREE.Group;
  houseSoldStamp: THREE.Group;
  jetPedestal: THREE.Group;
  jetSoldStamp: THREE.Group;
}

/**
 * Builds sleek sculpted coupe sports car (rounded fenders, sloped cabin, headlights, taillights, alloy rims).
 */
function buildSleekSportsCar(): THREE.Group {
  const g = new THREE.Group();
  const bodyRed = clayMat("#d9322c", { roughness: 0.34, metalness: 0.14 });
  const darkTrim = clayMat("#232630", { roughness: 0.65 });
  const glassMat = clayMat("#2d394d", { roughness: 0.22, metalness: 0.1 });
  const rimMat = clayMat("#d8dce6", { roughness: 0.35, metalness: 0.45 });
  const headGlow = clayMat("#fff8d6", { emissive: "#ffeaa6", emissiveIntensity: 1.4 });
  const tailGlow = clayMat("#ff4d4d", { emissive: "#ff3333", emissiveIntensity: 1.2 });

  // Lower sleek chassis + sloped nose hood
  const lower = createStylizedMesh(new THREE.BoxGeometry(2.65, 0.40, 1.28), bodyRed, { outline: 0.008 });
  lower.position.set(0, 0.38, 0);
  const nose = createStylizedMesh(new THREE.BoxGeometry(0.95, 0.26, 1.22), bodyRed, { outline: 0.007 });
  nose.position.set(1.05, 0.44, 0);
  nose.rotation.z = -0.18;
  g.add(lower, nose);

  // Tapered aerodynamic cabin
  const cabin = createStylizedMesh(new THREE.CylinderGeometry(0.56, 0.84, 0.42, 4), glassMat, { outline: 0.007 });
  cabin.position.set(-0.18, 0.77, 0);
  cabin.rotation.y = Math.PI / 4;
  cabin.scale.set(1.25, 1.0, 0.92);
  g.add(cabin);

  // Rear spoiler wing + struts
  const wing = createStylizedMesh(new THREE.BoxGeometry(0.32, 0.06, 1.26), darkTrim, { outline: 0.005 });
  wing.position.set(-1.18, 0.84, 0);
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.06), darkTrim);
  strutL.position.set(-1.14, 0.70, -0.35);
  const strutR = strutL.clone();
  strutR.position.z = 0.35;
  g.add(wing, strutL, strutR);

  // Headlights & Taillights
  for (const lz of [-0.42, 0.42]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.24), headGlow);
    hl.position.set(1.42, 0.43, lz);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.28), tailGlow);
    tl.position.set(-1.33, 0.46, lz);
    g.add(hl, tl);
  }

  // 4 Tires with bright alloy rims
  for (const wx of [-0.78, 0.82]) {
    for (const wz of [-0.64, 0.64]) {
      const tire = createStylizedMesh(new THREE.CylinderGeometry(0.27, 0.27, 0.20, 18), darkTrim, { outline: 0.006 });
      tire.rotation.x = Math.PI / 2;
      tire.position.set(wx, 0.27, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 14), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, 0.27, wz);
      g.add(tire, rim);
    }
  }
  return g;
}

/**
 * Builds Part 2 additions:
 * - Crisp white/red "$450,000" diner menu board
 * - POV Apex Motors smartphone
 * - Rich multi-level glass Luxury Showroom with city skyline outside + 3 illuminated pedestals
 *   (Red Sports Car, Dream 2-Story House miniature, White Passenger Jet) + crisp white/red SOLD OUT stamps!
 */
export function buildEp1Part2Sets(): Ep1Part2Sets {
  // 1. High-contrast "$450,000" menu board (mounts right onto the Part 1 diner wall!)
  const inflatedMenuBoard = new THREE.Group();
  inflatedMenuBoard.add(
    createStylizedMesh(
      new THREE.BoxGeometry(3.2, 1.72, 0.12),
      clayMat("#ffffff", { map: makeInflatedMenuTex(), roughness: 0.62 }),
      { outline: 0.009 }
    )
  );
  inflatedMenuBoard.position.set(-0.35, 3.15, -4.16);

  // 2. POV Car-Buying Smartphone
  const texCarBuy = makeCarAppPhoneTex(false);
  const texCarSold = makeCarAppPhoneTex(true);
  const carPovPhone = new THREE.Group();
  const cCase = createStylizedMesh(new THREE.BoxGeometry(0.62, 1.14, 0.05), clayMat("#1b1e28", { roughness: 0.35 }), { outline: 0.005 });
  const carPovScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 1.04),
    clayMat("#ffffff", { map: texCarBuy, roughness: 0.55 })
  );
  carPovScreen.position.z = 0.028;
  const thumbL = createStylizedMesh(new THREE.SphereGeometry(0.11, 14, 12), clayMat("#f5f3f7"), { outline: 0.005 });
  thumbL.position.set(-0.32, -0.22, 0.04);
  thumbL.scale.set(0.85, 1.25, 0.75);
  const thumbR = createStylizedMesh(new THREE.SphereGeometry(0.11, 14, 12), clayMat("#f5f3f7"), { outline: 0.005 });
  thumbR.position.set(0.32, -0.22, 0.04);
  thumbR.scale.set(0.85, 1.25, 0.75);
  carPovPhone.add(cCase, carPovScreen, thumbL, thumbR);

  // 3. Rich Glass-Walled Luxury Showroom + City Skyline Outside!
  const showroom = new THREE.Group();
  const srFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), clayMat("#343747", { roughness: 0.42 }));
  srFloor.rotation.x = -Math.PI / 2;
  srFloor.receiveShadow = true;
  showroom.add(srFloor);

  // Ceiling with soft glowing recessed light strips
  const srCeil = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), clayMat("#292b38", { roughness: 0.85 }));
  srCeil.rotation.x = Math.PI / 2;
  srCeil.position.y = 5.2;
  showroom.add(srCeil);
  for (const lx of [-4.2, 0, 4.2]) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.06, 0.28),
      clayMat("#fff6e0", { emissive: "#ffe4a8", emissiveIntensity: 1.5 })
    );
    strip.position.set(lx, 5.15, -1.6);
    showroom.add(strip);
  }

  // Tall Showroom Glass Pillars framing a Pastel City Skyline outside!
  const pillarMat = clayMat("#464a5e", { roughness: 0.55 });
  for (const px of [-7.0, -3.5, 0, 3.5, 7.0]) {
    const pil = createStylizedMesh(new THREE.BoxGeometry(0.28, 5.2, 0.28), pillarMat, { outline: 0.006 });
    pil.position.set(px, 2.6, -4.6);
    showroom.add(pil);
  }
  // Distant pastel city towers outside showroom windows (adds huge depth!)
  const cityCols = ["#525c7a", "#656d8c", "#4b5470", "#737a99"];
  for (let i = 0; i < 9; i++) {
    const bh = 4.5 + ((i * 19) % 5) * 1.4;
    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, bh, 1.9),
      clayMat(cityCols[i % cityCols.length], { roughness: 0.88 })
    );
    bldg.position.set(-9.5 + i * 2.4, bh / 2 - 0.5, -10.5 - (i % 2) * 2.5);
    showroom.add(bldg);
  }

  const makePedestal = (x: number, z: number, ringCol: string) => {
    const pg = new THREE.Group();
    pg.position.set(x, 0, z);
    const base = createStylizedMesh(new THREE.CylinderGeometry(1.65, 1.80, 0.24, 32), clayMat("#4c5166"), { outline: 0.008 });
    base.position.y = 0.12;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.68, 0.035, 10, 36),
      clayMat("#ffffff", { emissive: ringCol, emissiveIntensity: 1.6 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.24;
    pg.add(base, ring);
    showroom.add(pg);
    return pg;
  };

  // Pedestal 1 (Center): Sleek Red Sports Car
  makePedestal(0, -1.6, "#66ccff");
  const heroCar = buildSleekSportsCar();
  heroCar.position.set(0, 0.24, -1.6);
  showroom.add(heroCar);

  const carSoldStamp = new THREE.Group();
  carSoldStamp.add(
    createStylizedMesh(
      new THREE.BoxGeometry(2.15, 0.92, 0.08),
      clayMat("#ffffff", { map: makeSoldStampTex("EVERY CAR ON EARTH"), roughness: 0.55 }),
      { outline: 0.007 }
    )
  );
  carSoldStamp.position.set(0, 1.85, -0.75);
  carSoldStamp.rotation.z = -0.08;
  showroom.add(carSoldStamp);

  // Pedestal 2 (Left): Dream 2-Story House Miniature!
  const housePedestal = makePedestal(-4.4, -1.6, "#ffd266");
  const miniBody = createStylizedMesh(new THREE.BoxGeometry(1.35, 1.1, 1.05), clayMat("#f0e2c8"), { outline: 0.007 });
  miniBody.position.y = 0.80;
  const miniRoof = createStylizedMesh(new THREE.ConeGeometry(1.15, 0.72, 4), clayMat("#964a42"), { outline: 0.008 });
  miniRoof.position.y = 1.70;
  miniRoof.rotation.y = Math.PI / 4;
  housePedestal.add(miniBody, miniRoof);

  const houseSoldStamp = new THREE.Group();
  houseSoldStamp.add(
    createStylizedMesh(
      new THREE.BoxGeometry(1.95, 0.84, 0.08),
      clayMat("#ffffff", { map: makeSoldStampTex("EVERY HOUSE"), roughness: 0.55 }),
      { outline: 0.007 }
    )
  );
  houseSoldStamp.position.set(-4.4, 2.05, -0.75);
  houseSoldStamp.rotation.z = 0.07;
  showroom.add(houseSoldStamp);

  // Pedestal 3 (Right): Sleek White Passenger Jet Miniature!
  const jetPedestal = makePedestal(4.4, -1.6, "#80ffbd");
  const jetGroup = new THREE.Group();
  jetGroup.position.set(0, 1.05, 0);
  jetGroup.rotation.y = -0.55;
  const fuse = createStylizedMesh(new THREE.CapsuleGeometry(0.18, 1.45, 8, 16), clayMat("#f2f4f8"), { outline: 0.006 });
  fuse.rotation.z = Math.PI / 2;
  const wings = createStylizedMesh(new THREE.BoxGeometry(0.42, 0.05, 1.75), clayMat("#d9e0eb"), { outline: 0.005 });
  const tail = createStylizedMesh(new THREE.BoxGeometry(0.32, 0.42, 0.06), clayMat("#2e74e6"), { outline: 0.005 });
  tail.position.set(-0.72, 0.25, 0);
  jetGroup.add(fuse, wings, tail);
  jetPedestal.add(jetGroup);

  const jetSoldStamp = new THREE.Group();
  jetSoldStamp.add(
    createStylizedMesh(
      new THREE.BoxGeometry(1.95, 0.84, 0.08),
      clayMat("#ffffff", { map: makeSoldStampTex("EVERY FLIGHT"), roughness: 0.55 }),
      { outline: 0.007 }
    )
  );
  jetSoldStamp.position.set(4.4, 2.05, -0.75);
  jetSoldStamp.rotation.z = -0.06;
  showroom.add(jetSoldStamp);

  return {
    inflatedMenuBoard,
    carPovPhone,
    carPovScreen,
    texCarBuy,
    texCarSold,
    showroom,
    heroCar,
    carSoldStamp,
    housePedestal,
    houseSoldStamp,
    jetPedestal,
    jetSoldStamp,
  };
}
