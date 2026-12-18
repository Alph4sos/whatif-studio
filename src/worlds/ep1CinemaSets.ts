import * as THREE from "three";
import { buildWhatIfCharacter, WhatIfCharacterRig } from "../engine/character";
import { clayMat, createStylizedMesh, createWarmWoodTexture } from "../engine/materials";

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
 * High-contrast crisp WHITE card with bold BLACK text so the balance is 100% readable
 * with zero green glow washout or edge clipping!
 */
function makeBankPhoneTex(showBillion: boolean): THREE.CanvasTexture {
  return makeTex(512, 960, (ctx, w, h) => {
    ctx.fillStyle = "#f5f7fa";
    ctx.fillRect(0, 0, w, h);

    // Clean top navy app header
    ctx.fillStyle = "#182238";
    ctx.fillRect(0, 0, w, 138);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("NEXBANK", w / 2, 88);

    // White balance card with crisp border
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(28, 195, w - 56, 390);
    ctx.strokeStyle = showBillion ? "#169c56" : "#cbd5e1";
    ctx.lineWidth = 8;
    ctx.strokeRect(28, 195, w - 56, 390);

    ctx.fillStyle = "#525e75";
    ctx.font = "bold 28px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("CHECKING BALANCE", w / 2, 275);

    // Crisp jet-black bold digits sized cleanly inside margins!
    ctx.fillStyle = "#0f131c";
    ctx.font = showBillion ? "900 46px 'Arial Black', Arial, sans-serif" : "900 66px 'Arial Black', Arial, sans-serif";
    ctx.fillText(showBillion ? "$1,000,000,000" : "$16.42", w / 2, 395);

    ctx.fillStyle = showBillion ? "#138a4b" : "#c93b3b";
    ctx.font = "bold 26px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(showBillion ? "+$999,999,983.58 TODAY" : "LOW BALANCE", w / 2, 485);

    if (showBillion) {
      ctx.fillStyle = "#169c56";
      ctx.beginPath();
      ctx.arc(w / 2, 715, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 13;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(w / 2 - 24, 716);
      ctx.lineTo(w / 2 - 4, 738);
      ctx.lineTo(w / 2 + 28, 692);
      ctx.stroke();
    }
  });
}

function makeWhiteBadgeTex(label: string, main: string, accent = "#169c56"): THREE.CanvasTexture {
  return makeTex(640, 280, (ctx, w, h) => {
    ctx.fillStyle = "#f7f8fb";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 18;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Accent header strip
    ctx.fillStyle = accent;
    ctx.fillRect(18, 18, w - 36, 74);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(label, w / 2, 68);

    // Bold black text with generous margins
    ctx.fillStyle = "#11131a";
    const fontSize = main.length > 10 ? 54 : 84;
    ctx.font = `900 ${fontSize}px 'Arial Black', Arial, sans-serif`;
    ctx.fillText(main, w / 2, 198);
  });
}

function makeCheckeredFloorTex(): THREE.CanvasTexture {
  const t = makeTex(512, 512, (ctx, w, h) => {
    const s = w / 4;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#dfd7cc" : "#3a3642";
        ctx.fillRect(x * s, y * s, s, s);
      }
    }
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}

export interface Ep1CinemaSets {
  bedroom: THREE.Group;
  povPhone: THREE.Group;
  povScreenMesh: THREE.Mesh;
  texPhoneBefore: THREE.CanvasTexture;
  texPhoneBillion: THREE.CanvasTexture;
  quitBubble: THREE.Group;
  bedBillionHolo: THREE.Group;
  street: THREE.Group;
  neighbors: WhatIfCharacterRig[];
  streetBadges: THREE.Group[];
  diner: THREE.Group;
  kitchenDoor: THREE.Group;
  abandonedCap: THREE.Group;
}

/**
 * Helper: Builds a detailed 1-story bungalow OR 2-story suburban house with
 * porch pillars, shuttered multi-pane windows, chimney, garage (on 2-story), and trim!
 */
function buildDetailedHouse(opts: {
  stories: 1 | 2;
  wallCol: string;
  roofCol: string;
  trimCol?: string;
  doorCol?: string;
  outline?: number;
}): THREE.Group {
  const g = new THREE.Group();
  const out = opts.outline ?? 0.009;
  const wallMat = clayMat(opts.wallCol, { roughness: 0.84 });
  const roofMat = clayMat(opts.roofCol, { roughness: 0.78 });
  const trimMat = clayMat(opts.trimCol ?? "#f2efe9", { roughness: 0.7 });
  const glassMat = clayMat("#8cc0de", { roughness: 0.25 });
  const shutterMat = clayMat(opts.roofCol, { roughness: 0.75 });
  const doorMat = clayMat(opts.doorCol ?? "#7c4d32", { roughness: 0.72 });

  const addWindow = (x: number, y: number, z: number, w = 0.72, h = 0.82) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.add(createStylizedMesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.08), trimMat, { outline: out * 0.6 }));
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.10), glassMat);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.12), trimMat);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.12), trimMat);
    // Cute shutters
    const shL = createStylizedMesh(new THREE.BoxGeometry(0.18, h, 0.07), shutterMat, { outline: out * 0.5 });
    shL.position.x = -(w / 2 + 0.14);
    const shR = createStylizedMesh(new THREE.BoxGeometry(0.18, h, 0.07), shutterMat, { outline: out * 0.5 });
    shR.position.x = w / 2 + 0.14;
    wg.add(pane, barV, barH, shL, shR);
    g.add(wg);
  };

  if (opts.stories === 1) {
    // Cozy 1-story bungalow with front porch & pillars!
    const body = createStylizedMesh(new THREE.BoxGeometry(4.0, 2.4, 2.9), wallMat, { outline: out });
    body.position.y = 1.2;
    g.add(body);

    const roof = createStylizedMesh(new THREE.ConeGeometry(3.35, 1.55, 4), roofMat, { outline: out * 1.1 });
    roof.position.y = 3.16;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.06, 1, 0.84);
    g.add(roof);

    // Front porch deck + canopy + 2 pillars
    const porch = createStylizedMesh(new THREE.BoxGeometry(2.1, 0.22, 0.95), clayMat("#a8896c"), { outline: out * 0.7 });
    porch.position.set(-0.55, 0.11, 1.85);
    const canopy = createStylizedMesh(new THREE.BoxGeometry(2.2, 0.14, 1.05), roofMat, { outline: out * 0.7 });
    canopy.position.set(-0.55, 2.15, 1.85);
    g.add(porch, canopy);
    for (const px of [-1.45, 0.35]) {
      const pil = createStylizedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1.95, 8), trimMat, { outline: out * 0.5 });
      pil.position.set(px, 1.15, 2.22);
      g.add(pil);
    }

    // Front door + shuttered window
    const door = createStylizedMesh(new THREE.BoxGeometry(0.75, 1.55, 0.1), doorMat, { outline: out * 0.7 });
    door.position.set(-0.55, 0.96, 1.46);
    g.add(door);
    addWindow(1.05, 1.38, 1.46);

    // Chimney
    const chim = createStylizedMesh(new THREE.BoxGeometry(0.45, 1.1, 0.45), clayMat("#a65344"), { outline: out * 0.7 });
    chim.position.set(1.15, 3.35, -0.3);
    g.add(chim);
  } else {
    // 2-Story Suburban Home with garage, upper windows & chimney!
    const body = createStylizedMesh(new THREE.BoxGeometry(4.3, 4.3, 3.1), wallMat, { outline: out });
    body.position.y = 2.15;
    g.add(body);

    // Mid-level horizontal trim band
    const band = new THREE.Mesh(new THREE.BoxGeometry(4.38, 0.12, 3.18), trimMat);
    band.position.y = 2.25;
    g.add(band);

    // Steep 2-story pitched roof
    const roof = createStylizedMesh(new THREE.ConeGeometry(3.65, 1.85, 4), roofMat, { outline: out * 1.1 });
    roof.position.y = 5.2;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.06, 1, 0.84);
    g.add(roof);

    // Garage door (left lower) + front door (right lower)
    const garage = createStylizedMesh(new THREE.BoxGeometry(1.65, 1.55, 0.1), trimMat, { outline: out * 0.7 });
    garage.position.set(-1.05, 0.8, 1.56);
    g.add(garage);
    for (let i = 0; i < 3; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.03, 0.12), clayMat("#c4c0b8"));
      slat.position.set(-1.05, 0.45 + i * 0.38, 1.56);
      g.add(slat);
    }

    const door = createStylizedMesh(new THREE.BoxGeometry(0.76, 1.6, 0.1), doorMat, { outline: out * 0.7 });
    door.position.set(0.95, 0.82, 1.56);
    g.add(door);

    // Two upper-story shuttered windows
    addWindow(-1.05, 3.25, 1.56);
    addWindow(1.05, 3.25, 1.56);

    // Brick chimney
    const chim = createStylizedMesh(new THREE.BoxGeometry(0.5, 1.3, 0.5), clayMat("#9c4d3e"), { outline: out * 0.7 });
    chim.position.set(-1.25, 5.2, -0.35);
    g.add(chim);
  }

  return g;
}

