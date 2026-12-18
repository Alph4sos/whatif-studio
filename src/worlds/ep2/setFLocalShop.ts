import * as THREE from "three";
import { buildWhatIfCharacter } from "../../engine/character";
import { porcelainMat } from "../../engine/heroMaterials";
import { clayMat, createStylizedMesh } from "../../engine/materials";
import { createHardwoodTexture, createSignTexture } from "./ep2Textures";

export interface SetFLocalShopRig {
  root: THREE.Group;
  update: (t: number) => void;
}

/**
 * Sculpted 3D Display Sneaker (chunky midsole, colored upper, toe cap, collar,
 * heel tab, side accent stripe, and tiny lace bars — unmistakably a real sneaker!).
 */
function buildDisplaySneaker(primaryColor: string, accentColor = "#ffffff"): THREE.Group {
  const g = new THREE.Group();
  const upperMat = porcelainMat(primaryColor, { roughness: 0.50 });
  const soleMat = porcelainMat("#f8fafc", { roughness: 0.65 });
  const accentMat = porcelainMat(accentColor, { roughness: 0.55 });
  const laceMat = porcelainMat("#ffffff", { roughness: 0.7 });

  // Chunky white rubber midsole
  const sole = createStylizedMesh(new THREE.BoxGeometry(0.14, 0.055, 0.34), soleMat, { outline: 0.0025 });
  sole.position.set(0, 0.028, 0);
  // Rounded toe bumper
  const toeSole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.055, 12), soleMat);
  toeSole.position.set(0, 0.028, 0.16);

  // Main sneaker upper body + rounded toe box
  const upper = createStylizedMesh(new THREE.BoxGeometry(0.132, 0.095, 0.24), upperMat, { outline: 0.0025 });
  upper.position.set(0, 0.092, -0.02);
  const toeCap = createStylizedMesh(new THREE.SphereGeometry(0.068, 14, 10), upperMat, { outline: 0.0022 });
  toeCap.scale.set(0.98, 0.72, 1.35);
  toeCap.position.set(0, 0.078, 0.125);

  // High-top ankle collar & padded tongue
  const collar = createStylizedMesh(new THREE.CylinderGeometry(0.064, 0.068, 0.11, 14), upperMat, { outline: 0.0025 });
  collar.position.set(0, 0.145, -0.085);
  const collarRim = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 8, 16), accentMat);
  collarRim.rotation.x = Math.PI / 2;
  collarRim.position.set(0, 0.195, -0.085);

  // Crisp side accent stripe on both sides
  for (const s of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.028, 0.16), accentMat);
    stripe.position.set(s * 0.068, 0.095, 0.01);
    stripe.rotation.x = 0.18;
    g.add(stripe);
  }

  // Three crisp white lace bars across the instep
  for (let i = 0; i < 3; i++) {
    const lace = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.014, 0.018), laceMat);
    lace.position.set(0, 0.135 - i * 0.014, 0.015 + i * 0.036);
    g.add(lace);
  }

  g.add(sole, toeSole, upper, toeCap, collar, collarRim);
  return g;
}

/**
 * SET F (REDESIGNED BOUTIQUE EDITION): LOCAL SNEAKER & AUDIO SHOP
 *
 * Upgraded to feel like a busy, authentic retail store:
 * - Warm honey-oak hardwood plank floor + recessed overhead track lighting rail
 * - Right Wall: Real 3D Sculpted Sneakers on illuminated angled display shelves + shoeboxes + fitting bench + tall mirror!
 * - Left Wall: 3D Over-Ear Headphones on chrome stands + boxed audio gear + price tags
 * - Center Island: Promotional display table with featured red/blue sneakers, boxed headphones & "SALE" stand!
 * - Checkout Counter: Mechanical cash register, paper shopping bags, back-wall stock shelves & friendly Clerk!
 */
