import * as THREE from "three";
import { createHeroFaceRig, HeroEyeStyle, HeroExpression, HeroFaceRig } from "./heroFaceRig";
import {
  fleeceMat,
  getZipperTexture,
  makeOutlinedPart,
  metalDetailMat,
  porcelainMat,
} from "./heroMaterials";

export type HeroNeckStyle = "charcoal" | "porcelain";
export type HeroLegStyle = "joggers" | "classic_white";

export type HeroPosePreset =
  | "idle"
  | "phone_glow"
  | "walk"
  | "shrug"
  | "cash_envelope"
  | "waving_taxi"
  | "reading_book"
  | "panic_burst";

export interface NexalphHeroOptions {
  hoodieColor?: string;
  skinColor?: string;
  neckStyle?: HeroNeckStyle;
  legStyle?: HeroLegStyle;
  eyeStyle?: HeroEyeStyle;
  outlineMultiplier?: number; // 0 = pure Blender clay, 1 = subtle Freestyle, 1.8 = bold 2.5D
  pocketPhone?: boolean;
}

export interface NexalphHeroRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  face: HeroFaceRig;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  leftHandAnchor: THREE.Group;
  rightHandAnchor: THREE.Group;
  pocketPhoneGroup: THREE.Group;
  /** Runtime customization controls for Stage 2 Hero Lab & live scenes */
  setHoodieColor: (hex: string) => void;
  setOutlineScale: (multiplier: number) => void;
  setNeckStyle: (style: HeroNeckStyle) => void;
  setLegStyle: (style: HeroLegStyle) => void;
  setPocketPhoneVisible: (visible: boolean) => void;
  dispose: () => void;
}

/**
 * NEXALPH STUDIO — MASTER HERO MASCOT (v2 — Blender/Pixar Clay + Freestyle Edition)
 *
 * Upgraded permanent channel mascot combining:
 * - Sculpted LatheGeometry royal-blue zip-up hoodie with soft ribbed bottom hem & fleece texture
 * - Draped layered hood resting behind the neck + dark V-neck undershirt peeking at zipper
 * - Crisp textured white zipper track with interlocking teeth + 3D brushed-metal slider pull
 * - Brass/gold grommets + naturally curved woven white drawstrings + glossy gold aglet caps
 * - Curved front kangaroo pockets + toggleable smartphone tucked in right pocket (ref6 detail!)
 * - Articulated sleeves with sculpted ribbed cuffs + white mitten hands with thumbs + prop anchors
 * - Stylized legs (Charcoal Joggers or Classic Porcelain) + chunky Pixar low-top sneakers
 * - Ultra-HD 2048x1024 animated face rig (10 expressions, Nexalph sclera or Ref6 ink eyes)
 */