export function buildEp1CinemaSets(): Ep1CinemaSets {
  const woodTex = createWarmWoodTexture("#d6ad84", "#be9268");
  woodTex.repeat.set(5, 5);
  const woodMat = clayMat("#ffffff", { map: woodTex, roughness: 0.72 });
  const wallLav = clayMat("#c2b6d6", { roughness: 0.85 });
  const wallPlum = clayMat("#8b7cb0", { roughness: 0.82 });

  // =========================================================================
  // 1. RICH COZY BEDROOM
  // =========================================================================
  const bedroom = new THREE.Group();
  const bFloor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), woodMat);
  bFloor.rotation.x = -Math.PI / 2;
  bFloor.receiveShadow = true;
  bedroom.add(bFloor);

  const rug = createStylizedMesh(new THREE.BoxGeometry(3.4, 0.03, 2.8), clayMat("#9c89ba", { roughness: 0.92 }), { outline: 0.004 });
  rug.position.set(-0.3, 0.015, -0.4);
  bedroom.add(rug);

  const bBack = new THREE.Mesh(new THREE.BoxGeometry(10, 4.6, 0.2), wallLav);
  bBack.position.set(0, 2.3, -3.2);
  const bBackLow = new THREE.Mesh(new THREE.BoxGeometry(10, 1.25, 0.22), wallPlum);
  bBackLow.position.set(0, 0.62, -3.2);
  const bLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 10), wallLav);
  bLeft.position.set(-3.6, 2.3, 0);
  const bRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 10), wallLav);
  bRight.position.set(3.6, 2.3, 0);
  bedroom.add(bBack, bBackLow, bLeft, bRight);

  // Glowing fairy lights strung along back wall
  const bulbMat = clayMat("#fff4cc", { emissive: "#ffd980", emissiveIntensity: 2.2 });
  for (let i = 0; i < 14; i++) {
    const p = i / 13;
    const bx = -3.0 + p * 6.0;
    const sag = Math.sin(p * Math.PI) * 0.35;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), bulbMat);
    bulb.position.set(bx, 3.15 - sag, -3.02);
    bedroom.add(bulb);
  }

  // Bed (front edge sits cleanly at z = -0.40, top of mattress at y = 0.68!)
  const bedFrame = createStylizedMesh(new THREE.BoxGeometry(2.1, 0.42, 2.5), clayMat("#b57a4a"), { outline: 0.006 });
  bedFrame.position.set(-0.85, 0.21, -1.65);
  const mattress = createStylizedMesh(new THREE.BoxGeometry(1.98, 0.28, 2.36), clayMat("#f2eee8"), { outline: 0.005 });
  mattress.position.set(-0.85, 0.52, -1.65);
  const blanket = createStylizedMesh(new THREE.BoxGeometry(2.02, 0.30, 1.65), clayMat("#5e87b8"), { outline: 0.005 });
  blanket.position.set(-0.85, 0.53, -1.25);
  const pillow = createStylizedMesh(new THREE.BoxGeometry(1.05, 0.22, 0.55), clayMat("#fff8ee"), { outline: 0.005 });
  pillow.position.set(-0.85, 0.78, -2.52);
  const headboard = createStylizedMesh(new THREE.BoxGeometry(2.18, 1.25, 0.14), clayMat("#9c6438"), { outline: 0.006 });
  headboard.position.set(-0.85, 0.72, -2.94);
  bedroom.add(bedFrame, mattress, blanket, pillow, headboard);

  // Nightstand + Warm Lamp
  const stand = createStylizedMesh(new THREE.BoxGeometry(0.78, 0.78, 0.68), clayMat("#b57a4a"), { outline: 0.005 });
  stand.position.set(0.82, 0.39, -2.58);
  const lampShade = createStylizedMesh(
    new THREE.ConeGeometry(0.24, 0.30, 16),
    clayMat("#fff0c4", { emissive: "#ffd57a", emissiveIntensity: 1.5 }),
    { outline: 0.004 }
  );
  lampShade.position.set(0.82, 1.12, -2.58);
  const bedLampLight = new THREE.PointLight(0xffcf78, 2.8, 6, 1.8);
  bedLampLight.position.set(0.82, 1.25, -2.35);
  bedroom.add(stand, lampShade, bedLampLight);

  // Study Desk + Monitor
  const desk = createStylizedMesh(new THREE.BoxGeometry(1.5, 0.08, 0.75), clayMat("#c78c5a"), { outline: 0.005 });
  desk.position.set(2.35, 0.85, -2.55);
  const mon = createStylizedMesh(new THREE.BoxGeometry(0.68, 0.44, 0.05), clayMat("#2c2f3b"), { outline: 0.005 });
  mon.position.set(2.35, 1.24, -2.72);
  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.36), clayMat("#8cc4ff", { emissive: "#5ba4f5", emissiveIntensity: 0.45 }));
  monScreen.position.set(2.35, 1.24, -2.69);
  bedroom.add(desk, mon, monScreen);

  const bDoor = createStylizedMesh(new THREE.BoxGeometry(0.1, 2.25, 1.05), clayMat("#7b62a8"), { outline: 0.006 });
  bDoor.position.set(3.48, 1.12, 0.4);
  bedroom.add(bDoor);

  // First-Person POV Smartphone (CRISP WHITE SCREEN + BLACK TEXT, NO GLARE WASHOUT!)
  const texPhoneBefore = makeBankPhoneTex(false);
  const texPhoneBillion = makeBankPhoneTex(true);
  const povPhone = new THREE.Group();
  const povCase = createStylizedMesh(new THREE.BoxGeometry(0.62, 1.14, 0.05), clayMat("#1b1e28", { roughness: 0.35 }), { outline: 0.005 });
  const povScreenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 1.04),
    clayMat("#ffffff", { map: texPhoneBefore, roughness: 0.55 })
  );
  povScreenMesh.position.z = 0.028;
  const thumbL = createStylizedMesh(new THREE.SphereGeometry(0.11, 14, 12), clayMat("#f5f3f7"), { outline: 0.005 });
  thumbL.position.set(-0.32, -0.22, 0.04);
  thumbL.scale.set(0.85, 1.25, 0.75);
  const thumbR = createStylizedMesh(new THREE.SphereGeometry(0.11, 14, 12), clayMat("#f5f3f7"), { outline: 0.005 });
  thumbR.position.set(0.32, -0.22, 0.04);
  thumbR.scale.set(0.85, 1.25, 0.75);
  povPhone.add(povCase, povScreenMesh, thumbL, thumbR);
  bedroom.add(povPhone);

  // Floating "I QUIT!" bubble (crisp white card + black text + gold accent)
  const quitBubble = new THREE.Group();
  quitBubble.add(
    createStylizedMesh(
      new THREE.BoxGeometry(1.18, 0.52, 0.05),
      clayMat("#ffffff", { map: makeWhiteBadgeTex("SENT TO BOSS", "I QUIT!", "#d98218"), roughness: 0.55 }),
      { outline: 0.006 }
    )
  );
  bedroom.add(quitBubble);

  // Floating "$1,000,000,000" bedroom hologram (CRISP WHITE + BLACK TEXT!)
  const bedBillionHolo = new THREE.Group();
  bedBillionHolo.add(
    createStylizedMesh(
      new THREE.BoxGeometry(1.68, 0.72, 0.05),
      clayMat("#ffffff", { map: makeWhiteBadgeTex("NEW BALANCE", "$1,000,000,000", "#169c56"), roughness: 0.55 }),
      { outline: 0.006 }
    )
  );
  bedroom.add(bedBillionHolo);

  // =========================================================================
  // 2. RICH, BUSY SUBURBAN NEIGHBORHOOD (Bungalows + 2-Story Homes + Background Row + Sky/Clouds!)
  // =========================================================================
  const street = new THREE.Group();

  // Warm grass lawns
  const sGrass = new THREE.Mesh(new THREE.PlaneGeometry(54, 40), clayMat("#64a65a", { roughness: 0.9 }));
  sGrass.rotation.x = -Math.PI / 2;
  sGrass.position.set(0, 0, -6);
  sGrass.receiveShadow = true;
  street.add(sGrass);

  const sWalk = new THREE.Mesh(new THREE.BoxGeometry(54, 0.08, 2.2), clayMat("#dbd6cc", { roughness: 0.85 }));
  sWalk.position.set(0, 0.04, 0.6);
  sWalk.receiveShadow = true;
  street.add(sWalk);

  const sRoad = new THREE.Mesh(new THREE.PlaneGeometry(54, 5.2), clayMat("#5c5f6e", { roughness: 0.9 }));
  sRoad.rotation.x = -Math.PI / 2;
  sRoad.position.set(0, 0.01, 4.3);
  street.add(sRoad);

  for (let i = -7; i <= 7; i++) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.14), clayMat("#f0cf5b"));
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(i * 2.6, 0.02, 4.3);
    street.add(dash);
  }

  // FOREGROUND MAIN STREET: Varied Bungalows & 2-Story Suburban Homes!
  const mainHouses: Array<{ x: number; stories: 1 | 2; wall: string; roof: string }> = [
    { x: -8.2, stories: 2, wall: "#e8c8b0", roof: "#784947" },
    { x: -2.6, stories: 1, wall: "#efe0c6", roof: "#964e44" },
    { x: 2.8, stories: 2, wall: "#c4d8e8", roof: "#4c566e" },
    { x: 8.4, stories: 1, wall: "#cde0c4", roof: "#6e5a47" },
  ];
  for (const mh of mainHouses) {
    const house = buildDetailedHouse({ stories: mh.stories, wallCol: mh.wall, roofCol: mh.roof });
    house.position.set(mh.x, 0, -4.6);
    street.add(house);

    // Cute mailbox + garden bush
    const mbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8), clayMat("#52505c"));
    mbPole.position.set(mh.x + 1.85, 0.48, -0.65);
    const mbBox = createStylizedMesh(new THREE.BoxGeometry(0.22, 0.22, 0.36), clayMat("#2e5f99"), { outline: 0.005 });
    mbBox.position.set(mh.x + 1.85, 0.98, -0.65);
    const bush = createStylizedMesh(new THREE.SphereGeometry(0.42, 12, 10), clayMat("#549e4c"), { outline: 0.006 });
    bush.position.set(mh.x - 1.75, 0.32, -2.55);
    bush.scale.set(1.25, 0.8, 0.9);
    street.add(mbPole, mbBox, bush);
  }

  // Wooden picket fence linking the yards along z = -4.2!
  const fenceMat = clayMat("#e8e2d8", { roughness: 0.8 });
  for (let fx = -11; fx <= 11; fx += 0.35) {
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.05), fenceMat);
    picket.position.set(fx, 0.42, -3.15);
    street.add(picket);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.08, 0.06), fenceMat);
  rail.position.set(0, 0.62, -3.15);
  street.add(rail);

  // SECOND DISTANT BACKGROUND ROW OF RANDOM HOUSES + ROLLING HILLS + CLOUDS (eliminates empty green void!)
  const bgHouses: Array<{ x: number; z: number; stories: 1 | 2; wall: string; roof: string }> = [
    { x: -11.5, z: -12.5, stories: 1, wall: "#d4c8c0", roof: "#6c5d6e" },
    { x: -5.8, z: -13.2, stories: 2, wall: "#c7d1de", roof: "#555d73" },
    { x: 0.2, z: -12.8, stories: 1, wall: "#dfd2be", roof: "#7d5852" },
    { x: 6.2, z: -13.5, stories: 2, wall: "#c8d6cc", roof: "#5b636e" },
    { x: 12.0, z: -12.6, stories: 1, wall: "#dfd0c5", roof: "#735a5a" },
  ];
  for (const bh of bgHouses) {
    const h = buildDetailedHouse({ stories: bh.stories, wallCol: bh.wall, roofCol: bh.roof, outline: 0.004 });
    h.position.set(bh.x, 0, bh.z);
    h.rotation.y = (bh.x % 2) * 0.08;
    street.add(h);
  }

  // Rolling distant green hills behind background houses
  for (const [hx, hz, r] of [[-12, -21, 9], [0, -23, 11], [13, -21, 9.5]]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), clayMat("#6ea868", { roughness: 0.95 }));
    hill.position.set(hx, -r * 0.62, hz);
    hill.scale.set(1.5, 0.65, 0.7);
    street.add(hill);
  }

  // Soft Puffy White Clouds in the Sky!
  const cloudMat = clayMat("#f7f9fc", { roughness: 0.95 });
  const addCloud = (cx: number, cy: number, cz: number, sc = 1.0) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(sc);
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 12), cloudMat);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), cloudMat);
    c2.position.set(-0.95, -0.15, 0);
    const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 10), cloudMat);
    c3.position.set(0.95, -0.2, 0);
    cg.add(c1, c2, c3);
    street.add(cg);
  };
  addCloud(-7.5, 9.5, -18, 1.3);
  addCloud(1.5, 10.8, -20, 1.5);
  addCloud(9.2, 9.2, -17, 1.2);

  // Trees & Streetlamps & Parked Cars
  for (const tx of [-10.8, -5.4, 0.0, 5.6, 11.0]) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.20, 1.4, 10), clayMat("#8a6042"));
    tr.position.set(tx, 0.7, -2.5);
    const c1 = createStylizedMesh(new THREE.SphereGeometry(0.85, 16, 14), clayMat("#6eb856"), { outline: 0.009 });
    c1.position.set(tx, 2.05, -2.5);
    street.add(tr, c1);
  }

  const addParkedCar = (x: number, col: string) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0, 2.85);
    const body = createStylizedMesh(new THREE.BoxGeometry(2.1, 0.52, 1.05), clayMat(col), { outline: 0.009 });
    body.position.y = 0.42;
    const top = createStylizedMesh(new THREE.BoxGeometry(1.15, 0.42, 0.92), clayMat("#d9ecf7"), { outline: 0.007 });
    top.position.set(-0.1, 0.85, 0);
    cg.add(body, top);
    street.add(cg);
  };
  addParkedCar(-4.2, "#e08e5a");
  addParkedCar(4.8, "#6a9ed4");

  // 4 Animated Celebrating Neighbors + Crisp White/Black "$1B" Badges (positioned cleanly above heads!)
  const neighbors: WhatIfCharacterRig[] = [];
  const streetBadges: THREE.Group[] = [];
  const nbSpecs: Array<{ x: number; z: number; skin: string; outfit: string; hair: "bun" | "none" }> = [
    { x: 2.3, z: -0.45, skin: "#e8c4a6", outfit: "#5ca37d", hair: "bun" },
    { x: -6.4, z: -0.9, skin: "#c8956e", outfit: "#d97a6c", hair: "none" },
    { x: 6.8, z: -0.8, skin: "#8a5a44", outfit: "#e0b354", hair: "bun" },
    { x: 0.2, z: -1.45, skin: "#f0d2bc", outfit: "#9b7ec4", hair: "none" },
  ];
  for (const ns of nbSpecs) {
    const nb = buildWhatIfCharacter({
      skinColor: ns.skin,
      outfitStyle: "student",
      outfitColor: ns.outfit,
      hairStyle: ns.hair,
      hairColor: "#3b323d",
      blush: true,
    });
    nb.root.position.set(ns.x, 0.08, ns.z);
    street.add(nb.root);
    neighbors.push(nb);

    const badge = new THREE.Group();
    badge.add(
      createStylizedMesh(
        new THREE.BoxGeometry(1.25, 0.54, 0.05),
        clayMat("#ffffff", { map: makeWhiteBadgeTex("BALANCE", "$1B", "#169c56"), roughness: 0.55 }),
        { outline: 0.006 }
      )
    );
    badge.position.set(ns.x, 2.65, ns.z + 0.25); // cleanly above head & clear of trees!
    street.add(badge);
    streetBadges.push(badge);
  }

  // =========================================================================
  // 3. DETAILED BURGER DINER (Real Doorway Opening = Zero Flicker! Warm Non-Glowing Counter!)
  // =========================================================================
  const diner = new THREE.Group();
  const dFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    clayMat("#ffffff", { map: makeCheckeredFloorTex(), roughness: 0.62 })
  );
  dFloor.rotation.x = -Math.PI / 2;
  dFloor.receiveShadow = true;
  diner.add(dFloor);

  // Back wall split cleanly around the kitchen doorway (x = 1.15 .. 2.35, y = 0 .. 2.38) -> ZERO WALL CLIPPING!
  const dinerWallMat = clayMat("#d9bea8", { roughness: 0.86 });
  const dBackL = new THREE.Mesh(new THREE.BoxGeometry(8.15, 5.2, 0.2), dinerWallMat);
  dBackL.position.set(-2.925, 2.6, -4.4);
  const dBackR = new THREE.Mesh(new THREE.BoxGeometry(4.65, 5.2, 0.2), dinerWallMat);
  dBackR.position.set(4.675, 2.6, -4.4);
  const dBackTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.82, 0.2), dinerWallMat);
  dBackTop.position.set(1.75, 3.79, -4.4);
  // Dark kitchen hallway behind the open doorway
  const kitchenHall = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.2), clayMat("#2e2933", { roughness: 0.95 }));
  kitchenHall.position.set(1.75, 1.5, -5.6);
  const dLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.2, 14), clayMat("#cfb29b", { roughness: 0.86 }));
  dLeft.position.set(-4.6, 2.6, 0);
  const dRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.2, 14), clayMat("#cfb29b", { roughness: 0.86 }));
  dRight.position.set(4.6, 2.6, 0);
  diner.add(dBackL, dBackR, dBackTop, kitchenHall, dLeft, dRight);

  // Service Counter with warm tactile beige-granite top (NO glowing white bloom!)
  const dCounter = createStylizedMesh(new THREE.BoxGeometry(6.4, 1.05, 1.0), clayMat("#b84035", { roughness: 0.78 }), { outline: 0.008 });
  dCounter.position.set(0, 0.52, -1.8);
  const dTop = createStylizedMesh(new THREE.BoxGeometry(6.55, 0.12, 1.12), clayMat("#cbb79e", { roughness: 0.84 }), { outline: 0.006 });
  dTop.position.set(0, 1.08, -1.8);
  diner.add(dCounter, dTop);

  const reg = createStylizedMesh(new THREE.BoxGeometry(0.55, 0.36, 0.42), clayMat("#3a3d47"), { outline: 0.006 });
  reg.position.set(-0.65, 1.32, -1.75);
  diner.add(reg);

  // Dropped Red Cashier Cap on the warm matte counter
  const abandonedCap = new THREE.Group();
  abandonedCap.position.set(0.32, 1.15, -1.68);
  const capDome = createStylizedMesh(
    new THREE.SphereGeometry(0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    clayMat("#d63a2f", { roughness: 0.78 }),
    { outline: 0.005 }
  );
  const capBrim = createStylizedMesh(new THREE.BoxGeometry(0.26, 0.028, 0.18), clayMat("#ad2b22", { roughness: 0.8 }), { outline: 0.004 });
  capBrim.position.set(0, 0.02, 0.18);
  abandonedCap.add(capDome, capBrim);
  abandonedCap.rotation.y = 0.45;
  diner.add(abandonedCap);

  // Swinging Kitchen Door mounted cleanly inside the doorway opening!
  const kitchenDoor = new THREE.Group();
  kitchenDoor.position.set(1.15, 0, -4.35);
  const kdPanel = createStylizedMesh(new THREE.BoxGeometry(1.16, 2.34, 0.07), clayMat("#8c5e3c", { roughness: 0.75 }), { outline: 0.006 });
  kdPanel.position.set(0.58, 1.17, 0);
  const kdWin = new THREE.Mesh(new THREE.CircleGeometry(0.21, 16), clayMat("#9cc0d1"));
  kdWin.position.set(0.58, 1.65, 0.045);
  kitchenDoor.add(kdPanel, kdWin);
  diner.add(kitchenDoor);

  // Red Diner Booths + Tables + Ketchup/Mustard Bottles
  const addBooth = (x: number, z: number) => {
    const bg = new THREE.Group();
    bg.position.set(x, 0, z);
    const tbl = createStylizedMesh(new THREE.BoxGeometry(1.25, 0.08, 0.85), clayMat("#d9cbb8", { roughness: 0.78 }), { outline: 0.006 });
    tbl.position.y = 0.78;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.78, 10), clayMat("#5e6270"));
    ped.position.y = 0.39;
    const seat1 = createStylizedMesh(new THREE.BoxGeometry(1.25, 0.92, 0.45), clayMat("#b84035"), { outline: 0.006 });
    seat1.position.set(0, 0.46, -0.72);
    const seat2 = createStylizedMesh(new THREE.BoxGeometry(1.25, 0.92, 0.45), clayMat("#b84035"), { outline: 0.006 });
    seat2.position.set(0, 0.46, 0.72);
    const ket = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.16, 8), clayMat("#d9362b"));
    ket.position.set(-0.18, 0.90, 0);
    const mus = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.16, 8), clayMat("#f0c435"));
    mus.position.set(-0.06, 0.90, 0.05);
    bg.add(tbl, ped, seat1, seat2, ket, mus);
    diner.add(bg);
  };
  addBooth(-3.35, 1.2);
  addBooth(-3.35, 3.6);
  addBooth(3.35, 1.2);
  addBooth(3.35, 3.6);

  // Hanging Warm Edison Pendant Lamps (soft cozy intensity -> zero counter glare!)
  for (const px of [-1.8, 0, 1.8]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 6), clayMat("#222028"));
    cord.position.set(px, 3.8, -1.8);
    const shade = createStylizedMesh(new THREE.ConeGeometry(0.24, 0.22, 16), clayMat("#2e2b36"), { outline: 0.005 });
    shade.position.set(px, 3.1, -1.8);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 10),
      clayMat("#fff2cc", { emissive: "#ffd578", emissiveIntensity: 1.6 })
    );
    bulb.position.set(px, 2.98, -1.8);
    diner.add(cord, shade, bulb);
  }
  const dinerWarm = new THREE.PointLight(0xffcf82, 2.2, 9, 1.8);
  dinerWarm.position.set(0, 2.75, -1.5);
  diner.add(dinerWarm);

  // Crisp Menu Board behind counter
  const dMenu = createStylizedMesh(
    new THREE.BoxGeometry(3.0, 1.2, 0.1),
    clayMat("#ffffff", { map: makeWhiteBadgeTex("BURGER BAR", "FRESH DAILY", "#c4453a"), roughness: 0.6 }),
    { outline: 0.008 }
  );
  dMenu.position.set(-0.4, 3.15, -4.22);
  diner.add(dMenu);

  return {
    bedroom,
    povPhone,
    povScreenMesh,
    texPhoneBefore,
    texPhoneBillion,
    quitBubble,
    bedBillionHolo,
    street,
    neighbors,
    streetBadges,
    diner,
    kitchenDoor,
    abandonedCap,
  };
}
