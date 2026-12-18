import * as THREE from "three";
import { buildWhatIfCharacter, WhatIfCharacterRig } from "../engine/character";
import {
  clayMat,
  createCorkboardTexture,
  createStylizedMesh,
  createWarmWoodTexture,
  createWhiteboardTexture,
} from "../engine/materials";

export interface ClassroomWorld {
  root: THREE.Group;
  doorPivot: THREE.Group;
  schoolBus: THREE.Group;
  busSmokePuffs: THREE.Group[];
  classmates: WhatIfCharacterRig[];
}

/**
 * Builds the warm pastel lavender classroom directly inspired by reference6.mp4:
 * - Lavender upper walls + deeper purple lower wainscot + blonde wood floor
 * - Whiteboard with red graph curve & green triangle ("Nov 7")
 * - Purple classroom door swinging into the room
 * - Bookshelf with colorful books & green potted plant
 * - Cork bulletin board + glowing warm fairy light string (gorgeous bokeh in close-ups!)
 * - Teacher desk + 6 student desks with chairs & open laptops + 4 seated classmates
 * - Arched sunlit right-wall windows looking out onto green trees & animated yellow school bus!
 */
export function buildClassroomWorld(): ClassroomWorld {
  const root = new THREE.Group();

  const floorWood = createWarmWoodTexture("#d9b48f", "#c29972");
  floorWood.repeat.set(6, 6);
  const deskWood = createWarmWoodTexture("#dba678", "#c28c5c");

  const wallUpperMat = clayMat("#c7bedb", { roughness: 0.85 });
  const wallLowerMat = clayMat("#9486b8", { roughness: 0.82 });
  const trimMat = clayMat("#f0eef5", { roughness: 0.7 });
  const doorMat = clayMat("#8166b0", { roughness: 0.72 });
  const woodDeskMat = clayMat("#ffffff", { map: deskWood, roughness: 0.68 });
  const metalLegMat = clayMat("#6b6978", { roughness: 0.45, metalness: 0.3 });

  // 1. Floor & Ceiling
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 12),
    clayMat("#ffffff", { map: floorWood, roughness: 0.75 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 12),
    clayMat("#ebe7f2", { roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 4.2;
  root.add(ceiling);

  // 2. Front Wall (z = -4.2) — Whiteboard + Doorway + Bookshelf
  const frontUpper = new THREE.Mesh(new THREE.BoxGeometry(14, 3.0, 0.2), wallUpperMat);
  frontUpper.position.set(0, 2.7, -4.2);
  frontUpper.receiveShadow = true;
  root.add(frontUpper);

  const frontLower = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 0.22), wallLowerMat);
  frontLower.position.set(0, 0.6, -4.2);
  frontLower.receiveShadow = true;
  root.add(frontLower);

  // Whiteboard (left-center of front wall)
  const wbFrame = createStylizedMesh(new THREE.BoxGeometry(3.55, 1.72, 0.08), trimMat, { outline: 0.008 });
  wbFrame.position.set(-2.35, 2.25, -4.05);
  root.add(wbFrame);

  const wbSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(3.38, 1.56),
    clayMat("#ffffff", { map: createWhiteboardTexture(), roughness: 0.4 })
  );
  wbSurface.position.set(-2.35, 2.25, -4.0);
  root.add(wbSurface);

  // Colorful pastel squares above whiteboard
  const squareCols = ["#f2994a", "#f2c94c", "#eb5757", "#56ccf2", "#6fcf97"];
  squareCols.forEach((col, i) => {
    const sq = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.03), clayMat(col, { roughness: 0.75 }));
    sq.position.set(-3.6 + i * 0.36, 3.35, -4.06);
    root.add(sq);
  });

  // Warm Glowing Wall Sconce next to whiteboard (subtle cozy pinpoint glow like reference6 r_01!)
  const sconceGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.18, 0.06),
    clayMat("#fff0c4", { emissive: "#ffd27a", emissiveIntensity: 1.25, roughness: 0.25 })
  );
  sconceGlow.position.set(-0.28, 2.22, -4.05);
  root.add(sconceGlow);
  const sconceLight = new THREE.PointLight(0xffcf82, 1.8, 5.5, 2.0);
  sconceLight.position.set(-0.28, 2.22, -3.82);
  root.add(sconceLight);

  // Hallway dim-warm cutout behind door (x = 2.4, z = -4.2)
  const hallway = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 2.45),
    clayMat("#8c8894", { roughness: 0.9 })
  );
  hallway.position.set(2.35, 1.225, -4.07);
  root.add(hallway);

  // Purple Door Frame & Swinging Door
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.78, 0, -4.02);
  doorPivot.rotation.y = -1.25; // swung open into classroom!
  root.add(doorPivot);

  const doorPanel = createStylizedMesh(new THREE.BoxGeometry(1.1, 2.38, 0.07), doorMat, { outline: 0.009 });
  doorPanel.position.set(0.55, 1.19, 0);
  doorPivot.add(doorPanel);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), clayMat("#e6d5b8", { roughness: 0.35, metalness: 0.4 }));
  knob.position.set(0.95, 1.1, 0.06);
  doorPivot.add(knob);

  // Bookshelf between whiteboard & door (x = 0.45, z = -3.85)
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(0.45, 0, -3.85);
  root.add(shelfGroup);

  const shelfBody = createStylizedMesh(new THREE.BoxGeometry(1.15, 1.48, 0.42), clayMat("#b57343", { roughness: 0.72 }), { outline: 0.008 });
  shelfBody.position.y = 0.74;
  shelfGroup.add(shelfBody);

  // Colorful books on two shelves
  const bookCols = ["#eb5757", "#2f80ed", "#f2c94c", "#27ae60", "#9b51e0", "#f2994a", "#56ccf2"];
  for (let row = 0; row < 2; row++) {
    const sy = 0.48 + row * 0.56;
    for (let b = 0; b < 7; b++) {
      const bh = 0.24 + ((b * 7 + row * 3) % 4) * 0.03;
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.11, bh, 0.28), clayMat(bookCols[(b + row * 2) % bookCols.length]));
      book.position.set(-0.42 + b * 0.14, sy + bh / 2, 0.08);
      shelfGroup.add(book);
    }
  }

  // Cute potted plant on top of bookshelf
  const pot = createStylizedMesh(new THREE.CylinderGeometry(0.14, 0.10, 0.22, 14), clayMat("#d97c48"), { outline: 0.006 });
  pot.position.set(-0.28, 1.59, 0);
  shelfGroup.add(pot);
  const bush1 = createStylizedMesh(new THREE.SphereGeometry(0.18, 14, 12), clayMat("#72bf54"), { outline: 0.007 });
  bush1.position.set(-0.28, 1.82, 0);
  const bush2 = createStylizedMesh(new THREE.SphereGeometry(0.14, 12, 10), clayMat("#82cf64"), { outline: 0.006 });
  bush2.position.set(-0.18, 1.92, 0.04);
  shelfGroup.add(bush1, bush2);

  // 3. Back Wall (z = +5.2) — Cork Bulletin Board & Glowing Fairy Lights!
  // (Visible behind the student in Shot 2 Close-Up — melts into DREAMY BOKEH!)
  const backWallUpper = new THREE.Mesh(new THREE.BoxGeometry(14, 3.0, 0.2), wallUpperMat);
  backWallUpper.position.set(0, 2.7, 5.2);
  root.add(backWallUpper);
  const backWallLower = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 0.22), wallLowerMat);
  backWallLower.position.set(0, 0.6, 5.2);
  root.add(backWallLower);

  const corkFrame = createStylizedMesh(new THREE.BoxGeometry(3.8, 1.65, 0.08), clayMat("#a86d3d"), { outline: 0.008 });
  corkFrame.position.set(0.8, 2.25, 5.05);
  root.add(corkFrame);

  const corkFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.48),
    clayMat("#ffffff", { map: createCorkboardTexture(), roughness: 0.85 })
  );
  corkFace.rotation.y = Math.PI;
  corkFace.position.set(0.8, 2.25, 4.99);
  root.add(corkFace);

  // Glowing Warm Fairy Lights strung across back wall AND above whiteboard!
  // High emissiveIntensity (>1) triggers UnrealBloomPass for dreamy bokeh halos (reference6 r_02)!
  const bulbMat = clayMat("#fff6d4", { emissive: "#ffdf99", emissiveIntensity: 2.5, roughness: 0.1 });
  const addFairyString = (x0: number, x1: number, yTop: number, z: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const p = i / (count - 1);
      const bx = x0 + (x1 - x0) * p;
      const sag = Math.sin(p * Math.PI) * 0.30;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), bulbMat);
      bulb.position.set(bx, yTop - sag, z);
      root.add(bulb);
    }
  };
  addFairyString(-1.4, 3.2, 2.85, 4.92, 16);
  addFairyString(-4.1, -0.5, 3.15, -3.95, 12);

  // 4. Right Wall (x = +4.8) with Arched Sunlit Window Opening!
  // Build wall panels leaving a crisp window opening from z = -1.8 to z = +0.6, y = 1.15 to 3.15
  const rWallBot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.2, 12), wallLowerMat);
  rWallBot.position.set(4.8, 0.6, 0.5);
  root.add(rWallBot);

  const rWallTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.1, 12), wallUpperMat);
  rWallTop.position.set(4.8, 3.65, 0.5);
  root.add(rWallTop);

  const rWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.0, 3.2), wallUpperMat);
  rWallFront.position.set(4.8, 2.15, -3.4);
  root.add(rWallFront);

  const rWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.0, 5.2), wallUpperMat);
  rWallBack.position.set(4.8, 2.15, 3.2);
  root.add(rWallBack);

  // Window mullions, sill & arched header frame (matches reference6 r_03!)
  const sill = createStylizedMesh(new THREE.BoxGeometry(0.38, 0.08, 2.55), trimMat, { outline: 0.005 });
  sill.position.set(4.76, 1.18, -0.6);
  root.add(sill);

  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 0.06), trimMat);
  mullionV.position.set(4.78, 2.15, -0.6);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 2.45), trimMat);
  mullionH.position.set(4.78, 2.15, -0.6);
  root.add(mullionV, mullionH);

  // Subtle pastel city building across the street outside the window (matches r_03!)
  const cityBldg = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 5.5, 6.5),
    clayMat("#b7b5d4", { roughness: 0.9 })
  );
  cityBldg.position.set(12.2, 2.75, -0.8);
  root.add(cityBldg);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const cw = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.9), clayMat("#8e99bf", { roughness: 0.7 }));
      cw.rotation.y = -Math.PI / 2;
      cw.position.set(11.58, 1.45 + r * 1.45, -2.5 + c * 1.15);
      root.add(cw);
    }
  }

  // Left Wall (x = -5.2)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 12), wallUpperMat);
  leftWall.position.set(-5.2, 2.1, 0.5);
  root.add(leftWall);

  // 5. Outdoor Street, Sky, Trees & Animated Yellow School Bus (outside Right Window x = +7.5..+12)
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12),
    new THREE.MeshBasicMaterial({ color: 0xcbe8ff })
  );
  skyPlane.rotation.y = -Math.PI / 2;
  skyPlane.position.set(13.5, 4.5, -0.5);
  root.add(skyPlane);

  const streetPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 20),
    clayMat("#888d9c", { roughness: 0.9 })
  );
  streetPlane.rotation.x = -Math.PI / 2;
  streetPlane.position.set(9.5, -0.05, 0);
  root.add(streetPlane);

  // Cartoon green trees outside window
  const makeOutTree = (x: number, z: number) => {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.6, 10), clayMat("#8a6240"));
    tr.position.y = 0.8;
    const c1 = createStylizedMesh(new THREE.SphereGeometry(0.85, 16, 14), clayMat("#72c45a"), { outline: 0.015 });
    c1.position.y = 2.2;
    const c2 = createStylizedMesh(new THREE.SphereGeometry(0.65, 14, 12), clayMat("#84d46c"), { outline: 0.012 });
    c2.position.set(0.1, 2.8, 0.45);
    t.add(tr, c1, c2);
    root.add(t);
  };
  makeOutTree(10.8, -2.5);
  makeOutTree(11.2, 1.6);

  // Yellow Cartoon School Bus (drives along Z outside the window, coughs & stops in Shot 3!)
  const schoolBus = new THREE.Group();
  schoolBus.position.set(8.2, 0.0, -0.6);
  root.add(schoolBus);

  const busYellow = clayMat("#f2c238", { roughness: 0.55 });
  const busStripe = clayMat("#2e3038", { roughness: 0.65 });
  const busGlass = clayMat("#7db3cf", { roughness: 0.25 });
  const busRoof = clayMat("#f7f4ec", { roughness: 0.6 });

  const busBody = createStylizedMesh(new THREE.BoxGeometry(1.45, 1.42, 3.6), busYellow, { outline: 0.016 });
  busBody.position.y = 1.15;
  schoolBus.add(busBody);

  const roofCap = createStylizedMesh(new THREE.BoxGeometry(1.42, 0.22, 3.55), busRoof, { outline: 0.012 });
  roofCap.position.y = 1.95;
  schoolBus.add(roofCap);

  // Black stripe & side windows
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 3.62), busStripe);
  stripe.position.y = 0.95;
  schoolBus.add(stripe);

  for (let w = 0; w < 4; w++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.49, 0.48, 0.62), busGlass);
    win.position.set(0, 1.48, -1.2 + w * 0.8);
    schoolBus.add(win);
  }

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16);
  const wheelMat = clayMat("#2a2a30", { roughness: 0.85 });
  for (const wz of [-1.1, 1.1]) {
    for (const wx of [-0.68, 0.68]) {
      const wh = createStylizedMesh(wheelGeo, wheelMat, { outline: 0.01 });
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.36, wz);
      schoolBus.add(wh);
    }
  }

  // Rising White Cartoon Smoke Clouds from Bus Hood!
  const busSmokePuffs: THREE.Group[] = [];
  const smokeMat = clayMat("#f2f4f7", { roughness: 0.9 });
  for (let i = 0; i < 6; i++) {
    const puff = createStylizedMesh(new THREE.SphereGeometry(0.28 + (i % 2) * 0.08, 14, 12), smokeMat, { outline: 0.012 });
    puff.scale.setScalar(0.001);
    puff.position.set(-0.2, 1.5, 1.6);
    schoolBus.add(puff);
    busSmokePuffs.push(puff);
  }

  // 6. Teacher's Wooden Desk (front-left)
  const teacherDesk = new THREE.Group();
  teacherDesk.position.set(-2.4, 0, -2.0);
  root.add(teacherDesk);

  const tdTop = createStylizedMesh(new THREE.BoxGeometry(1.85, 0.10, 0.92), woodDeskMat, { outline: 0.008 });
  tdTop.position.y = 0.88;
  const tdFront = createStylizedMesh(new THREE.BoxGeometry(1.78, 0.82, 0.82), woodDeskMat, { outline: 0.008 });
  tdFront.position.y = 0.44;
  teacherDesk.add(tdTop, tdFront);

  // Cute coffee mug on teacher desk
  const mug = createStylizedMesh(new THREE.CylinderGeometry(0.06, 0.055, 0.12, 12), clayMat("#f29d7e"), { outline: 0.005 });
  mug.position.set(-0.65, 0.99, 0.15);
  teacherDesk.add(mug);

  // 7. Student Desks, Chairs, Laptops & 4 Seated Classmates
  const makeStudentDesk = (x: number, z: number, chairColor: string) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    root.add(g);

    const top = createStylizedMesh(new THREE.BoxGeometry(1.05, 0.07, 0.65), woodDeskMat, { outline: 0.007 });
    top.position.y = 0.72;
    g.add(top);

    for (const lx of [-0.45, 0.45]) {
      for (const lz of [-0.26, 0.26]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), metalLegMat);
        leg.position.set(lx, 0.36, lz);
        g.add(leg);
      }
    }

    // Open Silver Laptop on Desk
    const lapBase = createStylizedMesh(new THREE.BoxGeometry(0.42, 0.025, 0.28), clayMat("#d8dce6", { roughness: 0.4 }), { outline: 0.005 });
    lapBase.position.set(0, 0.768, 0.05);
    const lapScreen = createStylizedMesh(new THREE.BoxGeometry(0.42, 0.28, 0.02), clayMat("#d8dce6", { roughness: 0.4 }), { outline: 0.005 });
    lapScreen.position.set(0, 0.89, -0.10);
    lapScreen.rotation.x = -0.22;
    const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.22), new THREE.MeshBasicMaterial({ color: 0xebf2fc }));
    screenGlow.position.set(0, 0.89, -0.088);
    screenGlow.rotation.x = -0.22;
    g.add(lapBase, lapScreen, screenGlow);

    // Student Chair behind desk
    const chairMat = clayMat(chairColor, { roughness: 0.7 });
    const seat = createStylizedMesh(new THREE.BoxGeometry(0.46, 0.05, 0.44), chairMat, { outline: 0.006 });
    seat.position.set(0, 0.44, 0.54);
    const back = createStylizedMesh(new THREE.BoxGeometry(0.46, 0.46, 0.05), chairMat, { outline: 0.006 });
    back.position.set(0, 0.68, 0.74);
    g.add(seat, back);
  };

  const classmates: WhatIfCharacterRig[] = [];
  const studentConfigs: Array<{
    x: number;
    z: number;
    chair: string;
    skin: string;
    outfit: string;
    hair: "bun" | "none";
    hairCol: string;
  }> = [
    { x: -1.65, z: 0.65, chair: "#5d9bd5", skin: "#e5c5b0", outfit: "#a8aebf", hair: "bun", hairCol: "#9c9aa6" },
    { x: 0.35, z: 0.65, chair: "#68b588", skin: "#c8956e", outfit: "#7d9fc2", hair: "bun", hairCol: "#3a3240" },
    { x: 2.35, z: 0.65, chair: "#5d9bd5", skin: "#8a5a44", outfit: "#b0a2c7", hair: "bun", hairCol: "#26202b" },
    { x: -0.65, z: 2.45, chair: "#e08e79", skin: "#f0d2bc", outfit: "#92b5a8", hair: "bun", hairCol: "#806654" },
    { x: 1.45, z: 2.45, chair: "#5d9bd5", skin: "#d9a986", outfit: "#c49e8a", hair: "none", hairCol: "#4a3e38" },
  ];

  for (const sc of studentConfigs) {
    makeStudentDesk(sc.x, sc.z, sc.chair);
    const mate = buildWhatIfCharacter({
      skinColor: sc.skin,
      outfitStyle: "student",
      outfitColor: sc.outfit,
      hairStyle: sc.hair,
      hairColor: sc.hairCol,
    });
    mate.root.position.set(sc.x, 0.02, sc.z + 0.54);
    mate.root.rotation.y = Math.PI; // facing front whiteboard
    // Seated pose
    mate.hips.position.y = 0.48;
    mate.leftHip.rotation.x = -1.45;
    mate.rightHip.rotation.x = -1.45;
    mate.leftKnee.rotation.x = 1.45;
    mate.rightKnee.rotation.x = 1.45;
    mate.leftShoulder.rotation.x = -0.65;
    mate.rightShoulder.rotation.x = -0.65;
    mate.face.update({ expression: "happy" });
    root.add(mate.root);
    classmates.push(mate);
  }

  return {
    root,
    doorPivot,
    schoolBus,
    busSmokePuffs,
    classmates,
  };
}
