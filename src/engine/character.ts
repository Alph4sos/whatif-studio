import * as THREE from "three";
import { createFaceRig, FaceRig } from "./faceRig";
import { clayMat, createStylizedMesh } from "./materials";

export interface WhatIfCharacterConfig {
  skinColor: string;
  outfitStyle: "hoodie" | "teacher" | "student";
  outfitColor: string;
  pantsColor?: string;
  hairStyle?: "none" | "bun" | "teacher_sides";
  hairColor?: string;
  glasses?: boolean;
  mustacheColor?: string;
  blush?: boolean;
}

export interface WhatIfCharacterRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  face: FaceRig;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
}

/**
 * Reusable sphere-head stick-hybrid character matching reference6.mp4:
 * smooth matte porcelain sphere head with 2D animated face rig, thin stick neck & limbs,
 * rounded white mittens & chunky sneakers, and clean stylized hoodie/blazer outfits.
 */
export function buildWhatIfCharacter(cfg: WhatIfCharacterConfig): WhatIfCharacterRig {
  const root = new THREE.Group();

  const skinMat = clayMat(cfg.skinColor, { roughness: 0.6 });
  const outfitMat = clayMat(cfg.outfitColor, { roughness: 0.78 });
  const pantsMat = clayMat(cfg.pantsColor ?? "#5e5a66", { roughness: 0.82 });
  const stickMat = clayMat("#e6e2e8", { roughness: 0.65 });
  const shoeMat = clayMat("#f2f0f5", { roughness: 0.55 });
  const whiteMat = clayMat("#f7f6fa", { roughness: 0.55 });

  const face = createFaceRig({
    skinColor: cfg.skinColor,
    mustacheColor: cfg.mustacheColor,
    blush: cfg.blush ?? true,
  });
  const headMat = clayMat("#ffffff", { map: face.texture, roughness: 0.56 });

  const hips = new THREE.Group();
  hips.position.y = 0.68;
  root.add(hips);

  // Torso
  const torso = new THREE.Group();
  hips.add(torso);

  if (cfg.outfitStyle === "hoodie") {
    // Orange zip-up hoodie with smooth rounded shoulders, collar, white zipper, drawstrings & pockets!
    const bodyGeo = new THREE.CylinderGeometry(0.16, 0.21, 0.46, 22);
    const body = createStylizedMesh(bodyGeo, outfitMat, { outline: 0.005 });
    body.position.y = 0.23;
    body.scale.set(1.06, 1, 0.78);
    torso.add(body);

    // Smooth dome shoulder cap (eliminates sharp cylinder rim!)
    const shoulderDome = createStylizedMesh(
      new THREE.SphereGeometry(0.175, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      outfitMat,
      { outline: 0.005 }
    );
    shoulderDome.position.y = 0.44;
    shoulderDome.scale.set(1.08, 0.68, 0.78);
    torso.add(shoulderDome);

    // Hood collar around neck
    const collarGeo = new THREE.TorusGeometry(0.135, 0.04, 12, 22);
    const collar = createStylizedMesh(collarGeo, outfitMat, { outline: 0.004 });
    collar.rotation.x = Math.PI / 2 + 0.12;
    collar.position.set(0, 0.54, -0.01);
    torso.add(collar);

    // White zipper strip
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.50, 0.02), whiteMat);
    zip.position.set(0, 0.27, 0.158);
    torso.add(zip);

    // Two hoodie drawstrings + metal tips
    for (const s of [-1, 1]) {
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 8), whiteMat);
      str.position.set(s * 0.042, 0.44, 0.165);
      torso.add(str);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.025, 8), clayMat("#d4a46a", { roughness: 0.35, metalness: 0.4 }));
      tip.position.set(s * 0.042, 0.355, 0.165);
      torso.add(tip);
    }

    // Kangaroo front pockets (left & right of zipper)
    for (const s of [-1, 1]) {
      const pocket = createStylizedMesh(new THREE.BoxGeometry(0.12, 0.15, 0.04), outfitMat, { outline: 0.004 });
      pocket.position.set(s * 0.095, 0.13, 0.155);
      torso.add(pocket);
    }
  } else if (cfg.outfitStyle === "teacher") {
    // Brown blazer jacket with smooth rounded shoulders, white shirt V, red bowtie & 2 blazer buttons!
    const blazer = createStylizedMesh(new THREE.CylinderGeometry(0.17, 0.205, 0.48, 22), outfitMat, { outline: 0.005 });
    blazer.position.y = 0.24;
    blazer.scale.set(1.06, 1, 0.78);
    torso.add(blazer);

    const tDome = createStylizedMesh(
      new THREE.SphereGeometry(0.18, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      outfitMat,
      { outline: 0.005 }
    );
    tDome.position.y = 0.46;
    tDome.scale.set(1.06, 0.65, 0.78);
    torso.add(tDome);

    // White shirt triangle on chest
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.04), whiteMat);
    shirt.position.set(0, 0.38, 0.145);
    torso.add(shirt);

    // Two tiny dark blazer buttons
    const btnMat = clayMat("#2c2228", { roughness: 0.4 });
    for (const by of [0.18, 0.27]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), btnMat);
      btn.position.set(0, by, 0.165);
      torso.add(btn);
    }

    // Red bowtie
    const bowMat = clayMat("#c93a32", { roughness: 0.65 });
    const bowL = createStylizedMesh(new THREE.ConeGeometry(0.045, 0.075, 10), bowMat, { outline: 0.004 });
    bowL.rotation.z = -Math.PI / 2;
    bowL.position.set(-0.04, 0.51, 0.175);
    const bowR = createStylizedMesh(new THREE.ConeGeometry(0.045, 0.075, 10), bowMat, { outline: 0.004 });
    bowR.rotation.z = Math.PI / 2;
    bowR.position.set(0.04, 0.51, 0.175);
    const bowC = createStylizedMesh(new THREE.SphereGeometry(0.022, 10, 10), bowMat, { outline: 0.003 });
    bowC.position.set(0, 0.51, 0.18);
    torso.add(bowL, bowR, bowC);
  } else {
    // Clean pastel student sweater with smooth dome shoulders
    const sweater = createStylizedMesh(new THREE.CylinderGeometry(0.16, 0.20, 0.46, 18), outfitMat, { outline: 0.004 });
    sweater.position.y = 0.23;
    sweater.scale.set(1.02, 1, 0.76);
    torso.add(sweater);
    const sDome = createStylizedMesh(
      new THREE.SphereGeometry(0.168, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      outfitMat,
      { outline: 0.004 }
    );
    sDome.position.y = 0.44;
    sDome.scale.set(1.02, 0.65, 0.76);
    torso.add(sDome);
  }

  // Thin Stick Neck (signature reference6 proportion!)
  const neck = createStylizedMesh(new THREE.CylinderGeometry(0.028, 0.032, 0.16, 12), stickMat, { outline: 0.005 });
  neck.position.y = 0.64;
  torso.add(neck);

  // Big Smooth Porcelain Sphere Head!
  const head = new THREE.Group();
  head.position.y = 0.72;
  torso.add(head);

  const headGeo = new THREE.SphereGeometry(0.275, 28, 22);
  const headMesh = new THREE.Mesh(headGeo, headMat);
  headMesh.rotation.y = -Math.PI / 2; // aligns u=0.5 directly to +Z front!
  headMesh.position.y = 0.25;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Ultra-fine dark-plum head silhouette rim (~1px feel, letting 3D clay shading shine!)
  const headOutline = new THREE.Mesh(headGeo, clayMat("#2c2236", { roughness: 1, side: THREE.BackSide }));
  headOutline.position.y = 0.25;
  headOutline.scale.setScalar(1.012);
  head.add(headOutline);

  // Optional Hair Styles
  const hairMat = clayMat(cfg.hairColor ?? "#9a95a3", { roughness: 0.78 });
  if (cfg.hairStyle === "bun") {
    const cap = createStylizedMesh(
      new THREE.SphereGeometry(0.285, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat,
      { outline: 0.008 }
    );
    cap.position.set(0, 0.26, -0.02);
    cap.rotation.x = -0.35;
    head.add(cap);

    const bun = createStylizedMesh(new THREE.SphereGeometry(0.11, 16, 14), hairMat, { outline: 0.007 });
    bun.position.set(0, 0.53, -0.08);
    head.add(bun);
  } else if (cfg.hairStyle === "teacher_sides") {
    // Classic side hair puffs on bald teacher head!
    for (const s of [-1, 1]) {
      const puff = createStylizedMesh(new THREE.SphereGeometry(0.075, 14, 12), hairMat, { outline: 0.006 });
      puff.position.set(s * 0.265, 0.27, -0.02);
      puff.scale.set(0.65, 1.05, 1.15);
      head.add(puff);
    }
  }

  // Optional Sleek Thin Rectangular Teacher Glasses (matches reference6 r_04!)
  if (cfg.glasses) {
    const frameMat = clayMat("#332c36", { roughness: 0.35, metalness: 0.4 });
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.242, 0.268);
    head.add(glassesGroup);

    for (const s of [-1, 1]) {
      const lx = s * 0.078;
      // Thin rectangular wireframe (4 tiny bars)
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.007, 0.007), frameMat);
      top.position.set(lx, 0.032, 0);
      const bot = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.007, 0.007), frameMat);
      bot.position.set(lx, -0.032, 0);
      const lBar = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.068, 0.007), frameMat);
      lBar.position.set(lx - 0.05, 0, 0);
      const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.068, 0.007), frameMat);
      rBar.position.set(lx + 0.05, 0, 0);
      glassesGroup.add(top, bot, lBar, rBar);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.007, 0.007), frameMat);
    bridge.position.y = 0.01;
    glassesGroup.add(bridge);
  }

  // Arms (hoodie sleeves or blazer sleeves + rounded white mittens!)
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.21, 0.48, 0);
    torso.add(shoulder);

    const upper = createStylizedMesh(new THREE.CapsuleGeometry(0.048, 0.16, 6, 12), outfitMat, { outline: 0.007 });
    upper.position.y = -0.11;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.22;
    shoulder.add(elbow);

    const fore = createStylizedMesh(new THREE.CapsuleGeometry(0.042, 0.16, 6, 12), outfitMat, { outline: 0.007 });
    fore.position.y = -0.11;
    elbow.add(fore);

    // Rounded white cartoon mitten hand
    const hand = createStylizedMesh(new THREE.SphereGeometry(0.058, 14, 12), whiteMat, { outline: 0.007 });
    hand.position.y = -0.23;
    hand.scale.set(0.95, 1.1, 0.85);
    elbow.add(hand);

    return { shoulder, elbow };
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs (thin stylized legs + chunky white sneakers!)
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.09, 0.02, 0);
    hips.add(hip);

    const thigh = createStylizedMesh(new THREE.CapsuleGeometry(0.036, 0.24, 6, 10), pantsMat, { outline: 0.006 });
    thigh.position.y = -0.16;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.32;
    hip.add(knee);

    const shin = createStylizedMesh(new THREE.CapsuleGeometry(0.032, 0.24, 6, 10), pantsMat, { outline: 0.006 });
    shin.position.y = -0.16;
    knee.add(shin);

    // Chunky white sneaker
    const shoe = createStylizedMesh(new THREE.CapsuleGeometry(0.056, 0.10, 6, 12), shoeMat, { outline: 0.007 });
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.32, 0.045);
    shoe.scale.set(1.0, 1.0, 0.78);
    knee.add(shoe);

    return { hip, knee };
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return {
    root,
    hips,
    torso,
    head,
    face,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
  };
}
