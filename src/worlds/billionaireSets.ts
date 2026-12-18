import * as THREE from "three";
import { clayMat, createStylizedMesh, createWarmWoodTexture } from "../engine/materials";

function makeSignTexture(opts: {
  bg: string;
  border: string;
  topText: string;
  topColor: string;
  mainText: string;
  mainColor: string;
  subText?: string;
  subColor?: string;
}): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = opts.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = opts.border;
  ctx.lineWidth = 22;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  ctx.textAlign = "center";
  ctx.fillStyle = opts.topColor;
  ctx.font = "bold 62px 'Segoe UI', Arial, sans-serif";
  ctx.fillText(opts.topText, w / 2, 145);

  ctx.fillStyle = opts.mainColor;
  ctx.font = "900 116px 'Arial Black', Impact, sans-serif";
  ctx.fillText(opts.mainText, w / 2, 315);

  if (opts.subText) {
    ctx.fillStyle = opts.subColor ?? "#ffffff";
    ctx.font = "bold 46px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(opts.subText, w / 2, 425);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePhoneBankTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 960;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#141824";
  ctx.fillRect(0, 0, w, h);

  // Header bar
  ctx.fillStyle = "#1f273d";
  ctx.fillRect(0, 0, w, 150);
  ctx.fillStyle = "#94a3c4";
  ctx.font = "bold 36px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("NEXBANK APP", w / 2, 95);

  // Card
  ctx.fillStyle = "#1b2d27";
  ctx.fillRect(34, 210, w - 68, 360);
  ctx.strokeStyle = "#36d986";
  ctx.lineWidth = 8;
  ctx.strokeRect(34, 210, w - 68, 360);

  ctx.fillStyle = "#8ae8b8";
  ctx.font = "bold 34px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("AVAILABLE BALANCE", w / 2, 295);

  ctx.fillStyle = "#48ff9c";
  ctx.font = "900 66px 'Arial Black', Arial, sans-serif";
  ctx.fillText("$1,000,000,000", w / 2, 415);

  ctx.fillStyle = "#d2ffe6";
  ctx.font = "bold 30px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("+$999,999,984 TODAY", w / 2, 505);

  // Green check badge
  ctx.fillStyle = "#36d986";
  ctx.beginPath();
  ctx.arc(w / 2, 710, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#141824";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w / 2 - 26, 712);
  ctx.lineTo(w / 2 - 6, 734);
  ctx.lineTo(w / 2 + 30, 686);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface BillionaireSets {
  bedroom: THREE.Group;
  phoneProp: THREE.Group;
  street: THREE.Group;
  billionBadgeA: THREE.Group;
  billionBadgeB: THREE.Group;
  burgerShop: THREE.Group;
  showroom: THREE.Group;
  sportsCar: THREE.Group;
  soldOutBanner: THREE.Group;
  supermarket: THREE.Group;
  shoppingCart: THREE.Group;
  blackoutRoom: THREE.Group;
  blackoutLamp: THREE.PointLight;
  barterStreet: THREE.Group;
  breadProp: THREE.Group;
  flashlightProp: THREE.Group;
}

/**
 * Builds all 7 cozy 3D clay/porcelain sets for Episode 1:
 * 1. Morning Bedroom + Giant Bank App Phone
 * 2. Suburban Street + Floating "$1B" Badges
 * 3. Burger Shop + Glowing "$450,000" Menu Board
 * 4. Luxury Showroom + Red Sports Car + "SOLD OUT" Stamp
 * 5. Empty Supermarket Aisle + "$10,000,000" Milk Pedestal
 * 6. Blackout Room + Giant Mountain of Worthless Cash
 * 7. Day 3 Sunrise Barter Street + Bread & Flashlight Trade
 */
export function buildBillionaireSets(): BillionaireSets {
  const woodTex = createWarmWoodTexture("#d9b48f", "#c29972");
  woodTex.repeat.set(5, 5);
  const woodMat = clayMat("#ffffff", { map: woodTex, roughness: 0.72 });
  const wallLav = clayMat("#c2b8d6", { roughness: 0.85 });
  const wallPlum = clayMat("#8b7eb0", { roughness: 0.82 });

  // =========================================================================
  // 1. BEDROOM SET
  // =========================================================================
  const bedroom = new THREE.Group();
  const bFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), woodMat);
  bFloor.rotation.x = -Math.PI / 2;
  bFloor.receiveShadow = true;
  bedroom.add(bFloor);

  const bBack = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 0.2), wallLav);
  bBack.position.set(0, 2.5, -3.2);
  bedroom.add(bBack);
  const bLower = new THREE.Mesh(new THREE.BoxGeometry(12, 1.3, 0.22), wallPlum);
  bLower.position.set(0, 0.65, -3.2);
  bedroom.add(bLower);

  // Cozy Bed (left-center)
  const bedFrame = createStylizedMesh(new THREE.BoxGeometry(2.3, 0.45, 2.6), clayMat("#b87c4c"), { outline: 0.007 });
  bedFrame.position.set(-0.7, 0.22, -1.6);
  const mattress = createStylizedMesh(new THREE.BoxGeometry(2.15, 0.32, 2.45), clayMat("#f2eee8"), { outline: 0.006 });
  mattress.position.set(-0.7, 0.56, -1.6);
  const blanket = createStylizedMesh(new THREE.BoxGeometry(2.18, 0.36, 1.65), clayMat("#6d97c4"), { outline: 0.006 });
  blanket.position.set(-0.7, 0.58, -1.15);
  const pillow = createStylizedMesh(new THREE.BoxGeometry(1.15, 0.22, 0.58), clayMat("#fff8ee"), { outline: 0.006 });
  pillow.position.set(-0.7, 0.82, -2.45);
  const headboard = createStylizedMesh(new THREE.BoxGeometry(2.35, 1.25, 0.16), clayMat("#a66b3d"), { outline: 0.007 });
  headboard.position.set(-0.7, 0.72, -2.9);
  bedroom.add(bedFrame, mattress, blanket, pillow, headboard);

  // Nightstand + Glowing Lamp (right of bed)
  const stand = createStylizedMesh(new THREE.BoxGeometry(0.85, 0.82, 0.75), clayMat("#b87c4c"), { outline: 0.006 });
  stand.position.set(1.15, 0.41, -2.55);
  const lampBase = createStylizedMesh(new THREE.CylinderGeometry(0.10, 0.14, 0.26, 12), clayMat("#e6d8c3"), { outline: 0.005 });
  lampBase.position.set(1.15, 0.95, -2.55);
  const lampShade = createStylizedMesh(
    new THREE.ConeGeometry(0.28, 0.34, 16),
    clayMat("#fff0c4", { emissive: "#ffd580", emissiveIntensity: 1.6 }),
    { outline: 0.005 }
  );
  lampShade.position.set(1.15, 1.24, -2.55);
  bedroom.add(stand, lampBase, lampShade);

  // Sunlit window on back-right wall
  const winFrame = createStylizedMesh(new THREE.BoxGeometry(1.55, 1.75, 0.1), clayMat("#f2f0f5"), { outline: 0.006 });
  winFrame.position.set(1.5, 2.55, -3.08);
  const winGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 1.55),
    clayMat("#d4ecff", { emissive: "#ffecc2", emissiveIntensity: 0.9 })
  );
  winGlow.position.set(1.5, 2.55, -3.02);
  bedroom.add(winFrame, winGlow);

  // Floating Smartphone showing "$1,000,000,000" clearly above hero!
  const phoneProp = new THREE.Group();
  phoneProp.position.set(0.35, 2.55, -0.35);
  const pBody = createStylizedMesh(new THREE.BoxGeometry(1.12, 1.98, 0.09), clayMat("#1e2029", { roughness: 0.3 }), { outline: 0.008 });
  const pScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 1.84),
    clayMat("#ffffff", { map: makePhoneBankTexture(), emissive: "#22ff88", emissiveIntensity: 0.22, roughness: 0.2 })
  );
  pScreen.position.z = 0.05;
  phoneProp.add(pBody, pScreen);
  bedroom.add(phoneProp);

  // =========================================================================
  // 2. SUBURBAN STREET SET
  // =========================================================================
  const street = new THREE.Group();
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), clayMat("#65ad5c", { roughness: 0.88 }));
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  street.add(grass);

  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(24, 0.08, 2.4), clayMat("#d9d5cc", { roughness: 0.85 }));
  sidewalk.position.set(0, 0.04, 0.2);
  sidewalk.receiveShadow = true;
  street.add(sidewalk);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(24, 5), clayMat("#606370", { roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.01, 3.8);
  street.add(road);

  // Two cute pastel suburban houses behind sidewalk
  const addHouse = (x: number, wallCol: string, roofCol: string) => {
    const h = new THREE.Group();
    h.position.set(x, 0, -4.6);
    const w = createStylizedMesh(new THREE.BoxGeometry(3.8, 2.8, 2.8), clayMat(wallCol), { outline: 0.012 });
    w.position.y = 1.4;
    const r = createStylizedMesh(new THREE.ConeGeometry(3.1, 1.8, 4), clayMat(roofCol), { outline: 0.014 });
    r.position.y = 3.7;
    r.rotation.y = Math.PI / 4;
    const door = createStylizedMesh(new THREE.BoxGeometry(0.72, 1.45, 0.1), clayMat("#8c5838"), { outline: 0.008 });
    door.position.set(0, 0.72, 1.42);
    h.add(w, r, door);
    street.add(h);
  };
  addHouse(-2.4, "#e8d5b7", "#8f4e45");
  addHouse(2.4, "#c5d9e8", "#5b6278");

  // Cute round trees
  for (const tx of [-4.6, 0.0, 4.6]) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.20, 1.4, 10), clayMat("#8a6042"));
    tr.position.set(tx, 0.7, -3.2);
    const top = createStylizedMesh(new THREE.SphereGeometry(0.85, 16, 14), clayMat("#72bf58"), { outline: 0.012 });
    top.position.set(tx, 2.1, -3.2);
    street.add(tr, top);
  }

  // Floating glowing "$1B" badges above hero & neighbor!
  const makeBillionBadge = () => {
    const g = new THREE.Group();
    const tex = makeSignTexture({
      bg: "#173024",
      border: "#44eb94",
      topText: "BALANCE",
      topColor: "#9effca",
      mainText: "$1,000,000,000",
      mainColor: "#48ff9c",
    });
    const card = createStylizedMesh(
      new THREE.BoxGeometry(1.65, 0.72, 0.06),
      clayMat("#ffffff", { map: tex, emissive: "#36ff94", emissiveIntensity: 0.35 }),
      { outline: 0.008 }
    );
    g.add(card);
    return g;
  };
  const billionBadgeA = makeBillionBadge();
  billionBadgeA.position.set(-0.95, 2.45, 0.1);
  const billionBadgeB = makeBillionBadge();
  billionBadgeB.position.set(1.05, 2.45, -0.2);
  street.add(billionBadgeA, billionBadgeB);

  // =========================================================================
  // 3. BURGER SHOP SET
  // =========================================================================
  const burgerShop = new THREE.Group();
  const bsFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), clayMat("#d9cfc3", { roughness: 0.8 }));
  bsFloor.rotation.x = -Math.PI / 2;
  bsFloor.receiveShadow = true;
  burgerShop.add(bsFloor);

  const bsWall = new THREE.Mesh(new THREE.BoxGeometry(12, 5.5, 0.2), clayMat("#e8c8b0", { roughness: 0.85 }));
  bsWall.position.set(0, 2.75, -3.2);
  burgerShop.add(bsWall);

  // Fast-food service counter
  const counter = createStylizedMesh(new THREE.BoxGeometry(5.6, 1.08, 1.05), clayMat("#c94e42"), { outline: 0.01 });
  counter.position.set(0, 0.54, -1.2);
  const counterTop = createStylizedMesh(new THREE.BoxGeometry(5.75, 0.12, 1.18), clayMat("#f2eee8"), { outline: 0.008 });
  counterTop.position.set(0, 1.12, -1.2);
  burgerShop.add(counter, counterTop);

  // Cash register on counter
  const reg = createStylizedMesh(new THREE.BoxGeometry(0.55, 0.38, 0.42), clayMat("#424652"), { outline: 0.007 });
  reg.position.set(-1.15, 1.36, -1.15);
  burgerShop.add(reg);

  // Giant Glowing Menu Board: "ONE BURGER: $450,000"
  const menuTex = makeSignTexture({
    bg: "#1e1a24",
    border: "#f5b841",
    topText: "TODAY'S MENU",
    topColor: "#ffd97d",
    mainText: "$450,000",
    mainColor: "#ff5c5c",
    subText: "1 CLASSIC BURGER",
    subColor: "#ffffff",
  });
  const menuBoard = createStylizedMesh(
    new THREE.BoxGeometry(3.2, 1.55, 0.12),
    clayMat("#ffffff", { map: menuTex, emissive: "#ffcf70", emissiveIntensity: 0.35 }),
    { outline: 0.01 }
  );
  menuBoard.position.set(0, 3.05, -2.95);
  burgerShop.add(menuBoard);

  // =========================================================================
  // 4. LUXURY SHOWROOM + RED SPORTS CAR + "SOLD OUT" BANNER
  // =========================================================================
  const showroom = new THREE.Group();
  const srFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), clayMat("#2e303d", { roughness: 0.38 }));
  srFloor.rotation.x = -Math.PI / 2;
  srFloor.receiveShadow = true;
  showroom.add(srFloor);

  const srWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.2), clayMat("#3b3e52", { roughness: 0.78 }));
  srWall.position.set(0, 3.0, -3.8);
  showroom.add(srWall);

  // Glowing showroom turntable
  const pedestal = createStylizedMesh(new THREE.CylinderGeometry(2.0, 2.15, 0.22, 32), clayMat("#5a5f78"), { outline: 0.01 });
  pedestal.position.set(0, 0.11, -1.4);
  const ringGlow = new THREE.Mesh(
    new THREE.TorusGeometry(2.02, 0.04, 10, 36),
    clayMat("#ffffff", { emissive: "#70d4ff", emissiveIntensity: 2.0 })
  );
  ringGlow.rotation.x = Math.PI / 2;
  ringGlow.position.set(0, 0.22, -1.4);
  showroom.add(pedestal, ringGlow);

  // Stylized Red 3D Cartoon Sports Car!
  const sportsCar = new THREE.Group();
  sportsCar.position.set(0, 0.24, -1.4);
  const carRed = clayMat("#e03c31", { roughness: 0.32, metalness: 0.15 });
  const carGlass = clayMat("#2a3548", { roughness: 0.2 });
  const carChassis = createStylizedMesh(new THREE.BoxGeometry(2.6, 0.52, 1.25), carRed, { outline: 0.012 });
  carChassis.position.y = 0.42;
  const carCabin = createStylizedMesh(new THREE.BoxGeometry(1.35, 0.44, 1.05), carGlass, { outline: 0.01 });
  carCabin.position.set(-0.15, 0.85, 0);
  const spoiler = createStylizedMesh(new THREE.BoxGeometry(0.28, 0.14, 1.22), carRed, { outline: 0.008 });
  spoiler.position.set(-1.18, 0.82, 0);
  sportsCar.add(carChassis, carCabin, spoiler);
  for (const wx of [-0.78, 0.78]) {
    for (const wz of [-0.62, 0.62]) {
      const w = createStylizedMesh(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 16), clayMat("#1d1e24"), { outline: 0.008 });
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.26, wz);
      sportsCar.add(w);
    }
  }
  showroom.add(sportsCar);

  // Giant Glowing Red "SOLD OUT" Banner stamping over the car!
  const soldOutBanner = new THREE.Group();
  soldOutBanner.position.set(0, 2.35, -0.6);
  const soldTex = makeSignTexture({
    bg: "#52141a",
    border: "#ff4757",
    topText: "50,000,000 BUYERS",
    topColor: "#ffb8c0",
    mainText: "SOLD OUT",
    mainColor: "#ff4757",
    subText: "CARS • HOUSES • FLIGHTS",
    subColor: "#ffffff",
  });
  const soldSign = createStylizedMesh(
    new THREE.BoxGeometry(3.1, 1.45, 0.12),
    clayMat("#ffffff", { map: soldTex, emissive: "#ff3344", emissiveIntensity: 0.45 }),
    { outline: 0.01 }
  );
  soldOutBanner.add(soldSign);
  showroom.add(soldOutBanner);

  // =========================================================================
  // 5. EMPTY SUPERMARKET AISLE + "$10,000,000" MILK CARTON
  // =========================================================================
  const supermarket = new THREE.Group();
  const smFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 16), clayMat("#d9dfe6", { roughness: 0.7 }));
  smFloor.rotation.x = -Math.PI / 2;
  smFloor.receiveShadow = true;
  supermarket.add(smFloor);

  const smBack = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.2), clayMat("#c7d0db", { roughness: 0.82 }));
  smBack.position.set(0, 3.0, -4.2);
  supermarket.add(smBack);

  // Empty Metal Supermarket Shelving Units (left, right, and back)
  const shelfMat = clayMat("#8b95a5", { roughness: 0.55 });
  const addEmptyShelf = (x: number, z: number, rotY: number) => {
    const sh = new THREE.Group();
    sh.position.set(x, 0, z);
    sh.rotation.y = rotY;
    const back = createStylizedMesh(new THREE.BoxGeometry(2.6, 2.8, 0.12), shelfMat, { outline: 0.008 });
    back.position.y = 1.4;
    sh.add(back);
    for (let i = 0; i < 4; i++) {
      const plank = createStylizedMesh(new THREE.BoxGeometry(2.6, 0.08, 0.7), clayMat("#aeb7c4"), { outline: 0.006 });
      plank.position.set(0, 0.45 + i * 0.72, 0.35);
      sh.add(plank);
    }
    supermarket.add(sh);
  };
  addEmptyShelf(-2.2, -1.6, Math.PI / 2);
  addEmptyShelf(2.2, -1.6, -Math.PI / 2);
  addEmptyShelf(0, -3.5, 0);

  // One Lone Blue-and-White Milk Carton on center shelf + Giant "$10,000,000" Tag!
  const milkBody = createStylizedMesh(new THREE.BoxGeometry(0.32, 0.52, 0.32), clayMat("#f2f6fa"), { outline: 0.008 });
  milkBody.position.set(0, 1.46, -3.12);
  const milkStripe = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.18, 0.33), clayMat("#3b82f6"));
  milkStripe.position.set(0, 1.48, -3.12);
  const milkTop = createStylizedMesh(new THREE.ConeGeometry(0.22, 0.22, 4), clayMat("#3b82f6"), { outline: 0.007 });
  milkTop.position.set(0, 1.82, -3.12);
  milkTop.rotation.y = Math.PI / 4;
  supermarket.add(milkBody, milkStripe, milkTop);

  const milkTex = makeSignTexture({
    bg: "#fff066",
    border: "#1d1d24",
    topText: "1 CARTON OF MILK",
    topColor: "#1d1d24",
    mainText: "$10,000,000",
    mainColor: "#d92626",
  });
  const milkSign = createStylizedMesh(
    new THREE.BoxGeometry(2.6, 1.15, 0.08),
    clayMat("#ffffff", { map: milkTex, emissive: "#ffe866", emissiveIntensity: 0.25 }),
    { outline: 0.009 }
  );
  milkSign.position.set(0, 2.95, -3.2);
  supermarket.add(milkSign);

  // Shopping Cart
  const shoppingCart = new THREE.Group();
  shoppingCart.position.set(-0.65, 0, -0.75);
  const cartBasket = createStylizedMesh(new THREE.BoxGeometry(0.75, 0.55, 1.05), clayMat("#b5bec9", { roughness: 0.4 }), { outline: 0.007 });
  cartBasket.position.y = 0.72;
  const cartHandle = createStylizedMesh(new THREE.BoxGeometry(0.76, 0.08, 0.08), clayMat("#e03c31"), { outline: 0.005 });
  cartHandle.position.set(0, 1.06, 0.54);
  shoppingCart.add(cartBasket, cartHandle);
  supermarket.add(shoppingCart);

  // =========================================================================
  // 6. BLACKOUT ROOM + GIANT MOUNTAIN OF WORTHLESS CASH
  // =========================================================================
  const blackoutRoom = new THREE.Group();
  const boFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), clayMat("#2c2a38", { roughness: 0.9 }));
  boFloor.rotation.x = -Math.PI / 2;
  boFloor.receiveShadow = true;
  blackoutRoom.add(boFloor);

  const boWall = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.2), clayMat("#322f42", { roughness: 0.9 }));
  boWall.position.set(0, 3, -3.4);
  blackoutRoom.add(boWall);

  // Moonlit Window
  const moonWin = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 2.0),
    clayMat("#4e6a9c", { emissive: "#5274ad", emissiveIntensity: 0.7 })
  );
  moonWin.position.set(-1.3, 2.65, -3.28);
  blackoutRoom.add(moonWin);

  // Giant Stacked Mountain of Green Cash Bundles!
  const cashGreen = clayMat("#53a65d", { roughness: 0.8 });
  const cashBand = clayMat("#e6cc70", { roughness: 0.6 });
  const bundleGeo = new THREE.BoxGeometry(0.52, 0.16, 0.26);
  const bandGeo = new THREE.BoxGeometry(0.12, 0.17, 0.27);
  let seed = 404;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let layer = 0; layer < 5; layer++) {
    const count = 14 - layer * 2;
    const rad = 1.45 - layer * 0.26;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + layer * 0.4;
      const r = rad * (0.4 + rand() * 0.65);
      const b = new THREE.Group();
      b.add(createStylizedMesh(bundleGeo, cashGreen, { outline: 0.006 }), new THREE.Mesh(bandGeo, cashBand));
      b.position.set(Math.cos(a) * r, 0.09 + layer * 0.15, -1.1 + Math.sin(a) * r * 0.85);
      b.rotation.y = rand() * Math.PI;
      blackoutRoom.add(b);
    }
  }

  const blackoutLamp = new THREE.PointLight(0xffd480, 0, 10, 1.5);
  blackoutLamp.position.set(0, 3.6, -0.6);
  blackoutRoom.add(blackoutLamp);

  // =========================================================================
  // 7. DAY 3 BARTER STREET + BREAD & FLASHLIGHT PROPS
  // =========================================================================
  const barterStreet = street.clone();
  // Remove the "$1B" badges from the barter clone!
  barterStreet.children.slice(-2).forEach((c) => (c.visible = false));

  // Add "BARTER ONLY" wooden sign on the lawn
  const barterTex = makeSignTexture({
    bg: "#5c3d28",
    border: "#f0c869",
    topText: "DAY 3",
    topColor: "#ffe49e",
    mainText: "BARTER ONLY",
    mainColor: "#ffffff",
    subText: "NO CASH ACCEPTED",
    subColor: "#ff8c8c",
  });
  const barterSign = createStylizedMesh(
    new THREE.BoxGeometry(2.2, 1.05, 0.08),
    clayMat("#ffffff", { map: barterTex }),
    { outline: 0.008 }
  );
  barterSign.position.set(0, 2.85, -1.6);
  barterStreet.add(barterSign);

  // Scattered worthless green bills on the sidewalk
  for (let i = 0; i < 16; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.12), cashGreen);
    bill.position.set((rand() - 0.5) * 4.5, 0.09, -0.6 + rand() * 1.6);
    bill.rotation.y = rand() * Math.PI;
    barterStreet.add(bill);
  }

  // Bread loaf prop
  const breadProp = new THREE.Group();
  const loaf = createStylizedMesh(new THREE.CapsuleGeometry(0.14, 0.30, 8, 12), clayMat("#d99a4e"), { outline: 0.006 });
  loaf.rotation.z = Math.PI / 2;
  breadProp.add(loaf);
  barterStreet.add(breadProp);

  // Glowing Flashlight prop
  const flashlightProp = new THREE.Group();
  const flBody = createStylizedMesh(new THREE.CylinderGeometry(0.06, 0.05, 0.34, 12), clayMat("#3b82f6"), { outline: 0.005 });
  flBody.rotation.z = Math.PI / 2;
  const flLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.06, 0.08, 12),
    clayMat("#fff8d6", { emissive: "#ffe47a", emissiveIntensity: 2.0 })
  );
  flLens.rotation.z = Math.PI / 2;
  flLens.position.x = -0.18;
  flashlightProp.add(flBody, flLens);
  barterStreet.add(flashlightProp);

  return {
    bedroom,
    phoneProp,
    street,
    billionBadgeA,
    billionBadgeB,
    burgerShop,
    showroom,
    sportsCar,
    soldOutBanner,
    supermarket,
    shoppingCart,
    blackoutRoom,
    blackoutLamp,
    barterStreet,
    breadProp,
    flashlightProp,
  };
}
