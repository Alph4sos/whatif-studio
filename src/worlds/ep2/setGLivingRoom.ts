import * as THREE from "three";
import { buildWhatIfCharacter } from "../../engine/character";
import { porcelainMat } from "../../engine/heroMaterials";
import { clayMat, createStylizedMesh } from "../../engine/materials";
import { createHardwoodTexture, createSignTexture } from "./ep2Textures";

export interface SetGLivingRoomRig {
  root: THREE.Group;
  update: (t: number) => void;
}

/**
 * Draws a charming illustrated photograph of our Royal-Blue Hoodie Hero & world
 * onto a CanvasTexture — used for BOTH the framed living-room wall portrait
 * AND the physical printed photos fanned out across the coffee table photo album!
 */
function createIllustratedPhotoTexture(
  sceneKind: "hero_portrait" | "sunset_skyline" | "friends_selfie" | "rooftop_night" | "pizza_party"
): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;

  // White Polaroid/print border
  ctx.fillStyle = "#faf8f4";
  ctx.fillRect(0, 0, w, h);
  const pad = 20;
  const iw = w - pad * 2;
  const ih = h - pad * 2 - 22;

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, iw, ih);
  ctx.clip();

  if (sceneKind === "hero_portrait") {
    // Warm golden-plum bokeh portrait of our Royal-Blue Hoodie Hero!
    const bg = ctx.createLinearGradient(0, pad, 0, pad + ih);
    bg.addColorStop(0, "#3a2954");
    bg.addColorStop(1, "#6b4875");
    ctx.fillStyle = bg;
    ctx.fillRect(pad, pad, iw, ih);
    // Bokeh circles
    for (const [bx, by, br] of [[95, 95, 22], [410, 110, 28], [130, 240, 18], [385, 235, 20], [260, 75, 16]]) {
      ctx.fillStyle = "rgba(255, 214, 130, 0.35)";
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    // Royal-Blue Hoodie shoulders & zipper
    ctx.fillStyle = "#2b70e4";
    ctx.beginPath();
    ctx.roundRect(166, 238, 180, 130, 42);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(250, 250, 12, 110);
    // Neck
    ctx.fillStyle = "#26252c";
    ctx.fillRect(246, 205, 20, 45);
    // Porcelain Sphere Head
    ctx.fillStyle = "#f3efe8";
    ctx.beginPath();
    ctx.arc(256, 152, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#221d26";
    ctx.lineWidth = 4;
    ctx.stroke();
    // Expressive eyes & happy smirk
    ctx.fillStyle = "#221d26";
    ctx.beginPath();
    ctx.arc(232, 146, 8, 0, Math.PI * 2);
    ctx.arc(280, 146, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(256, 168, 22, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (sceneKind === "sunset_skyline") {
    const bg = ctx.createLinearGradient(0, pad, 0, pad + ih);
    bg.addColorStop(0, "#4c3b6e");
    bg.addColorStop(0.55, "#e07a5f");
    bg.addColorStop(1, "#f6bd60");
    ctx.fillStyle = bg;
    ctx.fillRect(pad, pad, iw, ih);
    // Glowing sun
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(340, 165, 42, 0, Math.PI * 2);
    ctx.fill();
    // City skyline silhouettes
    ctx.fillStyle = "#26233b";
    for (const [bx, bw, bh] of [[30, 70, 130], [105, 55, 170], [165, 80, 110], [250, 65, 155], [320, 75, 120], [400, 85, 160]]) {
      ctx.fillRect(bx, pad + ih - bh, bw, bh);
    }
  } else if (sceneKind === "friends_selfie") {
    const bg = ctx.createLinearGradient(0, pad, 0, pad + ih);
    bg.addColorStop(0, "#7cc4fa");
    bg.addColorStop(1, "#dbeafe");
    ctx.fillStyle = bg;
    ctx.fillRect(pad, pad, iw, ih);
    // Two friends side by side (blue hoodie + green hoodie!)
    const drawMini = (cx: number, hoodie: string) => {
      ctx.fillStyle = hoodie;
      ctx.beginPath();
      ctx.roundRect(cx - 56, 225, 112, 125, 28);
      ctx.fill();
      ctx.fillStyle = "#f3efe8";
      ctx.beginPath();
      ctx.arc(cx, 162, 50, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#221d26";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#221d26";
      ctx.beginPath();
      ctx.arc(cx - 18, 156, 6, 0, Math.PI * 2);
      ctx.arc(cx + 18, 156, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, 174, 16, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    };
    drawMini(185, "#2b70e4");
    drawMini(328, "#2d8a68");
  } else if (sceneKind === "rooftop_night") {
    ctx.fillStyle = "#131730";
    ctx.fillRect(pad, pad, iw, ih);
    // Stars & golden string lights
    ctx.fillStyle = "#ffe599";
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(55 + i * 58, 95 + Math.sin(i * 0.9) * 28, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#fff8db";
    ctx.beginPath();
    ctx.arc(405, 85, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7a4d32";
    ctx.fillRect(pad, pad + ih - 85, iw, 85);
  } else {
    // pizza_party
    ctx.fillStyle = "#fce7c8";
    ctx.fillRect(pad, pad, iw, ih);
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(256, 185, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#dc2626";
    for (const [px, py] of [[225, 155], [288, 165], [248, 222], [295, 212], [212, 205]]) {
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Handwritten photo caption along bottom print margin
  const captionMap: Record<typeof sceneKind, string> = {
    hero_portrait: "HOME SWEET HOME",
    sunset_skyline: "SUNSET WALK",
    friends_selfie: "BEST BUDDIES!",
    rooftop_night: "ROOFTOP NIGHT",
    pizza_party: "FRIDAY PIZZA!",
  };
  ctx.fillStyle = "#475569";
  ctx.font = "italic bold 20px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(captionMap[sceneKind], w / 2, h - 12);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * SET G (UPGRADED EDITION): COZY LIVING ROOM & DINNER TABLE
 * - Real Illustrated Photographs inside the Open Photo Album & fanned on the Coffee Table!
 * - Framed Portrait of our Royal-Blue Hoodie Hero hanging naturally on the Living Room Wall!
 * - Warm floor lamp, plush sofa, retro 35mm film camera, takeout flyers, pizza dinner table & arguing friend!
 */
export function buildSetGLivingRoom(): SetGLivingRoomRig {
  const root = new THREE.Group();

  const floorTex = createHardwoodTexture("#9e6c46", "#825534", "#5c391f");
  floorTex.repeat.set(4, 4);
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 0.16, 8.2),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 })
  );
  floor.position.set(0, -0.08, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const wallMat = clayMat("#ecdcc9", { roughness: 0.88 });
  const wallLower = clayMat("#b58c73", { roughness: 0.86 });
  const woodMat = clayMat("#8c5838", { roughness: 0.68 });
  const trimMat = clayMat("#faf5ee", { roughness: 0.65 });

  const addWall = (w: number, d: number, x: number, z: number) => {
    const low = new THREE.Mesh(new THREE.BoxGeometry(w, 1.15, d), wallLower);
    low.position.set(x, 0.575, z);
    low.receiveShadow = true;
    const up = new THREE.Mesh(new THREE.BoxGeometry(w, 3.05, d), wallMat);
    up.position.set(x, 2.675, z);
    up.receiveShadow = true;
    root.add(low, up);
  };
  addWall(10.4, 0.22, 0, -3.95);
  addWall(0.22, 8.2, -5.1, 0);
  addWall(0.22, 8.2, 5.1, 0);

  // Cozy Woven Area Rug
  const rug = createStylizedMesh(new THREE.BoxGeometry(4.4, 0.03, 3.2), clayMat("#b85d4b", { roughness: 0.94 }), { outline: 0.004 });
  rug.position.set(-2.1, 0.015, -0.8);
  root.add(rug);

  // =========================================================================
  // 1. LEFT ZONE: PLUSH SOFA + COFFEE TABLE WITH REAL ILLUSTRATED PHOTO ALBUM!
  // =========================================================================
  const sofa = new THREE.Group();
  sofa.position.set(-2.2, 0, -2.85);
  const sofaMat = clayMat("#4c7c73", { roughness: 0.90 });
  const sBase = createStylizedMesh(new THREE.BoxGeometry(3.2, 0.48, 1.12), sofaMat, { outline: 0.006 });
  sBase.position.y = 0.34;
  const sBack = createStylizedMesh(new THREE.BoxGeometry(3.2, 0.82, 0.28), sofaMat, { outline: 0.006 });
  sBack.position.set(0, 0.88, -0.44);
  for (const ax of [-1.52, 1.52]) {
    const arm = createStylizedMesh(new THREE.BoxGeometry(0.28, 0.68, 1.12), sofaMat, { outline: 0.005 });
    arm.position.set(ax, 0.54, 0);
    sofa.add(arm);
  }
  const pil1 = createStylizedMesh(new THREE.BoxGeometry(0.46, 0.44, 0.18), clayMat("#eab308"), { outline: 0.004 });
  pil1.position.set(-1.05, 0.78, -0.22);
  pil1.rotation.z = 0.14;
  const pil2 = createStylizedMesh(new THREE.BoxGeometry(0.46, 0.44, 0.18), clayMat("#d97757"), { outline: 0.004 });
  pil2.position.set(1.05, 0.78, -0.22);
  pil2.rotation.z = -0.14;
  sofa.add(sBase, sBack, pil1, pil2);
  root.add(sofa);

  // Coffee Table with Open Leather Photo Album + REAL Illustrated Photographs!
  const coffee = new THREE.Group();
  coffee.position.set(-2.15, 0, -0.95);
  const ctTop = createStylizedMesh(new THREE.BoxGeometry(1.92, 0.09, 1.04), woodMat, { outline: 0.005 });
  ctTop.position.y = 0.48;
  for (const lx of [-0.82, 0.82]) {
    for (const lz of [-0.38, 0.38]) {
      const leg = createStylizedMesh(new THREE.CylinderGeometry(0.036, 0.03, 0.48, 10), woodMat, { outline: 0.003 });
      leg.position.set(lx, 0.24, lz);
      coffee.add(leg);
    }
  }

  // Open Leather Photo Album with 2 mounted real illustrated photos inside!
  const albumCover = createStylizedMesh(new THREE.BoxGeometry(0.86, 0.04, 0.56), clayMat("#6e2912"), { outline: 0.003 });
  albumCover.position.set(-0.34, 0.54, 0.04);
  albumCover.rotation.y = 0.10;
  const albumLeftPhoto = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.27),
    new THREE.MeshStandardMaterial({ map: createIllustratedPhotoTexture("sunset_skyline"), roughness: 0.55 })
  );
  albumLeftPhoto.rotation.x = -Math.PI / 2;
  albumLeftPhoto.position.set(-0.20, 0.025, 0);
  const albumRightPhoto = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.27),
    new THREE.MeshStandardMaterial({ map: createIllustratedPhotoTexture("friends_selfie"), roughness: 0.55 })
  );
  albumRightPhoto.rotation.x = -Math.PI / 2;
  albumRightPhoto.position.set(0.20, 0.025, 0);
  albumCover.add(albumLeftPhoto, albumRightPhoto);

  // Loose printed photographs fanned beside the album!
  const looseSpecs: Array<["rooftop_night" | "pizza_party", number, number, number]> = [
    ["rooftop_night", 0.32, -0.14, -0.22],
    ["pizza_party", 0.38, 0.18, 0.18],
  ];
  for (const [kind, px, pz, rot] of looseSpecs) {
    const print = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.012, 0.26),
      new THREE.MeshStandardMaterial({ map: createIllustratedPhotoTexture(kind), roughness: 0.5 })
    );
    print.position.set(px, 0.535, pz);
    print.rotation.y = rot;
    coffee.add(print);
  }

  // Retro 35mm film camera!
  const camBody = createStylizedMesh(new THREE.BoxGeometry(0.22, 0.14, 0.11), clayMat("#1e293b"), { outline: 0.003 });
  camBody.position.set(0.72, 0.60, 0.06);
  camBody.rotation.y = -0.45;
  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 12), clayMat("#94a3b8", { metalness: 0.7 }));
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(0, 0, 0.06);
  camBody.add(camLens);
  coffee.add(ctTop, albumCover, camBody);
  root.add(coffee);

  // Tall Warm Glowing Floor Lamp beside Sofa
  const floorLamp = new THREE.Group();
  floorLamp.position.set(-4.25, 0, -2.95);
  const flPole = createStylizedMesh(new THREE.CylinderGeometry(0.032, 0.042, 1.95, 10), clayMat("#4b352a"), { outline: 0.003 });
  flPole.position.y = 0.975;
  const flShade = createStylizedMesh(
    new THREE.CylinderGeometry(0.22, 0.34, 0.42, 18),
    new THREE.MeshStandardMaterial({ color: "#ffe9bc", emissive: "#ffae42", emissiveIntensity: 1.5 }),
    { outline: 0.004 }
  );
  flShade.position.y = 2.02;
  const flLight = new THREE.PointLight("#ffbd66", 2.2, 9.5, 1.6);
  flLight.position.set(0.25, 1.95, 0.25);
  floorLamp.add(flPole, flShade, flLight);
  root.add(floorLamp);

  // REAL FRAMED HERO PORTRAIT + SUNSET PHOTO ON LIVING ROOM WALL (natural home feel!)
  const wallPortraitFrame = createStylizedMesh(new THREE.BoxGeometry(1.28, 1.02, 0.08), woodMat, { outline: 0.004 });
  wallPortraitFrame.position.set(-2.65, 2.35, -3.79);
  const wallPortraitImg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.86),
    new THREE.MeshStandardMaterial({ map: createIllustratedPhotoTexture("hero_portrait"), roughness: 0.52 })
  );
  wallPortraitImg.position.set(-2.65, 2.35, -3.74);

  const wallFriendFrame = createStylizedMesh(new THREE.BoxGeometry(0.92, 0.74, 0.08), woodMat, { outline: 0.004 });
  wallFriendFrame.position.set(-1.32, 2.32, -3.79);
  const wallFriendImg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.60),
    new THREE.MeshStandardMaterial({ map: createIllustratedPhotoTexture("friends_selfie"), roughness: 0.52 })
  );
  wallFriendImg.position.set(-1.32, 2.32, -3.74);
  root.add(wallPortraitFrame, wallPortraitImg, wallFriendFrame, wallFriendImg);

  // =========================================================================
  // 2. RIGHT ZONE: WARM DINNER TABLE + PENDANT LAMP + ARGUING FRIEND!
  // =========================================================================
  const dinner = new THREE.Group();
  dinner.position.set(2.35, 0, -1.05);
  const dtTop = createStylizedMesh(new THREE.CylinderGeometry(1.18, 1.18, 0.10, 24), woodMat, { outline: 0.006 });
  dtTop.position.y = 0.80;
  const dtPed = createStylizedMesh(new THREE.CylinderGeometry(0.14, 0.36, 0.80, 14), clayMat("#5e3c28"), { outline: 0.005 });
  dtPed.position.y = 0.40;
  dinner.add(dtTop, dtPed);

  const pizzaBox = createStylizedMesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), porcelainMat("#f7f1e3"), { outline: 0.003 });
  pizzaBox.position.set(0, 0.89, 0);
  const pizzaTop = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.02, 16), clayMat("#f59e0b"));
  pizzaTop.position.set(0, 0.94, 0);
  const menuFlyer = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.015, 0.42),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("TAKEOUT", "CALL LANDLINE", { bg: "#fef2f2", fg: "#dc2626", accent: "#1e293b" }),
    })
  );
  menuFlyer.position.set(-0.62, 0.87, 0.32);
  menuFlyer.rotation.y = 0.35;
  dinner.add(pizzaBox, pizzaTop, menuFlyer);

  const pCord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.4, 8), clayMat("#2c313f"));
  pCord.position.set(0, 3.15, 0);
  const pShade = createStylizedMesh(new THREE.ConeGeometry(0.42, 0.32, 18), clayMat("#c96b4b"), { outline: 0.004 });
  pShade.position.set(0, 2.45, 0);
  const pLight = new THREE.PointLight("#ffc878", 2.0, 8.5, 1.5);
  pLight.position.set(0, 2.22, 0);
  dinner.add(pCord, pShade, pLight);

  const friend = buildWhatIfCharacter({
    skinColor: "#e6c2a0",
    outfitStyle: "hoodie",
    outfitColor: "#2d8a68",
    pantsColor: "#374151",
    hairStyle: "none",
    blush: false,
  });
  friend.root.position.set(1.15, 0, -0.35);
  friend.root.rotation.y = -1.25;
  friend.face.update({ expression: "glare" });
  dinner.add(friend.root);

  const winFrame = createStylizedMesh(new THREE.BoxGeometry(2.1, 1.85, 0.14), trimMat, { outline: 0.004 });
  winFrame.position.set(2.35, 2.35, -3.82);
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.88, 1.64),
    new THREE.MeshStandardMaterial({ color: "#17203d", emissive: "#1e2a54", emissiveIntensity: 0.55 })
  );
  winGlass.position.set(2.35, 2.35, -3.74);
  root.add(dinner, winFrame, winGlass);

  const update = (t: number) => {
    friend.rightShoulder.rotation.set(-0.95 + Math.sin(t * 6.5) * 0.22, 0, -0.25);
    friend.rightElbow.rotation.set(-0.65, 0, 0);
    friend.head.rotation.z = Math.sin(t * 4.2) * 0.08;
    friend.face.update({
      expression: "glare",
      talk: Math.max(0, Math.sin(t * 11) * 0.65),
    });
  };

  return { root, update };
}
