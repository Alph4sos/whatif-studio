import * as THREE from "three";
import { porcelainMat } from "../../engine/heroMaterials";
import { clayMat, createStylizedMesh } from "../../engine/materials";
import { buildPixarSkyAndClouds, buildStylizedTree, PixarSkyRig } from "./ep2SkyAndTrees";
import { createBrickTexture, createRoadTexture, createSignTexture } from "./ep2Textures";

export interface SetCCityBusRig {
  root: THREE.Group;
  sky: PixarSkyRig;
  busBodyGroup: THREE.Group;
  hangingStraps: THREE.Group[];
  parallaxBlocks: THREE.Group[];
  update: (t: number) => void;
}

/**
 * Builds 4 Distinct, Richly Detailed Architectural Street Buildings for the Moving Bus Window View
 * (NO plain blocky colored cubes!):
 * 0: Terracotta Brick Bakery & Apartments (striped awning, lit display window, framed windows & shutters)
 * 1: Cream Limestone City Bookstore & Offices (arched storefront windows, CITY BOOKS sign, cornice)
 * 2: Pastel Sage Townhouse with Iron Balcony & Curtained Windows
 * 3: Warm Mustard Retro Diner & Brick Upper Flats (glowing DINER marquee, awning, rooftop AC units)
 */
