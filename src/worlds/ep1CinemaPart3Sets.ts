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

function makeCleanSignTex(top: string, main: string, accent: string, sub?: string): THREE.CanvasTexture {
  return makeTex(768, 360, (ctx, w, h) => {
    ctx.fillStyle = "#f7f8fa";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 20;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    ctx.fillStyle = accent;
    ctx.fillRect(20, 20, w - 40, 86);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 42px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(top, w / 2, 78);

    ctx.fillStyle = "#11131a";
    const fs = main.length > 10 ? 78 : 94;
    ctx.font = `900 ${fs}px 'Arial Black', Arial, sans-serif`;
    ctx.fillText(main, w / 2, sub ? 215 : 242);

    if (sub) {
      ctx.fillStyle = "#525e75";
      ctx.font = "bold 36px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(sub, w / 2, 295);
    }
  });
}

export interface Ep1Part3Sets {
  mall: THREE.Group;
  shoppingCart: THREE.Group;
  milkCarton: THREE.Group;
  truckBay: THREE.Group;
  powerPlant: THREE.Group;
  plantWindows: THREE.MeshStandardMaterial[];
  blackoutRoom: THREE.Group;
  blackoutLamp: THREE.PointLight;
  barterSign: THREE.Group;
  breadProp: THREE.Group;
  flashlightProp: THREE.Group;
  scatteredCash: THREE.Group;
}

/**
 * Builds all Part 3 (0:40 - 1:15) rich cinema sets:
 * 1. Fully Built Multi-Aisle Supermarket / Mall (hanging aisle signs, ceiling light strips, empty metal shelves, knocked boxes, cart, lone $10,000,000 milk!)
 * 2. Abandoned Delivery Truck Bay (open empty cargo trailer)
 * 3. Darkened Power Plant (twin cooling towers + blinking-off control windows)
 * 4. Moonlit Blackout Room + Giant Mountain of Worthless Cash
 * 5. Day 3 Barter Sign, Bread, Glowing Flashlight & Scattered Cash (mounts onto rich street set!)
 */