export function buildNexalphHero(opts: NexalphHeroOptions = {}): NexalphHeroRig {
  const root = new THREE.Group();
  const outlineMeshes: THREE.Mesh[] = [];

  const skinHex = opts.skinColor ?? "#f1eee8";
  const hoodieHex = opts.hoodieColor ?? "#2b70e4";

  // Shared PBR Materials
  const hoodieMat = fleeceMat(hoodieHex);
  const hoodieShadeMat = fleeceMat(new THREE.Color(hoodieHex).multiplyScalar(0.84));
  const undershirtMat = new THREE.MeshStandardMaterial({ color: "#282630", roughness: 0.9 });
  const neckMat = porcelainMat(opts.neckStyle === "porcelain" ? "#eae7e2" : "#26252c", {
    roughness: 0.52,
  });
  const pantsMat = new THREE.MeshPhysicalMaterial({
    color: opts.legStyle === "classic_white" ? "#ebe8e4" : "#3a3f4f",
    roughness: 0.78,
    sheen: 0.15,
    sheenRoughness: 0.8,
  });
  const whiteMat = porcelainMat("#f7f6f4", { roughness: 0.58 });
  const sneakerBodyMat = porcelainMat("#f6f6f9", { roughness: 0.48 });
  const sneakerSoleMat = porcelainMat("#e4e6ee", { roughness: 0.65 });
  const sneakerAccentMat = fleeceMat(hoodieHex);
  const goldMetal = metalDetailMat("#e5b85b", 0.24);
  const silverMetal = metalDetailMat("#dde2ec", 0.28);
  const zipperMat = new THREE.MeshStandardMaterial({
    map: getZipperTexture(),
    roughness: 0.52,
    metalness: 0.08,
  });

  const face = createHeroFaceRig(skinHex);
  const headMat = porcelainMat("#ffffff", { map: face.texture, roughness: 0.54 });

  // =========================================================================
  // HIPS & TORSO ROOT
  // =========================================================================
  const hips = new THREE.Group();
  hips.position.y = 0.68;
  root.add(hips);

  const torso = new THREE.Group();
  hips.add(torso);

  // 1. Sculpted LatheGeometry Hoodie Torso (organic rounded shoulders + soft ribbed hem!)
  const torsoProfile = [
    new THREE.Vector2(0.01, 0.00),
    new THREE.Vector2(0.165, 0.005),
    new THREE.Vector2(0.205, 0.025),  // rounded hem underside
    new THREE.Vector2(0.214, 0.058),  // soft ribbed bottom cuff
    new THREE.Vector2(0.202, 0.075),  // subtle rib indent
    new THREE.Vector2(0.208, 0.140),  // belly fullness
    new THREE.Vector2(0.194, 0.300),  // ribcage taper
    new THREE.Vector2(0.178, 0.435),  // chest curve
    new THREE.Vector2(0.155, 0.505),  // shoulder slope
    new THREE.Vector2(0.105, 0.538),  // collar opening
    new THREE.Vector2(0.01, 0.540),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 32);
  const torsoMesh = makeOutlinedPart(torsoGeo, hoodieMat, outlineMeshes, { outline: 0.0046 });
  torsoMesh.scale.set(1.06, 1.0, 0.80);
  torso.add(torsoMesh);

  // Subtle ribbed hem accent seam line
  const hemRingGeo = new THREE.TorusGeometry(0.204, 0.012, 10, 32);
  const hemRing = new THREE.Mesh(hemRingGeo, hoodieShadeMat);
  hemRing.rotation.x = Math.PI / 2;
  hemRing.position.y = 0.068;
  hemRing.scale.set(1.06, 0.80, 1.0);
  torso.add(hemRing);

  // Recessed dark charcoal undershirt inside the collar V-opening (exact nexalph-logo!)
  const vNeckGeo = new THREE.SphereGeometry(0.088, 20, 14);
  const vNeck = new THREE.Mesh(vNeckGeo, undershirtMat);
  vNeck.position.set(0, 0.492, 0.015);
  vNeck.scale.set(0.95, 0.72, 0.92);
  torso.add(vNeck);

  // 2. LAYERED DRAPED HOOD & COLLAR (matches nexalph-logo.png & ref6_03.jpg back view!)
  const hoodGroup = new THREE.Group();
  torso.add(hoodGroup);

  // Sweeping outer hood collar roll wrapping around the neck from left front to right front
  const collarPts = [
    new THREE.Vector3(-0.062, 0.515, 0.128),
    new THREE.Vector3(-0.135, 0.542, 0.070),
    new THREE.Vector3(-0.152, 0.558, -0.028),
    new THREE.Vector3(-0.105, 0.562, -0.118),
    new THREE.Vector3(0.000, 0.556, -0.145),
    new THREE.Vector3(0.105, 0.562, -0.118),
    new THREE.Vector3(0.152, 0.558, -0.028),
    new THREE.Vector3(0.135, 0.542, 0.070),
    new THREE.Vector3(0.062, 0.515, 0.128),
  ];
  const collarCurve = new THREE.CatmullRomCurve3(collarPts);
  const collarTubeGeo = new THREE.TubeGeometry(collarCurve, 44, 0.044, 14, false);
  const collarFold = makeOutlinedPart(collarTubeGeo, hoodieMat, outlineMeshes, { outline: 0.0040 });
  hoodGroup.add(collarFold);

  // Secondary inner hood fold tucked neatly inside collar for layered depth
  const innerPts = collarPts.map((p, idx) => {
    const inward = idx === 0 || idx === collarPts.length - 1 ? 0.94 : 0.82;
    return new THREE.Vector3(p.x * inward, p.y + 0.015, p.z * inward - 0.01);
  });
  const innerCurve = new THREE.CatmullRomCurve3(innerPts);
  const innerTubeGeo = new THREE.TubeGeometry(innerCurve, 36, 0.028, 12, false);
  const innerFold = new THREE.Mesh(innerTubeGeo, hoodieShadeMat);
  innerFold.castShadow = true;
  innerFold.receiveShadow = true;
  hoodGroup.add(innerFold);

  // Plush folded hood pouch resting on his upper back (signature back silhouette from ref6_03!)
  const backHoodGeo = new THREE.SphereGeometry(0.148, 24, 18);
  const backHood = makeOutlinedPart(backHoodGeo, hoodieMat, outlineMeshes, { outline: 0.0042 });
  backHood.position.set(0, 0.485, -0.115);
  backHood.scale.set(1.18, 0.72, 0.72);
  backHood.rotation.x = 0.28;
  hoodGroup.add(backHood);

  // Subtle top hood crease on back pouch
  const backFoldGeo = new THREE.SphereGeometry(0.105, 18, 14);
  const backFold = makeOutlinedPart(backFoldGeo, hoodieShadeMat, outlineMeshes, { outline: 0.0032 });
  backFold.position.set(0, 0.525, -0.105);
  backFold.scale.set(1.12, 0.48, 0.58);
  hoodGroup.add(backFold);

  // 3. CRISP TEXTURED WHITE ZIPPER TRACK + 3D METALLIC PULL SLIDER
  // Follows the exact front chest curvature!
  const zipPts = [
    new THREE.Vector3(0, 0.025, 0.165),
    new THREE.Vector3(0, 0.085, 0.168),
    new THREE.Vector3(0, 0.220, 0.164),
    new THREE.Vector3(0, 0.360, 0.154),
    new THREE.Vector3(0, 0.470, 0.139),
  ];
  // Build curved ribbon strip for the zipper placket
  const zipWidth = 0.032;
  const zipSegs = 24;
  const zipCurve = new THREE.CatmullRomCurve3(zipPts);
  const zipPos: number[] = [];
  const zipUvs: number[] = [];
  const zipIdx: number[] = [];
  for (let i = 0; i <= zipSegs; i++) {
    const u = i / zipSegs;
    const p = zipCurve.getPoint(u);
    zipPos.push(p.x - zipWidth / 2, p.y, p.z + 0.005);
    zipPos.push(p.x + zipWidth / 2, p.y, p.z + 0.005);
    zipUvs.push(0, u, 1, u);
    if (i < zipSegs) {
      const a = i * 2;
      zipIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const zipGeo = new THREE.BufferGeometry();
  zipGeo.setAttribute("position", new THREE.Float32BufferAttribute(zipPos, 3));
  zipGeo.setAttribute("uv", new THREE.Float32BufferAttribute(zipUvs, 2));
  zipGeo.setIndex(zipIdx);
  zipGeo.computeVertexNormals();
  const zipMesh = new THREE.Mesh(zipGeo, zipperMat);
  zipMesh.castShadow = false;
  zipMesh.receiveShadow = true;
  torso.add(zipMesh);

  // 3D Brushed-Silver Zipper Slider + Pull Tab right below V-neck!
  const sliderGroup = new THREE.Group();
  sliderGroup.position.set(0, 0.452, 0.151);
  sliderGroup.rotation.x = -0.14;
  const sliderBox = makeOutlinedPart(
    new THREE.BoxGeometry(0.022, 0.028, 0.016),
    silverMetal,
    outlineMeshes,
    { outline: 0.0022 }
  );
  const pullTab = makeOutlinedPart(
    new THREE.BoxGeometry(0.018, 0.042, 0.008),
    silverMetal,
    outlineMeshes,
    { outline: 0.0022 }
  );
  pullTab.position.set(0, -0.028, 0.008);
  pullTab.rotation.x = -0.18;
  sliderGroup.add(sliderBox, pullTab);
  torso.add(sliderGroup);

  // 4. BRASS GROMMET EYELETS + NATURALLY DRAPED WOVEN DRAWSTRINGS + GOLD AGLETS
  for (const side of [-1, 1]) {
    // Metal grommet ring
    const grommet = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0038, 10, 18), goldMetal);
    grommet.position.set(side * 0.056, 0.495, 0.142);
    grommet.rotation.y = side * 0.30;
    grommet.rotation.x = -0.18;
    torso.add(grommet);

    // Organic drooping white drawstring cord
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.056, 0.495, 0.143),
      new THREE.Vector3(side * 0.062, 0.440, 0.162),
      new THREE.Vector3(side * 0.059, 0.375, 0.169),
      new THREE.Vector3(side * 0.061, 0.315, 0.170),
    ]);
    const cordGeo = new THREE.TubeGeometry(cordCurve, 18, 0.0085, 10, false);
    const cord = makeOutlinedPart(cordGeo, whiteMat, outlineMeshes, { outline: 0.0026 });
    torso.add(cord);

    // Glossy chunky rounded metallic gold aglet cap (signature ref6_07 + nexalph-logo!)
    const agletGeo = new THREE.CapsuleGeometry(0.0115, 0.024, 6, 12);
    const aglet = makeOutlinedPart(agletGeo, goldMetal, outlineMeshes, { outline: 0.0028 });
    aglet.position.set(side * 0.061, 0.296, 0.170);
    torso.add(aglet);
  }

  // 5. CONTOURED FRONT KANGAROO POCKETS + OPTIONAL TUCKED SMARTPHONE (ref6_07!)
  for (const side of [-1, 1]) {
    const pocketGroup = new THREE.Group();
    pocketGroup.position.set(side * 0.105, 0.155, 0.144);
    pocketGroup.rotation.y = side * 0.36;

    // Rounded bevel-feel pocket slab hugging the front belly
    const pBodyGeo = new THREE.BoxGeometry(0.118, 0.148, 0.036);
    const pBody = makeOutlinedPart(pBodyGeo, hoodieMat, outlineMeshes, { outline: 0.0036 });
    pocketGroup.add(pBody);

    // Subtle raised top pocket lip rim
    const pLip = new THREE.Mesh(new THREE.BoxGeometry(0.120, 0.016, 0.040), hoodieShadeMat);
    pLip.position.set(0, 0.072, 0.002);
    pocketGroup.add(pLip);

    torso.add(pocketGroup);
  }

  // Toggleable sleek smartphone peeking out of hero's right front pocket (iconic ref6_07!)
  const pocketPhoneGroup = new THREE.Group();
  pocketPhoneGroup.position.set(-0.105, 0.238, 0.150);
  pocketPhoneGroup.rotation.set(-0.08, -0.36, 0.06);
  const ppBody = makeOutlinedPart(
    new THREE.BoxGeometry(0.078, 0.115, 0.014),
    new THREE.MeshStandardMaterial({ color: "#2b303c", roughness: 0.32, metalness: 0.55 }),
    outlineMeshes,
    { outline: 0.0026 }
  );
  const ppScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.066, 0.098),
    new THREE.MeshStandardMaterial({
      color: "#3d4659",
      emissive: "#223355",
      emissiveIntensity: 0.35,
      roughness: 0.2,
    })
  );
  ppScreen.position.z = 0.0075;
  pocketPhoneGroup.add(ppBody, ppScreen);
  pocketPhoneGroup.visible = opts.pocketPhone ?? true;
  torso.add(pocketPhoneGroup);

  // =========================================================================
  // NECK & BIG MATTE PORCELAIN SPHERE HEAD
  // =========================================================================
  const neckGeo = new THREE.CylinderGeometry(0.029, 0.033, 0.175, 16);
  const neck = makeOutlinedPart(neckGeo, neckMat, outlineMeshes, { outline: 0.0036 });
  neck.position.y = 0.625;
  torso.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.715;
  torso.add(head);

  const headGeo = new THREE.SphereGeometry(0.282, 40, 30);
  const headMesh = new THREE.Mesh(headGeo, headMat);
  headMesh.rotation.y = -Math.PI / 2; // aligns face canvas u=0.5 directly to +Z front!
  headMesh.position.y = 0.258;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Controllable ultra-fine Freestyle silhouette rim around sphere head
  const headOutline = makeOutlinedPart(headGeo, headMat, outlineMeshes, {
    outline: 0.0038,
    castShadow: false,
    receiveShadow: false,
  });
  // Keep only the outline hull from helper to avoid double-rendering head sphere
  const headHull = headOutline.children[1] as THREE.Mesh;
  headHull.position.y = 0.258;
  head.add(headHull);

  // =========================================================================
  // ARTICULATED ARMS + RIBBED CUFFS + SCULPTED MITTEN HANDS (WITH THUMBS!)
  // =========================================================================
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    // Tucked smoothly into the hoodie shoulder slope (zero bulbous robot-ball joint!)
    shoulder.position.set(side * 0.172, 0.442, -0.008);
    torso.add(shoulder);

    // Upper sleeve (smooth tapered capsule emerging seamlessly from shoulder slope)
    const upper = makeOutlinedPart(
      new THREE.CapsuleGeometry(0.048, 0.175, 10, 18),
      hoodieMat,
      outlineMeshes,
      { outline: 0.0038 }
    );
    upper.position.set(side * 0.014, -0.098, 0);
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(side * 0.018, -0.210, 0);
    shoulder.add(elbow);

    // Forearm sleeve
    const fore = makeOutlinedPart(
      new THREE.CapsuleGeometry(0.044, 0.165, 10, 18),
      hoodieMat,
      outlineMeshes,
      { outline: 0.0038 }
    );
    fore.position.y = -0.098;
    elbow.add(fore);

    // Sculpted ribbed hoodie sleeve cuff right above the hand (exact ref6_07 detail!)
    const cuff = makeOutlinedPart(
      new THREE.CylinderGeometry(0.047, 0.043, 0.042, 18),
      hoodieShadeMat,
      outlineMeshes,
      { outline: 0.0034 }
    );
    cuff.position.y = -0.198;
    elbow.add(cuff);

    // White porcelain cartoon mitten hand + sculpted thumb!
    const handGroup = new THREE.Group();
    handGroup.position.y = -0.244;
    elbow.add(handGroup);

    const palm = makeOutlinedPart(
      new THREE.SphereGeometry(0.056, 18, 14),
      whiteMat,
      outlineMeshes,
      { outline: 0.0038 }
    );
    palm.scale.set(0.92, 1.12, 0.80);
    handGroup.add(palm);

    // Cute thumb pointing slightly forward & inward
    const thumb = makeOutlinedPart(
      new THREE.CapsuleGeometry(0.021, 0.036, 6, 10),
      whiteMat,
      outlineMeshes,
      { outline: 0.0030 }
    );
    thumb.position.set(-side * 0.042, 0.008, 0.028);
    thumb.rotation.set(0.35, 0, side * 0.65);
    handGroup.add(thumb);

    // Prop socket right in palm center
    const handAnchor = new THREE.Group();
    handAnchor.position.set(-side * 0.01, -0.02, 0.055);
    handGroup.add(handAnchor);

    return { shoulder, elbow, handAnchor };
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // =========================================================================
  // STYLIZED LEGS + PIXAR LOW-TOP SNEAKERS
  // =========================================================================
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.092, 0.025, 0);
    hips.add(hip);

    const thigh = makeOutlinedPart(
      new THREE.CapsuleGeometry(0.042, 0.245, 8, 14),
      pantsMat,
      outlineMeshes,
      { outline: 0.0038 }
    );
    thigh.position.y = -0.155;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.320;
    hip.add(knee);

    const shin = makeOutlinedPart(
      new THREE.CapsuleGeometry(0.037, 0.245, 8, 14),
      pantsMat,
      outlineMeshes,
      { outline: 0.0038 }
    );
    shin.position.y = -0.155;
    knee.add(shin);

    // Detailed Stylized Low-Top Sneaker
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.315, 0.038);
    knee.add(shoeGroup);

    // Main rounded sneaker upper
    const upperShoe = makeOutlinedPart(
      new THREE.CapsuleGeometry(0.054, 0.115, 8, 16),
      sneakerBodyMat,
      outlineMeshes,
      { outline: 0.0040 }
    );
    upperShoe.rotation.x = Math.PI / 2;
    upperShoe.scale.set(1.02, 1.0, 0.78);
    upperShoe.position.y = 0.012;
    shoeGroup.add(upperShoe);

    // Crisp rubber midsole platform
    const sole = makeOutlinedPart(
      new THREE.CapsuleGeometry(0.058, 0.120, 6, 16),
      sneakerSoleMat,
      outlineMeshes,
      { outline: 0.0034 }
    );
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.04, 1.02, 0.36);
    sole.position.y = -0.024;
    shoeGroup.add(sole);

    // Royal-blue sneaker side stripe & heel accent (ties silhouette to hoodie!)
    const heelTab = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.052, 0.048, 14, 1, false, Math.PI * 0.65, Math.PI * 0.7),
      sneakerAccentMat
    );
    heelTab.position.set(0, 0.018, -0.042);
    shoeGroup.add(heelTab);

    for (const stSide of [-1, 1]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.018, 0.072), sneakerAccentMat);
      stripe.position.set(stSide * 0.053, 0.006, 0.005);
      stripe.rotation.x = 0.12;
      shoeGroup.add(stripe);
    }

    return { hip, knee };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // =========================================================================
  // RUNTIME CUSTOMIZATION API
  // =========================================================================
  const setHoodieColor = (hex: string) => {
    const base = new THREE.Color(hex);
    hoodieMat.color.copy(base);
    hoodieShadeMat.color.copy(base).multiplyScalar(0.82);
    sneakerAccentMat.color.copy(base);
    // Tint fleece sheen gently toward lighter hue
    hoodieMat.sheenColor.copy(base).lerp(new THREE.Color("#ffffff"), 0.55);
  };

  const setOutlineScale = (multiplier: number) => {
    for (const mesh of outlineMeshes) {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      const base = (mat.userData.baseThickness as number) ?? 0.004;
      if (mat.userData.uniforms?.uOutlineWidth) {
        mat.userData.uniforms.uOutlineWidth.value = base * multiplier;
      }
      mesh.visible = multiplier > 0.01;
    }
  };

  const setNeckStyle = (style: HeroNeckStyle) => {
    neckMat.color.set(style === "porcelain" ? "#eae7e2" : "#26252c");
  };

  const setLegStyle = (style: HeroLegStyle) => {
    pantsMat.color.set(style === "classic_white" ? "#ebe8e4" : "#3a3f4f");
  };

  const setPocketPhoneVisible = (visible: boolean) => {
    pocketPhoneGroup.visible = visible;
  };

  // Apply initial options
  setHoodieColor(hoodieHex);
  setOutlineScale(opts.outlineMultiplier ?? 0.95);
  if (opts.eyeStyle) {
    face.update({ expression: "smug", eyeStyle: opts.eyeStyle });
  }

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
    leftHandAnchor: leftArm.handAnchor,
    rightHandAnchor: rightArm.handAnchor,
    pocketPhoneGroup,
    setHoodieColor,
    setOutlineScale,
    setNeckStyle,
    setLegStyle,
    setPocketPhoneVisible,
    dispose: () => {
      face.dispose();
    },
  };
}