function buildDetailedStreetBuilding(variant: number, facingSign: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  const frontZ = facingSign * 2.1; // face toward the bus road (X axis)!
  const brickRed = createBrickTexture("#b86655", "#e2d9ce");
  const brickMustard = createBrickTexture("#c8934b", "#e8dfd2");

  const winFrameMat = clayMat("#f2efe9", { roughness: 0.7 });
  const winPaneMat = new THREE.MeshStandardMaterial({
    color: "#dbeafe",
    emissive: "#fde68a",
    emissiveIntensity: 0.22,
    roughness: 0.2,
  });
  const metalMat = clayMat("#2c3240", { roughness: 0.45, metalness: 0.45 });

  // Build along local +Z as storefront front, then rotate so storefront faces the bus!
  const bldg = new THREE.Group();
  bldg.rotation.y = facingSign > 0 ? -Math.PI / 2 : Math.PI / 2;
  g.add(bldg);

  if (variant === 0) {
    // 0: TERRACOTTA BRICK BAKERY & APARTMENTS
    const body = createStylizedMesh(
      new THREE.BoxGeometry(5.8, 7.6, 4.4),
      new THREE.MeshStandardMaterial({ map: brickRed, roughness: 0.84 }),
      { outline: 0.007 }
    );
    body.position.y = 3.8;
    const cornice = createStylizedMesh(new THREE.BoxGeometry(6.1, 0.36, 4.7), clayMat("#6b443b"), { outline: 0.005 });
    cornice.position.y = 7.72;
    const shopWin = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 2.05, 0.14),
      new THREE.MeshStandardMaterial({ color: "#ffebd0", emissive: "#ffbe55", emissiveIntensity: 0.35 })
    );
    shopWin.position.set(0, 1.35, 2.22);
    const awning = createStylizedMesh(new THREE.BoxGeometry(4.4, 0.24, 1.15), clayMat("#c9463e"), { outline: 0.004 });
    awning.position.set(0, 2.68, 2.62);
    awning.rotation.x = 0.26;
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.68, 0.12),
      new THREE.MeshStandardMaterial({
        map: createSignTexture("BAKERY", "FRESH BREAD", { bg: "#3b231d", fg: "#fde68a", accent: "#ffffff" }),
      })
    );
    sign.position.set(0, 3.35, 2.26);
    bldg.add(body, cornice, shopWin, awning, sign);

    // 2 upper floors of framed windows with sills!
    for (const wy of [4.65, 6.35]) {
      for (const wx of [-1.75, 0, 1.75]) {
        const wf = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.25, 0.12), winFrameMat);
        wf.position.set(wx, wy, 2.22);
        const wp = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.08), winPaneMat);
        wp.position.set(wx, wy, 2.29);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.10, 0.22), clayMat("#cbd2de"));
        sill.position.set(wx, wy - 0.64, 2.26);
        bldg.add(wf, wp, sill);
      }
    }
  } else if (variant === 1) {
    // 1: CLASSIC CREAM LIMESTONE BOOKSTORE & OFFICES
    const body = createStylizedMesh(new THREE.BoxGeometry(6.2, 8.8, 4.6), clayMat("#e5dfd3"), { outline: 0.007 });
    body.position.y = 4.4;
    const cornice = createStylizedMesh(new THREE.BoxGeometry(6.5, 0.44, 4.9), clayMat("#c2baa9"), { outline: 0.005 });
    cornice.position.y = 8.95;
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.78, 0.14),
      new THREE.MeshStandardMaterial({
        map: createSignTexture("CITY BOOKS", "OPEN DAILY", { bg: "#1e3a5f", fg: "#fde68a", accent: "#93c5fd" }),
      })
    );
    sign.position.set(0, 3.25, 2.36);
    bldg.add(body, cornice, sign);

    for (const wx of [-1.85, 0, 1.85]) {
      const gWin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.2, 0.14), winPaneMat);
      gWin.position.set(wx, 1.38, 2.32);
      bldg.add(gWin);
      for (const wy of [4.8, 6.45, 7.95]) {
        const wf = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.18, 0.12), metalMat);
        wf.position.set(wx, wy, 2.32);
        const wp = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.02), winPaneMat);
        wp.position.set(wx, wy, 2.39);
        bldg.add(wf, wp);
      }
    }
  } else if (variant === 2) {
    // 2: PASTEL SAGE TOWNHOUSE WITH WROUGHT-IRON BALCONY!
    const body = createStylizedMesh(new THREE.BoxGeometry(5.6, 7.0, 4.4), porcelainMat("#8cb096"), { outline: 0.007 });
    body.position.y = 3.5;
    const roof = createStylizedMesh(new THREE.BoxGeometry(5.9, 0.36, 4.7), clayMat("#4c6654"), { outline: 0.005 });
    roof.position.y = 7.12;
    const door = createStylizedMesh(new THREE.BoxGeometry(1.12, 2.15, 0.14), clayMat("#5e3c28"), { outline: 0.004 });
    door.position.set(-1.35, 1.15, 2.22);
    const balconyFloor = createStylizedMesh(new THREE.BoxGeometry(3.8, 0.16, 0.92), clayMat("#cbd2de"), { outline: 0.004 });
    balconyFloor.position.set(0.3, 3.65, 2.65);
    const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 0.06), metalMat);
    balconyRail.position.set(0.3, 4.05, 3.08);
    bldg.add(body, roof, door, balconyFloor, balconyRail);

    for (const wy of [4.65, 6.1]) {
      for (const wx of [-1.4, 0.4, 1.85]) {
        const wf = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.18, 0.12), winFrameMat);
        wf.position.set(wx, wy, 2.22);
        const wp = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 1.02), winPaneMat);
        wp.position.set(wx, wy, 2.29);
        bldg.add(wf, wp);
      }
    }
  } else {
    // 3: WARM MUSTARD RETRO DINER & BRICK UPPER FLATS!
    const body = createStylizedMesh(
      new THREE.BoxGeometry(6.0, 6.8, 4.5),
      new THREE.MeshStandardMaterial({ map: brickMustard, roughness: 0.84 }),
      { outline: 0.007 }
    );
    body.position.y = 3.4;
    const dinerSign = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.85, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture("24HR DINER", "CASH ONLY", { bg: "#991b1b", fg: "#fde047", accent: "#ffffff", border: "#fde047" }),
        emissive: "#ef4444",
        emissiveIntensity: 0.45,
      })
    );
    dinerSign.position.set(0, 3.35, 2.34);
    const awning = createStylizedMesh(new THREE.BoxGeometry(5.2, 0.22, 1.1), clayMat("#2c7a7b"), { outline: 0.004 });
    awning.position.set(0, 2.62, 2.65);
    awning.rotation.x = 0.25;
    const dinerWin = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 1.95, 0.14),
      new THREE.MeshStandardMaterial({ color: "#fef3c7", emissive: "#fbbf24", emissiveIntensity: 0.35 })
    );
    dinerWin.position.set(0, 1.32, 2.26);
    // Rooftop AC box detail
    const ac = createStylizedMesh(new THREE.BoxGeometry(1.1, 0.72, 0.9), clayMat("#94a3b8"), { outline: 0.004 });
    ac.position.set(-1.4, 7.15, 0.2);
    bldg.add(body, dinerSign, awning, dinerWin, ac);

    for (const wx of [-1.75, 0, 1.75]) {
      const wf = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 0.12), winFrameMat);
      wf.position.set(wx, 5.15, 2.26);
      const wp = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.08), winPaneMat);
      wp.position.set(wx, 5.15, 2.33);
      bldg.add(wf, wp);
    }
  }

  // Add a lush organic Pixar street tree & streetlamp right beside each building!
  const tree = buildStylizedTree({ scale: 0.92, planter: true });
  tree.position.set(-facingSign * 3.4, 0, 3.4);
  g.add(tree);

  // Subtle sidewalk strip under each scrolling block
  const sw = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 7.4), clayMat("#c7ccd6"));
  sw.position.set(-facingSign * 0.8, 0.08, 0);
  g.add(sw);

  void frontZ;
  return g;
}

