import * as THREE from "three";
import { porcelainMat } from "../../engine/heroMaterials";
import { clayMat, createStylizedMesh } from "../../engine/materials";
import { createBrickTexture, createHardwoodTexture, createSignTexture } from "./ep2Textures";

export type SetDMood = "golden_sunset" | "starry_night";

export interface SetDRooftopRig {
  root: THREE.Group;
  fairyBulbMat: THREE.MeshStandardMaterial;
  rooftopLights: THREE.PointLight[];
  moonGroup: THREE.Group;
  starPoints: THREE.Points;
  setMood: (mood: SetDMood) => void;
  update: (t: number) => void;
}

/**
 * SET D: GOLDEN-HOUR NEIGHBORHOOD & STARRY ROOFTOP TERRACE (Act 3 Emotional Climax!)
 *
 * Designed for a breathtaking One-Camera Drone Crane:
 * Starts low over cozy lit neighborhood houses & bookstore -> glides smoothly up
 * onto the warm fairy-lit rooftop terrace overlooking a glowing skyline & starry sky!
 */
export function buildSetDRooftop(): SetDRooftopRig {
  const root = new THREE.Group();

  const deckTex = createHardwoodTexture("#8c5e3c", "#6e462a", "#4a2d18");
  const brickTex = createBrickTexture("#8f564c", "#c8bdb4");

  // =========================================================================
  // 1. MAIN ROOFTOP TERRACE DECK & BRICK PARAPET RAILING (Y = 0)
  // =========================================================================
  const deck = createStylizedMesh(
    new THREE.BoxGeometry(9.2, 0.36, 7.8),
    new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.78 }),
    { outline: 0.006 }
  );
  deck.position.set(0, -0.18, 0);
  root.add(deck);

  // Brick building shaft beneath terrace (visible during low drone crane!)
  const bldgShaft = createStylizedMesh(
    new THREE.BoxGeometry(9.0, 5.4, 7.6),
    new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.86 }),
    { outline: 0.008 }
  );
  bldgShaft.position.set(0, -3.06, 0);
  root.add(bldgShaft);

  // Low brick parapet wall + stone coping around back & sides
  const copingMat = clayMat("#c7c2be", { roughness: 0.76 });
  const addParapet = (x: number, z: number, w: number, d: number) => {
    const pTex = createBrickTexture("#8f564c", "#c8bdb4");
    pTex.repeat.set(Math.max(1, Math.round(Math.max(w, d) * 0.7)), 1);
    const wall = createStylizedMesh(
      new THREE.BoxGeometry(w, 0.92, d),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.84 }),
      { outline: 0.005 }
    );
    wall.position.set(x, 0.46, z);
    const cap = createStylizedMesh(new THREE.BoxGeometry(w + 0.08, 0.12, d + 0.08), copingMat, { outline: 0.004 });
    cap.position.set(x, 0.96, z);
    root.add(wall, cap);
  };
  addParapet(0, -3.72, 9.2, 0.34);     // Back parapet overlooking skyline!
  addParapet(-4.42, 0, 0.34, 7.8);     // Left parapet
  addParapet(4.42, 0, 0.34, 7.8);      // Right parapet

  // Wooden string-light corner posts
  const postMat = clayMat("#5e402c");
  const posts: Array<[number, number]> = [
    [-4.15, -3.45],
    [4.15, -3.45],
    [-4.15, 2.85],
    [4.15, 2.85],
  ];
  for (const [px, pz] of posts) {
    const p = createStylizedMesh(new THREE.CylinderGeometry(0.065, 0.075, 2.85, 10), postMat, { outline: 0.004 });
    p.position.set(px, 1.425, pz);
    root.add(p);
  }

  // =========================================================================
  // 2. WARM GLOWING FAIRY-LIGHT STRINGS (Signature Creamy Bokeh!)
  // =========================================================================
  const wireMat = new THREE.MeshBasicMaterial({ color: "#3d3147" });
  const fairyBulbMat = new THREE.MeshStandardMaterial({
    color: "#fff0bf",
    emissive: "#ffb845",
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  const addStrand = (a: THREE.Vector3, b: THREE.Vector3, sag: number, count: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const p = new THREE.Vector3().lerpVectors(a, b, u);
      p.y -= Math.sin(u * Math.PI) * sag;
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.009, 6, false), wireMat);
    root.add(wire);

    for (let i = 1; i < count; i++) {
      const p = curve.getPoint(i / count);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), fairyBulbMat);
      bulb.position.set(p.x, p.y - 0.04, p.z);
      root.add(bulb);
    }
  };
  addStrand(new THREE.Vector3(-4.15, 2.75, -3.45), new THREE.Vector3(4.15, 2.75, -3.45), 0.58, 12);
  addStrand(new THREE.Vector3(-4.15, 2.75, -3.45), new THREE.Vector3(4.15, 2.75, 2.85), 0.65, 11);
  addStrand(new THREE.Vector3(4.15, 2.75, -3.45), new THREE.Vector3(-4.15, 2.75, 2.85), 0.65, 11);

  const rooftopLights: THREE.PointLight[] = [];
  for (const [lx, ly, lz] of [[-1.6, 2.15, -1.2], [1.8, 2.15, -0.8]]) {
    const pt = new THREE.PointLight("#ffbd66", 1.8, 9.5, 1.6);
    pt.position.set(lx, ly, lz);
    root.add(pt);
    rooftopLights.push(pt);
  }

  // =========================================================================
  // 3. COZY ROOFTOP FURNITURE (Wooden Table, Mugs, Lantern, Bench & Plants)
  // =========================================================================
  const table = new THREE.Group();
  table.position.set(-1.65, 0, -0.95);
  const tTop = createStylizedMesh(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 20), clayMat("#a87046"), { outline: 0.005 });
  tTop.position.y = 0.76;
  const tLeg = createStylizedMesh(new THREE.CylinderGeometry(0.08, 0.14, 0.76, 12), clayMat("#5e3e29"), { outline: 0.004 });
  tLeg.position.y = 0.38;
  // Two cozy mugs + glowing table lantern!
  const mug1 = createStylizedMesh(new THREE.CylinderGeometry(0.065, 0.058, 0.12, 12), porcelainMat("#f4ede4"), { outline: 0.003 });
  mug1.position.set(-0.26, 0.86, 0.12);
  const mug2 = createStylizedMesh(new THREE.CylinderGeometry(0.065, 0.058, 0.12, 12), porcelainMat("#d97757"), { outline: 0.003 });
  mug2.position.set(0.24, 0.86, -0.10);
  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.095, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: "#ffe599", emissive: "#ffaa33", emissiveIntensity: 1.8 })
  );
  lantern.position.set(0, 0.91, 0);
  table.add(tTop, tLeg, mug1, mug2, lantern);
  root.add(table);

  // Wooden terrace bench facing the skyline
  const bench = new THREE.Group();
  bench.position.set(2.05, 0, -1.65);
  bench.rotation.y = -0.35;
  const bSeat = createStylizedMesh(new THREE.BoxGeometry(1.65, 0.10, 0.56), clayMat("#a87046"), { outline: 0.004 });
  bSeat.position.y = 0.46;
  const bBack = createStylizedMesh(new THREE.BoxGeometry(1.65, 0.48, 0.10), clayMat("#a87046"), { outline: 0.004 });
  bBack.position.set(0, 0.74, 0.24);
  for (const bx of [-0.68, 0.68]) {
    const leg = createStylizedMesh(new THREE.BoxGeometry(0.09, 0.46, 0.50), clayMat("#4b352a"), { outline: 0.003 });
    leg.position.set(bx, 0.23, 0);
    bench.add(leg);
  }
  bench.add(bSeat, bBack);
  root.add(bench);

  // Potted terracotta rooftop plants
  for (const [px, pz] of [[-3.75, -3.0], [3.65, -3.05], [-3.75, 1.45]]) {
    const pot = createStylizedMesh(new THREE.CylinderGeometry(0.28, 0.20, 0.44, 14), clayMat("#c26444"), { outline: 0.005 });
    pot.position.set(px, 0.22, pz);
    const bush = createStylizedMesh(new THREE.SphereGeometry(0.38, 14, 12), porcelainMat("#579e59"), { outline: 0.004 });
    bush.position.set(px, 0.68, pz);
    root.add(pot, bush);
  }

  // =========================================================================
  // 4. NEIGHBORHOOD BUILDINGS, BOOKSTORE & DISTANT GLOWING SKYLINE BELOW
  // =========================================================================
  const neighborGroup = new THREE.Group();
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: "#ffe8a6",
    emissive: "#ffb347",
    emissiveIntensity: 1.25,
    roughness: 0.3,
  });

  // Cozy neighboring bookstore building to the left-back
  const bookstore = new THREE.Group();
  bookstore.position.set(-10.8, -5.8, -6.5);
  const bsBody = createStylizedMesh(new THREE.BoxGeometry(6.4, 7.2, 5.5), clayMat("#6e5268"), { outline: 0.008 });
  bsBody.position.y = 3.6;
  const bsSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.82, 0.14),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("BOOKSTORE", "OPEN LATE", { bg: "#2e1f2e", fg: "#fde68a", accent: "#fda4af" }),
      emissive: "#f59e0b",
      emissiveIntensity: 0.75,
    })
  );
  bsSign.position.set(0, 5.8, 2.82);
  bookstore.add(bsBody, bsSign);
  for (const wy of [2.2, 4.1]) {
    for (const wx of [-1.6, 0, 1.6]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.12), winGlowMat);
      w.position.set(wx, wy, 2.76);
      bookstore.add(w);
    }
  }
  neighborGroup.add(bookstore);

  // Distant Panoramic City Skyline Silhouette!
  const skySpecs: Array<[number, number, number, number]> = [
    [-16, 12, 3.6, -20],
    [-11, 15, 3.2, -22],
    [-6, 11, 3.8, -19],
    [-1.5, 17, 3.5, -24],
    [3.5, 13, 3.4, -21],
    [8.5, 16, 3.8, -23],
    [14, 11, 3.5, -20],
  ];
  skySpecs.forEach(([sx, sh, sw, sz], idx) => {
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(sw, sh, 3.2),
      new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? "#242842" : "#1d2138", roughness: 0.9 })
    );
    tower.position.set(sx, sh / 2 - 7.5, sz);
    neighborGroup.add(tower);

    // Warm lit apartment window dots on skyline
    for (let r = 0; r < 5; r++) {
      for (let c = -1; c <= 1; c++) {
        if ((r + c + idx) % 2 === 0) {
          const dot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.08), winGlowMat);
          dot.position.set(sx + c * 0.92, -1.5 + r * 1.45, sz + 1.62);
          neighborGroup.add(dot);
        }
      }
    }
  });
  root.add(neighborGroup);

  // =========================================================================
  // 5. GLOWING MOON & TWINKLING STARFIELD DOME
  // =========================================================================
  const moonGroup = new THREE.Group();
  moonGroup.position.set(7.5, 8.2, -24);
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 24, 20),
    new THREE.MeshStandardMaterial({
      color: "#fff8db",
      emissive: "#ffeaa3",
      emissiveIntensity: 1.4,
      roughness: 0.5,
    })
  );
  moonGroup.add(moonMesh);
  root.add(moonGroup);

  const starCount = 420;
  const starArr = new Float32Array(starCount * 3);
  let seed = 7071;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < starCount; i++) {
    const theta = rand() * Math.PI * 2;
    const elev = 0.08 + rand() * 0.72;
    const dist = 28 + rand() * 14;
    starArr[i * 3] = Math.cos(theta) * Math.cos(elev) * dist;
    starArr[i * 3 + 1] = Math.sin(elev) * dist + 1.0;
    starArr[i * 3 + 2] = Math.sin(theta) * Math.cos(elev) * dist;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starArr, 3));
  const starMat = new THREE.PointsMaterial({ color: "#f8fbff", size: 0.18, transparent: true, opacity: 0.9 });
  const starPoints = new THREE.Points(starGeo, starMat);
  root.add(starPoints);

  const setMood = (mood: SetDMood) => {
    const isNight = mood === "starry_night";
    moonGroup.visible = isNight;
    starPoints.visible = isNight;
    fairyBulbMat.emissiveIntensity = isNight ? 2.4 : 1.45;
    rooftopLights.forEach((l) => (l.intensity = isNight ? 2.1 : 1.0));
  };

  setMood("starry_night");

  const update = (t: number) => {
    fairyBulbMat.emissiveIntensity = (moonGroup.visible ? 2.2 : 1.35) + Math.sin(t * 2.2) * 0.18;
  };

  return {
    root,
    fairyBulbMat,
    rooftopLights,
    moonGroup,
    starPoints,
    setMood,
    update,
  };
}