/**
 * Smooth cinema pose driver for Stage 2 Hero Lab & upcoming Act choreography.
 */
export function applyHeroPose(
  hero: NexalphHeroRig,
  pose: HeroPosePreset,
  t: number
): void {
  // Clean reset with subtle alive breathing
  const breathe = Math.sin(t * 2.1);
  hero.root.position.set(0, 0, 0);
  hero.hips.position.set(0, 0.68 + breathe * 0.008, 0);
  hero.hips.rotation.set(0, 0, 0);
  hero.torso.rotation.set(0, 0, 0);
  hero.head.rotation.set(breathe * 0.018, 0, Math.sin(t * 1.1) * 0.022);

  hero.leftShoulder.rotation.set(0, 0, 0.14);
  hero.leftElbow.rotation.set(-0.12, 0, 0);
  hero.rightShoulder.rotation.set(0, 0, -0.14);
  hero.rightElbow.rotation.set(-0.12, 0, 0);
  hero.leftHip.rotation.set(0, 0, 0);
  hero.leftKnee.rotation.set(0, 0, 0);
  hero.rightHip.rotation.set(0, 0, 0);
  hero.rightKnee.rotation.set(0, 0, 0);

  if (pose === "idle") {
    hero.leftShoulder.rotation.set(0.04, 0, -0.20 - breathe * 0.015);
    hero.leftElbow.rotation.set(-0.14, 0, 0.06);
    hero.rightShoulder.rotation.set(0.04, 0, 0.20 + breathe * 0.015);
    hero.rightElbow.rotation.set(-0.14, 0, -0.06);
    hero.head.rotation.y = Math.sin(t * 0.65) * 0.07;
  } else if (pose === "phone_glow") {
    // Classic dark bedroom phone-checking stance (phone held slightly forward so face glow is crisp!)
    hero.torso.rotation.x = 0.05;
    hero.head.rotation.x = 0.16 + Math.sin(t * 1.8) * 0.025;
    hero.rightShoulder.rotation.set(-0.88, -0.16, 0.10);
    hero.rightElbow.rotation.set(-0.78, 0, 0);
    hero.leftShoulder.rotation.set(-0.18, 0.10, -0.22);
    hero.leftElbow.rotation.set(-0.35, 0, 0);
  } else if (pose === "walk") {
    const w = Math.sin(t * 6.5);
    const bounce = Math.abs(Math.cos(t * 6.5)) * 0.045;
    hero.hips.position.y = 0.66 + bounce;
    hero.torso.rotation.x = 0.08;
    hero.torso.rotation.y = -w * 0.09;
    hero.head.rotation.y = w * 0.06;

    hero.leftHip.rotation.x = w * 0.56;
    hero.leftKnee.rotation.x = Math.max(0, -w * 0.62);
    hero.rightHip.rotation.x = -w * 0.56;
    hero.rightKnee.rotation.x = Math.max(0, w * 0.62);

    hero.leftShoulder.rotation.x = -w * 0.48;
    hero.leftElbow.rotation.x = -0.32 - Math.max(0, w * 0.25);
    hero.rightShoulder.rotation.x = w * 0.48;
    hero.rightElbow.rotation.x = -0.32 - Math.max(0, -w * 0.25);
  } else if (pose === "shrug") {
    const s = Math.sin(t * 2.4) * 0.06;
    hero.head.rotation.z = 0.14 + s * 0.5;
    hero.leftShoulder.rotation.set(-0.42, 0.18, 0.52 + s);
    hero.leftElbow.rotation.set(-1.05, 0, -0.35);
    hero.rightShoulder.rotation.set(-0.42, -0.18, -0.52 - s);
    hero.rightElbow.rotation.set(-1.05, 0, 0.35);
  } else if (pose === "cash_envelope") {
    // Holding out the $50 cash envelope at friend's door!
    hero.torso.rotation.x = 0.05;
    hero.rightShoulder.rotation.set(-1.05, -0.12, -0.12);
    hero.rightElbow.rotation.set(-0.42, 0, 0);
    hero.leftShoulder.rotation.set(-0.22, 0, 0.16);
    hero.leftElbow.rotation.set(-0.35, 0, 0);
    hero.head.rotation.y = 0.08;
  } else if (pose === "waving_taxi") {
    // Frantically waving arm on the curb because Uber is dead!
    const wave = Math.sin(t * 8.5) * 0.34;
    hero.torso.rotation.z = -0.06;
    hero.rightShoulder.rotation.set(-2.55, 0, -0.38 + wave);
    hero.rightElbow.rotation.set(-0.35, 0, -0.18 + wave * 0.45);
    hero.leftShoulder.rotation.set(-0.25, 0, 0.22);
    hero.head.rotation.y = 0.18;
    hero.head.rotation.x = -0.08;
  } else if (pose === "reading_book") {
    // Cozy peaceful Year 1 book-reading posture!
    hero.torso.rotation.x = 0.06;
    hero.head.rotation.x = 0.28;
    hero.leftShoulder.rotation.set(-0.68, 0.24, 0.16);
    hero.leftElbow.rotation.set(-1.05, 0, 0.18);
    hero.rightShoulder.rotation.set(-0.68, -0.24, -0.16);
    hero.rightElbow.rotation.set(-1.05, 0, -0.18);
  } else if (pose === "panic_burst") {
    // Act 4: 50,000 notifications exploding out of phone!
    const shake = Math.sin(t * 24) * 0.035;
    hero.torso.rotation.x = -0.12;
    hero.head.rotation.set(-0.10, shake, shake * 0.8);
    hero.leftShoulder.rotation.set(-1.95, 0.22, 0.55 + shake);
    hero.leftElbow.rotation.set(-0.55, 0, 0);
    hero.rightShoulder.rotation.set(-1.10, -0.18, -0.25 - shake);
    hero.rightElbow.rotation.set(-0.78, 0, 0);
  }
}