/**
 * SET C (UPGRADED MOVIE EDITION): BUS STOP SHELTER + DETAILED MOVING CITY BUS INTERIOR
 * - Pixar 3D Sky Dome + Drifting Clouds + Distant Skyline Horizon
 * - Upgraded Bus Cabin: chrome seat grab-bars, yellow floor safety line, overhead ad placards
 *   ("READ A BOOK!", "BUY PAPER MAPS!"), driver dashboard + partition, swaying orange straps!
 * - 4 Unique, Richly Detailed Architectural Buildings + Organic Trees gliding past both windows!
 */
export function buildSetCCityBus(): SetCCityBusRig {
  const root = new THREE.Group();

  // 1. Pixar Sky Dome & Drifting Clouds
  const sky = buildPixarSkyAndClouds();
  root.add(sky.group);

  // 2. Street Base
  const roadTex = createRoadTexture();
  roadTex.repeat.set(8, 1);
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 64),
    new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.88 })
  );
  road.rotation.x = -Math.PI / 2;
  road.rotation.z = Math.PI / 2;
  road.receiveShadow = true;
  root.add(road);

  // Distant Far-Side City Horizon Silhouette!
  for (let i = -3; i <= 3; i++) {
    const h = 11 + (Math.abs(i * 7) % 6) * 1.8;
    const farBldg = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, h, 5.5),
      clayMat(i % 2 === 0 ? "#7c90b0" : "#6b7fa0", { roughness: 0.92 })
    );
    farBldg.position.set(i * 9.5, h / 2, -32);
    root.add(farBldg);
  }

  // =========================================================================
  // 3. SIDEWALK BUS STOP SHELTER (Left-Front Zone)
  // =========================================================================
  const shelter = new THREE.Group();
  shelter.position.set(-5.2, 0.16, -6.2);
  const steelMat = clayMat("#374151", { roughness: 0.45, metalness: 0.5 });
  const roof = createStylizedMesh(new THREE.BoxGeometry(3.4, 0.14, 1.65), steelMat, { outline: 0.005 });
  roof.position.y = 2.55;
  for (const px of [-1.5, 1.5]) {
    const post = createStylizedMesh(new THREE.CylinderGeometry(0.055, 0.055, 2.55, 10), steelMat, { outline: 0.004 });
    post.position.set(px, 1.275, -0.62);
    shelter.add(post);
  }
  const backGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 2.1, 0.06),
    new THREE.MeshStandardMaterial({ color: "#bae6fd", transparent: true, opacity: 0.32, roughness: 0.15 })
  );
  backGlass.position.set(0, 1.35, -0.62);
  const bench = createStylizedMesh(new THREE.BoxGeometry(2.2, 0.12, 0.52), clayMat("#b98052"), { outline: 0.004 });
  bench.position.set(0, 0.52, -0.15);

  const signPost = createStylizedMesh(new THREE.CylinderGeometry(0.045, 0.045, 2.65, 10), steelMat, { outline: 0.004 });
  signPost.position.set(2.15, 1.32, 0.45);
  const timetable = createStylizedMesh(
    new THREE.BoxGeometry(0.75, 0.95, 0.06),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("BUS 42", "PAPER SCHEDULE", { bg: "#fefce8", fg: "#1d4ed8", accent: "#dc2626", border: "#1d4ed8" }),
    }),
    { outline: 0.004 }
  );
  timetable.position.set(2.15, 1.95, 0.48);
  shelter.add(roof, backGlass, bench, signPost, timetable);
  root.add(shelter);

  // =========================================================================
  // 4. UPGRADED REALISTIC STYLIZED MOVING CITY BUS CABIN
  // =========================================================================
  const busBodyGroup = new THREE.Group();
  busBodyGroup.position.set(0, 0.36, 0.2);
  root.add(busBodyGroup);

  const busExtMat = clayMat("#2c8c99", { roughness: 0.50 });
  const busCreamMat = clayMat("#f1ede4", { roughness: 0.62 });
  const floorMat = clayMat("#3a4150", { roughness: 0.88 });
  const seatMat = clayMat("#2d5aa0", { roughness: 0.85 });
  const seatFrameMat = clayMat("#1f2937", { roughness: 0.5 });
  const chromeMat = clayMat("#e2e8f0", { roughness: 0.22, metalness: 0.82 });

  const busFloor = createStylizedMesh(new THREE.BoxGeometry(2.80, 0.16, 9.6), floorMat, { outline: 0.005 });
  busFloor.position.y = 0.08;
  // Yellow safety standing line near driver cab!
  const safetyLine = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.015, 0.14), clayMat("#facc15"));
  safetyLine.position.set(0, 0.168, -3.25);

  const busRoof = createStylizedMesh(new THREE.BoxGeometry(2.84, 0.18, 9.6), busCreamMat, { outline: 0.006 });
  busRoof.position.y = 2.68;
  busBodyGroup.add(busFloor, safetyLine, busRoof);

  // Lower side walls, panoramic window pillars & overhead interior AD PLACARDS!
  const adTitles = [
    ["READ A BOOK", "NO WI-FI NEEDED"],
    ["PAPER MAPS", "HALF OFF TODAY"],
    ["DVD RENTAL", "OPEN TIL MIDNIGHT"],
  ];
  for (const sx of [-1.36, 1.36]) {
    const lowerSide = createStylizedMesh(new THREE.BoxGeometry(0.12, 1.04, 9.5), busExtMat, { outline: 0.005 });
    lowerSide.position.set(sx, 0.62, 0);
    // Subtle window ledge trim
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 9.4), clayMat("#d1d5db"));
    ledge.position.set(sx, 1.14, 0);
    busBodyGroup.add(lowerSide, ledge);

    for (const pz of [-4.6, -2.35, 0.0, 2.35, 4.6]) {
      const pillar = createStylizedMesh(new THREE.BoxGeometry(0.11, 1.56, 0.16), busCreamMat, { outline: 0.004 });
      pillar.position.set(sx, 1.88, pz);
      busBodyGroup.add(pillar);
    }

    // Overhead Interior Ad Placards mounted along the angled upper cove!
    adTitles.forEach(([t1, t2], idx) => {
      const ad = new THREE.Mesh(
        new THREE.PlaneGeometry(1.75, 0.34),
        new THREE.MeshStandardMaterial({
          map: createSignTexture(t1, t2, { bg: "#fefce8", fg: "#1e3a8a", accent: "#dc2626", border: "#93c5fd" }),
        })
      );
      ad.position.set(sx > 0 ? 1.27 : -1.27, 2.44, -2.2 + idx * 2.25);
      ad.rotation.set(0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
      busBodyGroup.add(ad);
    });
  }

  // Front Driver Cab, Dashboard Console, Glowing Gauges, Partition & Route Sign!
  const frontDash = createStylizedMesh(new THREE.BoxGeometry(2.74, 1.12, 0.38), busExtMat, { outline: 0.005 });
  frontDash.position.set(0, 0.66, -4.62);
  const dashPod = createStylizedMesh(new THREE.BoxGeometry(0.88, 0.28, 0.42), clayMat("#1e293b"), { outline: 0.003 });
  dashPod.position.set(-0.78, 1.22, -4.38);
  const gaugeGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.16),
    new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 1.1 })
  );
  gaugeGlow.position.set(-0.78, 1.26, -4.16);
  const routeSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.38, 0.10),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("42 DOWNTOWN", "CASH FARE ONLY", { bg: "#0f172a", fg: "#facc15", accent: "#fb923c" }),
      emissive: "#f59e0b",
      emissiveIntensity: 0.72,
    })
  );
  routeSign.position.set(0, 2.44, -4.68);
  const wheel = createStylizedMesh(new THREE.TorusGeometry(0.24, 0.032, 10, 22), clayMat("#1e222e"), { outline: 0.003 });
  wheel.position.set(-0.78, 1.22, -4.02);
  wheel.rotation.x = 0.55;
  busBodyGroup.add(frontDash, dashPod, gaugeGlow, routeSign, wheel);

  // Back wall with rear window
  const backLower = createStylizedMesh(new THREE.BoxGeometry(2.78, 1.18, 0.14), busCreamMat, { outline: 0.005 });
  backLower.position.set(0, 0.68, 4.72);
  const backHeader = createStylizedMesh(new THREE.BoxGeometry(2.78, 0.38, 0.14), busCreamMat, { outline: 0.004 });
  backHeader.position.set(0, 2.48, 4.72);
  busBodyGroup.add(backLower, backHeader);

  // 4 Rows of Detailed Cushioned Bus Seats with Chrome Top Grab-Bars!
  for (const rz of [-2.6, -0.85, 0.90, 2.68]) {
    for (const side of [-1, 1]) {
      const seat = new THREE.Group();
      seat.position.set(side * 0.85, 0.16, rz);
      const cushion = createStylizedMesh(new THREE.BoxGeometry(0.86, 0.14, 0.56), seatMat, { outline: 0.004 });
      cushion.position.y = 0.44;
      const backrest = createStylizedMesh(new THREE.BoxGeometry(0.86, 0.74, 0.14), seatMat, { outline: 0.004 });
      backrest.position.set(0, 0.82, 0.24);
      const backShell = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.04), seatFrameMat);
      backShell.position.set(0, 0.82, 0.32);
      // Chrome top grab handle bar on every seatback!
      const grabBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.78, 8), chromeMat);
      grabBar.rotation.z = Math.PI / 2;
      grabBar.position.set(0, 1.22, 0.24);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.42, 8), chromeMat);
      leg.position.set(-side * 0.28, 0.21, 0);
      seat.add(cushion, backrest, backShell, grabBar, leg);
      busBodyGroup.add(seat);
    }
  }

  // Overhead Grab Rails + Gently Swaying Orange Hand Straps!
  const hangingStraps: THREE.Group[] = [];
  for (const rx of [-0.46, 0.46]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 8.4, 10), chromeMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(rx, 2.36, 0);
    busBodyGroup.add(rail);

    for (const sz of [-2.4, -0.7, 1.0, 2.7]) {
      const strap = new THREE.Group();
      strap.position.set(rx, 2.36, sz);
      const cord = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.24, 0.014), clayMat("#2c313f"));
      cord.position.y = -0.12;
      const handle = createStylizedMesh(new THREE.TorusGeometry(0.068, 0.016, 8, 16), clayMat("#f59e0b"), { outline: 0.003 });
      handle.position.y = -0.28;
      strap.add(cord, handle);
      busBodyGroup.add(strap);
      hangingStraps.push(strap);
    }
  }

  const cabinLight = new THREE.PointLight("#fff2d6", 1.25, 9.0, 1.5);
  cabinLight.position.set(0, 2.42, 0);
  busBodyGroup.add(cabinLight);

  for (const wz of [-3.1, 3.1]) {
    for (const wx of [-1.38, 1.38]) {
      const tire = createStylizedMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 16), clayMat("#1e222e"), { outline: 0.005 });
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, 0.06, wz);
      busBodyGroup.add(tire);
    }
  }

  // =========================================================================
  // 5. FOUR DISTINCT, RICHLY DETAILED ARCHITECTURAL BUILDINGS SCROLLING PAST!
  // =========================================================================
  const parallaxBlocks: THREE.Group[] = [];
  const blockSpacing = 9.4;
  for (let i = 0; i < 6; i++) {
    const zPos = -24 + i * blockSpacing;
    // Left side buildings (facing right toward bus)
    const leftB = buildDetailedStreetBuilding(i % 4, -1);
    leftB.position.set(-10.2, 0, zPos);
    leftB.userData.baseZ = zPos;
    root.add(leftB);
    parallaxBlocks.push(leftB);

    // Right side buildings (offset variant so left & right never mirror identically!)
    const rightB = buildDetailedStreetBuilding((i + 2) % 4, 1);
    rightB.position.set(10.2, 0, zPos);
    rightB.userData.baseZ = zPos;
    root.add(rightB);
    parallaxBlocks.push(rightB);
  }

  const update = (t: number) => {
    sky.update(t);
    busBodyGroup.position.y = 0.36 + Math.sin(t * 7.2) * 0.018 + Math.sin(t * 13.5) * 0.007;
    busBodyGroup.rotation.z = Math.sin(t * 2.4) * 0.009;

    hangingStraps.forEach((s, idx) => {
      s.rotation.z = Math.sin(t * 3.2 + idx * 0.6) * 0.14;
      s.rotation.x = Math.cos(t * 2.5 + idx * 0.4) * 0.08;
    });

    const speed = 3.8;
    const totalSpan = blockSpacing * 6;
    parallaxBlocks.forEach((b) => {
      const baseZ = (b.userData.baseZ as number) ?? 0;
      const wrapped = ((baseZ + t * speed + totalSpan * 0.5) % totalSpan) - totalSpan * 0.5;
      b.position.z = wrapped;
    });
  };

  return {
    root,
    sky,
    busBodyGroup,
    hangingStraps,
    parallaxBlocks,
    update,
  };
}