export function buildEp1Part3Sets(): Ep1Part3Sets {
  // =========================================================================
  // 1. FULLY BUILT MULTI-AISLE SUPERMARKET / MALL
  // =========================================================================
  const mall = new THREE.Group();

  // Polished mall tile floor
  const tileTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#dce0e6";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#bcc4cf";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
  });
  tileTex.wrapS = THREE.RepeatWrapping;
  tileTex.wrapT = THREE.RepeatWrapping;
  tileTex.repeat.set(8, 12);

  const mFloor = new THREE.Mesh(new THREE.PlaneGeometry(18, 26), clayMat("#ffffff", { map: tileTex, roughness: 0.55 }));
  mFloor.rotation.x = -Math.PI / 2;
  mFloor.receiveShadow = true;
  mall.add(mFloor);

  // High mall ceiling + warm overhead light panels
  const mCeil = new THREE.Mesh(new THREE.PlaneGeometry(18, 26), clayMat("#cfd6df", { roughness: 0.9 }));
  mCeil.rotation.x = Math.PI / 2;
  mCeil.position.y = 5.0;
  mall.add(mCeil);

  for (const lz of [-6.0, -2.0, 2.0, 6.0]) {
    const lightBar = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.08, 0.35),
      clayMat("#fff9e6", { emissive: "#fff0c4", emissiveIntensity: 1.4 })
    );
    lightBar.position.set(0, 4.92, lz);
    mall.add(lightBar);
  }

  // Back & side mall walls
  const mWallMat = clayMat("#c8d1dc", { roughness: 0.85 });
  const mBack = new THREE.Mesh(new THREE.BoxGeometry(18, 5.2, 0.2), mWallMat);
  mBack.position.set(0, 2.6, -9.2);
  const mLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.2, 26), mWallMat);
  mLeft.position.set(-7.5, 2.6, 0);
  const mRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.2, 26), mWallMat);
  mRight.position.set(7.5, 2.6, 0);
  mall.add(mBack, mLeft, mRight);

  // Hanging Aisle Signs ("AISLE 1 • GROCERY", "AISLE 2 • DAIRY")
  const addAisleSign = (z: number, title: string, sub: string) => {
    const sg = createStylizedMesh(
      new THREE.BoxGeometry(2.2, 0.65, 0.08),
      clayMat("#ffffff", { map: makeCleanSignTex(title, sub, "#2b5fa8"), roughness: 0.6 }),
      { outline: 0.006 }
    );
    sg.position.set(0, 3.95, z);
    mall.add(sg);
  };
  addAisleSign(1.8, "AISLE 1", "GROCERIES");
  addAisleSign(-3.8, "AISLE 2", "DAIRY");

  // Long Multi-Bay Empty Metal Shelving Units along BOTH sides of the main aisle + back dairy cooler!
  const shelfFrameMat = clayMat("#6b7485", { roughness: 0.55 });
  const shelfPlankMat = clayMat("#9ea8b8", { roughness: 0.65 });
  const addShelfRow = (x: number, z: number, len: number, rotY: number) => {
    const sh = new THREE.Group();
    sh.position.set(x, 0, z);
    sh.rotation.y = rotY;
    const back = createStylizedMesh(new THREE.BoxGeometry(len, 2.65, 0.14), shelfFrameMat, { outline: 0.006 });
    back.position.y = 1.32;
    sh.add(back);
    for (let i = 0; i < 4; i++) {
      const p = createStylizedMesh(new THREE.BoxGeometry(len, 0.07, 0.72), shelfPlankMat, { outline: 0.005 });
      p.position.set(0, 0.38 + i * 0.68, 0.38);
      sh.add(p);
    }
    mall.add(sh);
  };
  // Left & right main aisle shelves (completely wiped clean!)
  addShelfRow(-2.35, 2.5, 5.2, Math.PI / 2);
  addShelfRow(-2.35, -3.2, 5.2, Math.PI / 2);
  addShelfRow(2.35, 2.5, 5.2, -Math.PI / 2);
  addShelfRow(2.35, -3.2, 5.2, -Math.PI / 2);
  // Back dairy shelf holding the ONE LONE MILK CARTON!
  addShelfRow(0, -7.8, 3.6, 0);

  // Knocked-over empty cardboard boxes on the aisle floor (tells the wiped-out story!)
  const boxCols = ["#d99a5b", "#c97a63", "#7fa8c9"];
  const droppedBoxes: Array<[number, number, number]> = [
    [-1.4, 2.2, 0.4], [1.3, 0.6, -0.5], [-1.35, -1.8, 0.9], [1.45, -4.1, 0.2],
  ];
  droppedBoxes.forEach(([bx, bz, ry], i) => {
    const b = createStylizedMesh(new THREE.BoxGeometry(0.42, 0.28, 0.34), clayMat(boxCols[i % boxCols.length]), { outline: 0.005 });
    b.position.set(bx, 0.14, bz);
    b.rotation.set(0.15, ry, 0.2);
    mall.add(b);
  });

  // One Lone Blue-and-White Milk Carton + Crisp White/Red "$10,000,000" Price Board!
  const milkCarton = new THREE.Group();
  milkCarton.position.set(0, 1.12, -7.35);
  const mBody = createStylizedMesh(new THREE.BoxGeometry(0.34, 0.56, 0.34), clayMat("#f5f7fa"), { outline: 0.007 });
  mBody.position.y = 0.28;
  const mStripe = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.35), clayMat("#2e74e6"));
  mStripe.position.y = 0.30;
  const mTop = createStylizedMesh(new THREE.ConeGeometry(0.24, 0.22, 4), clayMat("#2e74e6"), { outline: 0.006 });
  mTop.position.y = 0.66;
  mTop.rotation.y = Math.PI / 4;
  milkCarton.add(mBody, mStripe, mTop);
  mall.add(milkCarton);

  const milkSign = createStylizedMesh(
    new THREE.BoxGeometry(2.65, 1.25, 0.10),
    clayMat("#ffffff", { map: makeCleanSignTex("1 CARTON OF MILK", "$10,000,000", "#c92626", "LAST ONE IN STORE"), roughness: 0.6 }),
    { outline: 0.008 }
  );
  milkSign.position.set(0, 3.18, -7.65);
  mall.add(milkSign);

  // Detailed Metal Shopping Cart (frame + handle + 4 wheels)
  const shoppingCart = new THREE.Group();
  const cBasket = createStylizedMesh(new THREE.BoxGeometry(0.72, 0.50, 0.98), clayMat("#b0bac7", { roughness: 0.4 }), { outline: 0.006 });
  cBasket.position.y = 0.72;
  const cHandle = createStylizedMesh(new THREE.BoxGeometry(0.74, 0.07, 0.07), clayMat("#d63a2f"), { outline: 0.004 });
  cHandle.position.set(0, 1.04, 0.52);
  for (const wx of [-0.28, 0.28]) {
    for (const wz of [-0.38, 0.38]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 6), shelfFrameMat);
      leg.position.set(wx, 0.28, wz);
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), clayMat("#24262e"));
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.07, wz);
      shoppingCart.add(leg, wh);
    }
  }
  shoppingCart.add(cBasket, cHandle);
  mall.add(shoppingCart);

  // =========================================================================
  // 2. ABANDONED DELIVERY TRUCK BAY ("Truck drivers stopped delivering.")
  // =========================================================================
  const truckBay = new THREE.Group();
  const tbRoad = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), clayMat("#5e6270", { roughness: 0.9 }));
  tbRoad.rotation.x = -Math.PI / 2;
  tbRoad.receiveShadow = true;
  truckBay.add(tbRoad);

  const tbBldg = createStylizedMesh(new THREE.BoxGeometry(14, 5.2, 3.5), clayMat("#c8c2b8"), { outline: 0.01 });
  tbBldg.position.set(0, 2.6, -6.5);
  truckBay.add(tbBldg);

  // Parked Delivery Truck with wide-open empty cargo trailer!
  const truck = new THREE.Group();
  truck.position.set(-0.4, 0, -1.5);
  truck.rotation.y = 0.38;
  const cab = createStylizedMesh(new THREE.BoxGeometry(1.6, 1.65, 1.5), clayMat("#e66e45"), { outline: 0.01 });
  cab.position.set(-2.3, 1.15, 0);
  const wind = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 1.32), clayMat("#8cc0de"));
  wind.position.set(-3.12, 1.45, 0);
  // Hollow open cargo box (floor, roof, 2 side walls, back wall — open toward camera!)
  const tFloor = createStylizedMesh(new THREE.BoxGeometry(3.4, 0.14, 1.75), clayMat("#d9dfe6"), { outline: 0.008 });
  tFloor.position.set(0.25, 0.72, 0);
  const tRoof = createStylizedMesh(new THREE.BoxGeometry(3.4, 0.14, 1.75), clayMat("#e8edf2"), { outline: 0.008 });
  tRoof.position.set(0.25, 2.42, 0);
  const tSide1 = createStylizedMesh(new THREE.BoxGeometry(3.4, 1.7, 0.12), clayMat("#dfe5ec"), { outline: 0.008 });
  tSide1.position.set(0.25, 1.57, -0.82);
  const tSide2 = tSide1.clone();
  tSide2.position.z = 0.82;
  // Open rear swinging cargo doors
  const doorL = createStylizedMesh(new THREE.BoxGeometry(0.08, 1.65, 0.82), clayMat("#cfd6df"), { outline: 0.006 });
  doorL.position.set(2.1, 1.57, -1.05);
  doorL.rotation.y = 0.65;
  const doorR = createStylizedMesh(new THREE.BoxGeometry(0.08, 1.65, 0.82), clayMat("#cfd6df"), { outline: 0.006 });
  doorR.position.set(2.1, 1.57, 1.05);
  doorR.rotation.y = -0.65;
  truck.add(cab, wind, tFloor, tRoof, tSide1, tSide2, doorL, doorR);
  for (const wx of [-2.4, -0.8, 1.2]) {
    for (const wz of [-0.88, 0.88]) {
      const wh = createStylizedMesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16), clayMat("#22242c"), { outline: 0.007 });
      wh.rotation.x = Math.PI / 2;
      wh.position.set(wx, 0.38, wz);
      truck.add(wh);
    }
  }
  truckBay.add(truck);

  // =========================================================================
  // 3. DARKENED POWER PLANT ("Power-plant workers went home too.")
  // =========================================================================
  const powerPlant = new THREE.Group();
  const ppGround = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), clayMat("#242836", { roughness: 0.95 }));
  ppGround.rotation.x = -Math.PI / 2;
  powerPlant.add(ppGround);

  // Twin iconic cooling towers
  for (const tx of [-2.2, 2.2]) {
    const tower = createStylizedMesh(new THREE.CylinderGeometry(1.05, 1.65, 4.6, 22), clayMat("#464c5e"), { outline: 0.01 });
    tower.position.set(tx, 2.3, -4.5);
    powerPlant.add(tower);
  }
  // Control building with 6 animated windows that snap OFF one by one!
  const ctrl = createStylizedMesh(new THREE.BoxGeometry(5.6, 2.4, 2.2), clayMat("#323747"), { outline: 0.01 });
  ctrl.position.set(0, 1.2, -1.6);
  powerPlant.add(ctrl);

  const plantWindows: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 6; i++) {
    const wm = clayMat("#ffe699", { emissive: "#ffd266", emissiveIntensity: 1.8 });
    const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.55), wm);
    wMesh.position.set(-2.0 + i * 0.8, 1.45, -0.48);
    powerPlant.add(wMesh);
    plantWindows.push(wm);
  }

  // =========================================================================
  // 4. MOONLIT BLACKOUT ROOM + GIANT MOUNTAIN OF WORTHLESS CASH
  // =========================================================================
  const blackoutRoom = new THREE.Group();
  const boFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), clayMat("#282636", { roughness: 0.9 }));
  boFloor.rotation.x = -Math.PI / 2;
  boFloor.receiveShadow = true;
  blackoutRoom.add(boFloor);

  const boWall = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.2), clayMat("#302d42", { roughness: 0.9 }));
  boWall.position.set(0, 3, -3.4);
  blackoutRoom.add(boWall);

  // Moonlit Window with mullions
  const moonPane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 2.0),
    clayMat("#5a7bb5", { emissive: "#4f72ad", emissiveIntensity: 0.8 })
  );
  moonPane.position.set(-1.35, 2.65, -3.28);
  const mBarV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 0.08), clayMat("#242230"));
  mBarV.position.set(-1.35, 2.65, -3.25);
  const mBarH = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08), clayMat("#242230"));
  mBarH.position.set(-1.35, 2.65, -3.25);
  blackoutRoom.add(moonPane, mBarV, mBarH);

  // Giant Stacked Mountain of Green Cash Bundles!
  const cashGreen = clayMat("#4c9956", { roughness: 0.82 });
  const cashBand = clayMat("#dec46a", { roughness: 0.65 });
  const bundleGeo = new THREE.BoxGeometry(0.52, 0.16, 0.26);
  const bandGeo = new THREE.BoxGeometry(0.12, 0.17, 0.27);
  let seed = 404;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let layer = 0; layer < 5; layer++) {
    const count = 14 - layer * 2;
    const rad = 1.48 - layer * 0.26;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + layer * 0.4;
      const r = rad * (0.4 + rand() * 0.65);
      const b = new THREE.Group();
      b.add(createStylizedMesh(bundleGeo, cashGreen, { outline: 0.005 }), new THREE.Mesh(bandGeo, cashBand));
      b.position.set(Math.cos(a) * r, 0.09 + layer * 0.15, -1.05 + Math.sin(a) * r * 0.85);
      b.rotation.y = rand() * Math.PI;
      blackoutRoom.add(b);
    }
  }

  const blackoutLamp = new THREE.PointLight(0xffd480, 0, 10, 1.5);
  blackoutLamp.position.set(0, 3.6, -0.5);
  blackoutRoom.add(blackoutLamp);

  // =========================================================================
  // 5. DAY 3 BARTER PROPS (Mounted onto our upgraded rich neighborhood street!)
  // =========================================================================
  const barterSign = new THREE.Group();
  barterSign.add(
    createStylizedMesh(
      new THREE.BoxGeometry(2.35, 1.12, 0.08),
      clayMat("#ffffff", { map: makeCleanSignTex("DAY 3", "BARTER ONLY", "#7d4f2e", "NO CASH ACCEPTED"), roughness: 0.6 }),
      { outline: 0.007 }
    )
  );
  barterSign.position.set(0.0, 2.95, -1.6);

  const breadProp = new THREE.Group();
  const loaf = createStylizedMesh(new THREE.CapsuleGeometry(0.14, 0.30, 8, 12), clayMat("#d99a4e"), { outline: 0.006 });
  loaf.rotation.z = Math.PI / 2;
  breadProp.add(loaf);

  const flashlightProp = new THREE.Group();
  const flBody = createStylizedMesh(new THREE.CylinderGeometry(0.06, 0.05, 0.34, 12), clayMat("#2e74e6"), { outline: 0.005 });
  flBody.rotation.z = Math.PI / 2;
  const flLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.06, 0.08, 12),
    clayMat("#fff8d6", { emissive: "#ffe47a", emissiveIntensity: 1.8 })
  );
  flLens.rotation.z = Math.PI / 2;
  flLens.position.x = -0.18;
  flashlightProp.add(flBody, flLens);

  const scatteredCash = new THREE.Group();
  for (let i = 0; i < 22; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.12), cashGreen);
    bill.position.set((rand() - 0.5) * 6.5, 0.09, -0.4 + rand() * 1.9);
    bill.rotation.y = rand() * Math.PI;
    scatteredCash.add(bill);
  }

  return {
    mall,
    shoppingCart,
    milkCarton,
    truckBay,
    powerPlant,
    plantWindows,
    blackoutRoom,
    blackoutLamp,
    barterSign,
    breadProp,
    flashlightProp,
    scatteredCash,
  };
}