export function buildSetFLocalShop(): SetFLocalShopRig {
  const root = new THREE.Group();

  // 1. Warm Honey-Oak Hardwood Retail Floor (replaces sterile grey tiles!)
  const floorTex = createHardwoodTexture("#c59361", "#a97748", "#7d5530");
  floorTex.repeat.set(5, 4);
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 0.16, 8.6),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.58 })
  );
  floor.position.set(0, -0.08, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const wallCream = clayMat("#f2ece1", { roughness: 0.85 });
  const wallNavy = clayMat("#2b4263", { roughness: 0.82 });
  const woodMat = clayMat("#b8804e", { roughness: 0.65 });
  const darkWoodMat = clayMat("#5e3e29", { roughness: 0.72 });
  const chromeMat = clayMat("#e2e8f0", { roughness: 0.24, metalness: 0.82 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 4.3, 0.22), wallNavy);
  backWall.position.set(0, 2.15, -4.15);
  backWall.receiveShadow = true;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.3, 8.6), wallCream);
  leftWall.position.set(-5.2, 2.15, 0);
  leftWall.receiveShadow = true;
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.3, 8.6), wallCream);
  rightWall.position.set(5.2, 2.15, 0);
  rightWall.receiveShadow = true;
  root.add(backWall, leftWall, rightWall);

  // Overhead Black Track-Lighting Rail + Warm Spotlights!
  const trackRail = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.08, 0.08), clayMat("#1e2430"));
  trackRail.position.set(0, 3.85, -0.8);
  root.add(trackRail);
  for (const lx of [-3.2, -1.0, 1.2, 3.2]) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.22, 12), clayMat("#1e2430"));
    can.position.set(lx, 3.72, -0.8);
    can.rotation.x = 0.25;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 8),
      new THREE.MeshStandardMaterial({ color: "#fff8db", emissive: "#ffd580", emissiveIntensity: 1.8 })
    );
    bulb.position.set(lx, 3.60, -0.76);
    root.add(can, bulb);
  }
  for (const lx of [-2.4, 0, 2.4]) {
    const pt = new THREE.PointLight("#fff3db", 1.1, 12, 1.45);
    pt.position.set(lx, 3.55, -0.6);
    root.add(pt);
  }

  // =========================================================================
  // 2. BACK-WALL CHECKOUT COUNTER + STOCK SHELVES + CASH REGISTER + CLERK!
  // =========================================================================
  const counter = new THREE.Group();
  counter.position.set(0, 0, -2.25);
  const cBody = createStylizedMesh(new THREE.BoxGeometry(4.0, 1.02, 0.96), porcelainMat("#faf7f2"), { outline: 0.005 });
  cBody.position.y = 0.51;
  // Decorative vertical wood slats on front of counter!
  for (let s = -9; s <= 9; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.92, 0.04), woodMat);
    slat.position.set(s * 0.20, 0.51, 0.49);
    counter.add(slat);
  }
  const cTop = createStylizedMesh(new THREE.BoxGeometry(4.12, 0.10, 1.08), woodMat, { outline: 0.005 });
  cTop.position.y = 1.06;
  counter.add(cBody, cTop);

  // Retro Mechanical Cash Register
  const reg = new THREE.Group();
  reg.position.set(1.05, 1.11, 0.0);
  const regBase = createStylizedMesh(new THREE.BoxGeometry(0.62, 0.28, 0.52), clayMat("#334155"), { outline: 0.004 });
  regBase.position.y = 0.14;
  const regTop = createStylizedMesh(new THREE.BoxGeometry(0.56, 0.26, 0.32), clayMat("#475569"), { outline: 0.004 });
  regTop.position.set(0, 0.36, -0.06);
  const regDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.18),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("$45.00", "CASH ONLY", { bg: "#0f172a", fg: "#4ade80", accent: "#fde047" }),
      emissive: "#22c55e",
      emissiveIntensity: 0.55,
    })
  );
  regDisplay.position.set(0, 0.52, 0.02);
  reg.add(regBase, regTop, regDisplay);
  counter.add(reg);

  // Kraft Paper Shopping Bags sitting neatly on right edge of counter
  for (let b = 0; b < 2; b++) {
    const bag = createStylizedMesh(new THREE.BoxGeometry(0.24, 0.34, 0.14), clayMat("#c89b6e"), { outline: 0.003 });
    bag.position.set(1.65 - b * 0.18, 1.28, 0.18);
    bag.rotation.y = b * 0.25 - 0.12;
    counter.add(bag);
  }

  // Headphone product box + featured display sneaker on counter for hero to inspect!
  const heroBox = createStylizedMesh(
    new THREE.BoxGeometry(0.36, 0.36, 0.24),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("PRO AUDIO", "NO REVIEWS!", { bg: "#1d4ed8", fg: "#ffffff", accent: "#fde047" }),
    }),
    { outline: 0.004 }
  );
  heroBox.position.set(-0.78, 1.29, 0.12);
  heroBox.rotation.y = 0.28;
  const counterSneaker = buildDisplaySneaker("#e0453c", "#ffffff");
  counterSneaker.position.set(-0.22, 1.11, 0.16);
  counterSneaker.rotation.y = 0.65;
  counter.add(heroBox, counterSneaker);

  // Back Wall Store Banner + Flanking Retail Stock Shelves (makes back wall feel busy & real!)
  const shopBanner = createStylizedMesh(
    new THREE.BoxGeometry(4.4, 0.88, 0.14),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("MAIN ST. GOODS", "AUDIO & SNEAKERS", {
        bg: "#1e293b",
        fg: "#fde68a",
        accent: "#93c5fd",
        border: "#fde68a",
      }),
    }),
    { outline: 0.005 }
  );
  shopBanner.position.set(0, 3.25, -3.98);
  root.add(counter, shopBanner);

  // Back-wall retail stock shelving on left & right of clerk!
  const stockColors = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#f8fafc"];
  for (const bx of [-3.3, 3.3]) {
    for (let tier = 0; tier < 3; tier++) {
      const sh = createStylizedMesh(new THREE.BoxGeometry(2.1, 0.07, 0.44), woodMat, { outline: 0.003 });
      sh.position.set(bx, 1.25 + tier * 0.72, -3.85);
      root.add(sh);
      for (let i = 0; i < 3; i++) {
        const box = createStylizedMesh(
          new THREE.BoxGeometry(0.54, 0.32, 0.34),
          porcelainMat(stockColors[(tier + i + (bx > 0 ? 2 : 0)) % stockColors.length]),
          { outline: 0.003 }
        );
        box.position.set(bx - 0.64 + i * 0.64, 1.45 + tier * 0.72, -3.82);
        root.add(box);
      }
    }
  }

  // Friendly Store Clerk behind counter
  const clerk = buildWhatIfCharacter({
    skinColor: "#e8c4a6",
    outfitStyle: "student",
    outfitColor: "#c94c3e",
    pantsColor: "#2d3340",
    hairStyle: "bun",
    hairColor: "#4a362b",
    blush: true,
  });
  clerk.root.position.set(0.05, 0, -3.15);
  clerk.face.update({ expression: "happy" });
  root.add(clerk.root);

  // =========================================================================
  // 3. LEFT WALL: 3D OVER-EAR HEADPHONES DISPLAY WALL (Cleanly Forward!)
  // =========================================================================
  const audioWall = new THREE.Group();
  audioWall.position.set(-4.75, 0, -0.35);
  const aUnit = createStylizedMesh(new THREE.BoxGeometry(0.62, 2.85, 4.6), clayMat("#243147"), { outline: 0.005 });
  aUnit.position.y = 1.425;
  audioWall.add(aUnit);

  const hpColors = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981"];
  for (let tier = 0; tier < 2; tier++) {
    const shelf = createStylizedMesh(new THREE.BoxGeometry(0.52, 0.07, 4.3), woodMat, { outline: 0.003 });
    shelf.position.set(0.52, 1.05 + tier * 0.95, 0);
    audioWall.add(shelf);

    for (let i = 0; i < 4; i++) {
      const hp = new THREE.Group();
      hp.position.set(0.54, 1.09 + tier * 0.95, -1.52 + i * 1.02);
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 0.42, 10), chromeMat);
      stand.position.y = 0.21;
      const band = createStylizedMesh(
        new THREE.TorusGeometry(0.14, 0.026, 8, 18, Math.PI),
        porcelainMat(hpColors[(i + tier * 2) % hpColors.length]),
        { outline: 0.003 }
      );
      band.position.y = 0.34;
      band.rotation.y = Math.PI / 2;
      const cupL = createStylizedMesh(new THREE.CylinderGeometry(0.078, 0.078, 0.065, 12), clayMat("#1e293b"), { outline: 0.003 });
      cupL.rotation.x = Math.PI / 2;
      cupL.position.set(0, 0.30, -0.14);
      const cupR = cupL.clone();
      cupR.position.z = 0.14;
      hp.add(stand, band, cupL, cupR);
      audioWall.add(hp);
    }
  }
  const audioSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 0.48, 3.0),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("HEADPHONES", "TEST IN STORE", { bg: "#1d4ed8", fg: "#ffffff", accent: "#fde047" }),
    })
  );
  audioSign.position.set(0.35, 3.08, 0);
  audioWall.add(audioSign);
  root.add(audioWall);

  // =========================================================================
  // 4. RIGHT WALL: REAL 3D SNEAKER DISPLAY WALL + SHOEBOXES + BENCH + MIRROR!
  // =========================================================================
  const shoeWall = new THREE.Group();
  shoeWall.position.set(4.75, 0, -0.35);
  const sUnit = createStylizedMesh(new THREE.BoxGeometry(0.62, 2.95, 4.8), porcelainMat("#f7f4ee"), { outline: 0.005 });
  sUnit.position.y = 1.475;
  shoeWall.add(sUnit);

  const sneakerPalette: Array<[string, string]> = [
    ["#dc2626", "#ffffff"],
    ["#2563eb", "#fde047"],
    ["#16a34a", "#ffffff"],
    ["#f97316", "#1e293b"],
    ["#7c3aed", "#ffffff"],
  ];

  // Top 2 Illuminated Shelves: 10 REAL 3D SCULPTED SNEAKERS angled cleanly toward the aisle!
  for (let tier = 0; tier < 2; tier++) {
    const shelf = createStylizedMesh(new THREE.BoxGeometry(0.56, 0.07, 4.5), woodMat, { outline: 0.003 });
    shelf.position.set(-0.54, 1.48 + tier * 0.78, 0);
    shoeWall.add(shelf);

    for (let i = 0; i < 5; i++) {
      const [pCol, aCol] = sneakerPalette[(tier * 2 + i) % sneakerPalette.length];
      const sn = buildDisplaySneaker(pCol, aCol);
      sn.scale.setScalar(1.32);
      sn.position.set(-0.56, 1.52 + tier * 0.78, -1.78 + i * 0.89);
      sn.rotation.y = -Math.PI / 2 + 0.32; // classic sneaker-wall 3/4 showcase angle!
      shoeWall.add(sn);
    }
  }

  // Bottom Shelf: Stacked Colorful Shoeboxes underneath the display sneakers!
  const boxCols = ["#ef4444", "#2563eb", "#f97316", "#16a34a", "#8b5cf6"];
  const botShelf = createStylizedMesh(new THREE.BoxGeometry(0.58, 0.07, 4.5), woodMat, { outline: 0.003 });
  botShelf.position.set(-0.54, 0.68, 0);
  shoeWall.add(botShelf);
  for (let i = 0; i < 5; i++) {
    const sb = createStylizedMesh(
      new THREE.BoxGeometry(0.46, 0.24, 0.66),
      porcelainMat(boxCols[i % boxCols.length]),
      { outline: 0.003 }
    );
    sb.position.set(-0.52, 0.84, -1.75 + i * 0.87);
    shoeWall.add(sb);
  }

  const sneakerSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 0.48, 3.0),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("SNEAKERS", "ALL SIZES IN STOCK", { bg: "#dc2626", fg: "#ffffff", accent: "#fde047" }),
    })
  );
  sneakerSign.position.set(-0.35, 3.18, 0);
  shoeWall.add(sneakerSign);
  root.add(shoeWall);

  // Cushioned Try-On Bench + Leaning Fitting Mirror!
  const shoeBench = createStylizedMesh(new THREE.BoxGeometry(0.76, 0.44, 2.05), clayMat("#3b4a66"), { outline: 0.004 });
  shoeBench.position.set(2.55, 0.22, 0.35);
  root.add(shoeBench);

  const mirror = new THREE.Group();
  mirror.position.set(4.15, 0, 2.55);
  mirror.rotation.y = -0.65;
  const mFrame = createStylizedMesh(new THREE.BoxGeometry(0.76, 1.75, 0.08), darkWoodMat, { outline: 0.004 });
  mFrame.position.y = 0.88;
  const mGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 1.62),
    new THREE.MeshStandardMaterial({ color: "#dbeafe", roughness: 0.08, metalness: 0.85 })
  );
  mGlass.position.set(0, 0.88, 0.045);
  mirror.add(mFrame, mGlass);
  root.add(mirror);

  // =========================================================================
  // 5. CENTER PROMOTIONAL DISPLAY ISLAND + POTTED SHOP PLANT (Busy Retail Feel!)
  // =========================================================================
  const island = new THREE.Group();
  island.position.set(-2.15, 0, 1.25);
  const iTable = createStylizedMesh(new THREE.BoxGeometry(1.55, 0.78, 0.95), woodMat, { outline: 0.005 });
  iTable.position.y = 0.39;
  const iSn1 = buildDisplaySneaker("#2563eb", "#ffffff");
  iSn1.scale.setScalar(1.35);
  iSn1.position.set(-0.38, 0.78, 0.08);
  iSn1.rotation.y = 0.45;
  const iSn2 = buildDisplaySneaker("#f59e0b", "#1e293b");
  iSn2.scale.setScalar(1.35);
  iSn2.position.set(0.32, 0.78, -0.05);
  iSn2.rotation.y = -0.55;
  const saleStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.32, 0.05),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("NEW!", "$49 CASH", { bg: "#fef08a", fg: "#dc2626", accent: "#1e293b", border: "#dc2626" }),
    })
  );
  saleStand.position.set(0.0, 0.98, -0.32);
  island.add(iTable, iSn1, iSn2, saleStand);
  root.add(island);

  // Potted Shop Plant in front-left corner
  const pot = createStylizedMesh(new THREE.CylinderGeometry(0.26, 0.20, 0.48, 14), clayMat("#c26444"), { outline: 0.004 });
  pot.position.set(-4.15, 0.24, 2.75);
  const leaf = createStylizedMesh(new THREE.SphereGeometry(0.44, 14, 12), porcelainMat("#579e59"), { outline: 0.004 });
  leaf.position.set(-4.15, 0.78, 2.75);
  root.add(pot, leaf);

  const update = (t: number) => {
    clerk.head.rotation.y = Math.sin(t * 1.4) * 0.14;
    clerk.torso.position.y = Math.sin(t * 2.2) * 0.008;
  };

  return { root, update };
}
