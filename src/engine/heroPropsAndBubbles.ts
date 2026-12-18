import * as THREE from "three";
import { porcelainMat } from "./heroMaterials";

export type PhoneScreenMode = "no_service" | "notifications" | "glow";
export type FloatingFxMode =
  | "none"
  | "gold_question"
  | "wifi_shatter"
  | "cash_thought"
  | "youtube_x"
  | "reviews_vanish"
  | "gps_lost"
  | "debate_2008"
  | "notif_storm";

export interface HandheldPropsKit {
  phoneGroup: THREE.Group;
  phoneLight: THREE.PointLight;
  setPhoneScreen: (mode: PhoneScreenMode) => void;
  cashEnvelopeGroup: THREE.Group;
  bookGroup: THREE.Group;
}

function makePhoneScreenTexture(mode: PhoneScreenMode): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  if (mode === "no_service") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#0b132b");
    grad.addColorStop(1, "#1c2541");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Time
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "bold 56px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("7:02", w / 2, 118);

    // Red alert badge
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.roundRect(26, 210, w - 52, 96, 18);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("NO SERVICE", w / 2, 256);
    ctx.font = "600 18px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "#fee2e2";
    ctx.fillText("NETWORK OFFLINE", w / 2, 286);

    // Crossed Wi-Fi icon
    ctx.strokeStyle = "#f87171";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(w / 2, 392, 46, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, 392, 26, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 42, 342);
    ctx.lineTo(w / 2 + 42, 418);
    ctx.stroke();
  } else if (mode === "notifications") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#102a43");
    grad.addColorStop(1, "#1f3a60");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Green Wi-Fi bar back!
    ctx.fillStyle = "#22c55e";
    ctx.font = "bold 20px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("WI-FI CONNECTED", w / 2, 52);

    // Stacked notification cards
    const cards = [
      { bg: "#ef4444", txt: "999+ MISSED CALLS" },
      { bg: "#3b82f6", txt: "42,108 NEW MESSAGES" },
      { bg: "#f59e0b", txt: "BREAKING NEWS!" },
      { bg: "#8b5cf6", txt: "GROUP CHAT (8,412)" },
      { bg: "#10b981", txt: "PASSWORD EXPIRED" },
    ];
    cards.forEach((c, idx) => {
      const y = 84 + idx * 78;
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.beginPath();
      ctx.roundRect(18, y, w - 36, 62, 12);
      ctx.fill();
      ctx.fillStyle = c.bg;
      ctx.beginPath();
      ctx.arc(44, y + 31, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px 'Segoe UI', Arial, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(c.txt, 68, y + 36);
    });
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#38bdf8");
    grad.addColorStop(1, "#1d4ed8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds snap-on handheld props (Smartphone w/ real emissive face light, Cash Envelope, Paperback Book).
 */
export function buildHandheldPropsKit(): HandheldPropsKit {
  // 1. Smartphone with real emissive PointLight for dark-room face glow!
  const phoneGroup = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.115, 0.215, 0.018),
    new THREE.MeshStandardMaterial({ color: "#1c202c", roughness: 0.28, metalness: 0.65 })
  );
  body.castShadow = true;

  const noServiceTex = makePhoneScreenTexture("no_service");
  const notifTex = makePhoneScreenTexture("notifications");
  const glowTex = makePhoneScreenTexture("glow");

  const screenMat = new THREE.MeshStandardMaterial({
    map: noServiceTex,
    emissive: new THREE.Color("#cceeff"),
    emissiveMap: noServiceTex,
    emissiveIntensity: 0.92,
    roughness: 0.18,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.102, 0.196), screenMat);
  screen.position.z = 0.010;
  phoneGroup.add(body, screen);

  const phoneLight = new THREE.PointLight("#4dc2ff", 0.0, 2.2, 2.2);
  phoneLight.position.set(0, 0.08, 0.16);
  phoneGroup.add(phoneLight);

  phoneGroup.position.set(-0.02, 0.04, 0.05);
  phoneGroup.rotation.set(-0.45, -0.22, 0);

  const setPhoneScreen = (mode: PhoneScreenMode) => {
    const tex = mode === "notifications" ? notifTex : mode === "glow" ? glowTex : noServiceTex;
    screenMat.map = tex;
    screenMat.emissiveMap = tex;
    screenMat.needsUpdate = true;
    phoneLight.color.set(mode === "notifications" ? "#68f09c" : "#5ec8ff");
  };

  // 2. Crisp Cash Envelope ($50 bills peeking out!)
  const cashEnvelopeGroup = new THREE.Group();
  const envTexCanvas = document.createElement("canvas");
  envTexCanvas.width = 512;
  envTexCanvas.height = 320;
  const ectx = envTexCanvas.getContext("2d")!;
  ectx.fillStyle = "#f4ebd9";
  ectx.fillRect(0, 0, 512, 320);
  ectx.strokeStyle = "#c8b594";
  ectx.lineWidth = 8;
  ectx.strokeRect(10, 10, 492, 300);
  ectx.beginPath();
  ectx.moveTo(12, 12);
  ectx.lineTo(256, 155);
  ectx.lineTo(500, 12);
  ectx.stroke();
  ectx.fillStyle = "#2b593c";
  ectx.font = "bold 54px 'Segoe UI', Arial, sans-serif";
  ectx.textAlign = "center";
  ectx.fillText("$50 CASH", 256, 255);
  const envTex = new THREE.CanvasTexture(envTexCanvas);
  envTex.colorSpace = THREE.SRGBColorSpace;

  const envMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.23, 0.145, 0.018),
    porcelainMat("#ffffff", { map: envTex, roughness: 0.78 })
  );
  envMesh.castShadow = true;
  // Green bills peeking out the top!
  const bills = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.065, 0.010),
    porcelainMat("#4fa866", { roughness: 0.72 })
  );
  bills.position.set(0.015, 0.082, 0.002);
  bills.rotation.z = -0.06;
  cashEnvelopeGroup.add(envMesh, bills);
  cashEnvelopeGroup.position.set(0, 0.04, 0.06);
  cashEnvelopeGroup.rotation.set(-0.2, 0, 0.1);

  // 3. Cozy Open Paperback Book (Year 1 peaceful scene!)
  const bookGroup = new THREE.Group();
  const coverMat = porcelainMat("#c85a3a", { roughness: 0.75 });
  const pageMat = porcelainMat("#f7f1e1", { roughness: 0.85 });
  for (const side of [-1, 1]) {
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.012), coverMat);
    cover.position.set(side * 0.075, 0, 0);
    cover.rotation.y = -side * 0.42;
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.205, 0.022), pageMat);
    pages.position.set(side * 0.072, 0, 0.014);
    pages.rotation.y = -side * 0.42;
    bookGroup.add(cover, pages);
  }
  bookGroup.position.set(0, 0.05, 0.07);
  bookGroup.rotation.set(-0.65, 0, 0);

  return {
    phoneGroup,
    phoneLight,
    setPhoneScreen,
    cashEnvelopeGroup,
    bookGroup,
  };
}

export interface FloatingVfxShowcase {
  group: THREE.Group;
  setMode: (mode: FloatingFxMode) => void;
  update: (t: number) => void;
}

/**
 * Stage 2 Preview of our Floating 3D Explanatory Thought Bubbles & VFX Toolkit:
 * - Glowing Golden "?" (signature nexalph-logo icon!)
 * - Shattering Red Wi-Fi Icon + floating shards
 * - 3D Clay Thought Cloud ("Instant Transfer X -> Cash Envelope")
 * - 50,000 Notifications Comic Burst Fountain
 */
export function buildFloatingVfxShowcase(): FloatingVfxShowcase {
  const group = new THREE.Group();

  // 1. Glowing Golden "?" (exact nexalph-logo.png vibe, cleanly framed beside temple!)
  const goldQuestion = new THREE.Group();
  goldQuestion.position.set(0.42, 1.72, -0.02);
  const goldGlowMat = new THREE.MeshStandardMaterial({
    color: "#ffd97d",
    emissive: "#ffab2e",
    emissiveIntensity: 0.88,
    roughness: 0.36,
    metalness: 0.18,
  });
  const qCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.065, 0.12, 0),
    new THREE.Vector3(-0.035, 0.185, 0),
    new THREE.Vector3(0.048, 0.185, 0),
    new THREE.Vector3(0.082, 0.125, 0),
    new THREE.Vector3(0.038, 0.065, 0),
    new THREE.Vector3(0.005, 0.024, 0),
    new THREE.Vector3(0.005, -0.015, 0),
  ]);
  const qHook = new THREE.Mesh(new THREE.TubeGeometry(qCurve, 28, 0.030, 14, false), goldGlowMat);
  const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 14), goldGlowMat);
  qDot.position.set(0.005, -0.090, 0);
  const qLight = new THREE.PointLight("#ffbe55", 0.36, 1.6, 2);
  qLight.position.set(0, 0.06, 0.14);
  goldQuestion.add(qHook, qDot, qLight);
  goldQuestion.rotation.z = -0.14;
  group.add(goldQuestion);

  // 2. Shattering Red Wi-Fi Signal VFX (cleanly framed right beside hero's head!)
  const wifiShatter = new THREE.Group();
  wifiShatter.position.set(0.46, 1.66, 0.04);
  const redGlowMat = new THREE.MeshStandardMaterial({
    color: "#ff5566",
    emissive: "#ff2a44",
    emissiveIntensity: 1.05,
    roughness: 0.3,
  });
  const wifiArcs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = 0.075 + i * 0.062;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 10, 24, Math.PI * 0.58), redGlowMat);
    arc.rotation.z = Math.PI * 0.21;
    wifiShatter.add(arc);
    wifiArcs.push(arc);
  }
  const wifiDot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), redGlowMat);
  wifiDot.position.y = -0.02;
  wifiShatter.add(wifiDot);

  // Floating red glitch shards
  const shards: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.018 + (i % 3) * 0.006, 0), redGlowMat);
    wifiShatter.add(sh);
    shards.push(sh);
  }
  const wifiLight = new THREE.PointLight("#ff3355", 0.55, 2.0, 2);
  // Expanding holographic glitch shockwave ring for Cold Open!
  const shockRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.23, 32),
    new THREE.MeshBasicMaterial({ color: "#38bdf8", side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
  );
  shockRing.position.z = -0.04;
  wifiShatter.add(wifiLight, shockRing);
  group.add(wifiShatter);

  // 3. Sculpted 3D Clay Thought Cloud ("$50 TRANSFER X -> CASH")
  const cashThought = new THREE.Group();
  cashThought.position.set(0.58, 1.76, -0.05);
  const cloudMat = porcelainMat("#faf8f5", { roughness: 0.6 });
  // Mini trailing thought bubbles leading from hero's head
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), cloudMat);
  b1.position.set(-0.30, -0.20, 0.02);
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 14), cloudMat);
  b2.position.set(-0.21, -0.11, 0.02);
  cashThought.add(b1, b2);

  // Main puffy 3D cloud pill
  const puffs: Array<[number, number, number]> = [
    [-0.14, 0.02, 0.13],
    [0.0, 0.08, 0.155],
    [0.14, 0.02, 0.13],
    [-0.08, -0.04, 0.12],
    [0.08, -0.04, 0.12],
  ];
  for (const [px, py, pr] of puffs) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 18, 14), cloudMat);
    puff.position.set(px, py, -0.04);
    puff.scale.set(1, 0.9, 0.55);
    cashThought.add(puff);
  }

  // Crisp explanatory icon card mounted cleanly on the front of the 3D cloud!
  const cardCanvas = document.createElement("canvas");
  cardCanvas.width = 512;
  cardCanvas.height = 256;
  const cctx = cardCanvas.getContext("2d")!;
  cctx.fillStyle = "#ffffff";
  cctx.beginPath();
  cctx.roundRect(12, 12, 488, 232, 34);
  cctx.fill();
  cctx.strokeStyle = "#dbe4f3";
  cctx.lineWidth = 8;
  cctx.stroke();

  cctx.fillStyle = "#ef4444";
  cctx.font = "bold 46px 'Segoe UI', Arial, sans-serif";
  cctx.textAlign = "center";
  cctx.fillText("INSTANT APP  ✗", 256, 102);

  cctx.fillStyle = "#16a34a";
  cctx.font = "bold 52px 'Segoe UI', Arial, sans-serif";
  cctx.fillText("90-MIN BUS + $50", 256, 188);

  const cardTex = new THREE.CanvasTexture(cardCanvas);
  cardTex.colorSpace = THREE.SRGBColorSpace;
  const cardPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.21),
    new THREE.MeshBasicMaterial({ map: cardTex, transparent: true })
  );
  cardPlane.position.set(0, 0.02, 0.055);
  cashThought.add(cardPlane);
  group.add(cashThought);

  // 4. 50,000 Notifications Explosion Fountain!
  const notifStorm = new THREE.Group();
  notifStorm.position.set(0.0, 1.45, 0.15);
  const badgeColors = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#ec4899"];
  const badges: Array<{ mesh: THREE.Mesh; seed: number; radius: number; speed: number }> = [];
  for (let i = 0; i < 24; i++) {
    const col = badgeColors[i % badgeColors.length];
    const bCanvas = document.createElement("canvas");
    bCanvas.width = 128;
    bCanvas.height = 64;
    const bctx = bCanvas.getContext("2d")!;
    bctx.fillStyle = col;
    bctx.beginPath();
    bctx.roundRect(4, 4, 120, 56, 20);
    bctx.fill();
    bctx.fillStyle = "#ffffff";
    bctx.font = "bold 30px 'Segoe UI', Arial, sans-serif";
    bctx.textAlign = "center";
    const labels = ["999+", "PING!", "MSG", "ALERT", "NEW!", "50K!"];
    bctx.fillText(labels[i % labels.length], 64, 43);
    const bTex = new THREE.CanvasTexture(bCanvas);
    bTex.colorSpace = THREE.SRGBColorSpace;

    const bm = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.075, 0.016),
      new THREE.MeshStandardMaterial({
        map: bTex,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.45,
        roughness: 0.35,
      })
    );
    notifStorm.add(bm);
    badges.push({
      mesh: bm,
      seed: i * 1.37,
      radius: 0.42 + (i % 5) * 0.14,
      speed: 0.8 + (i % 4) * 0.25,
    });
  }
  group.add(notifStorm);

  // =========================================================================
  // 5. STAGE 4 VFX: "NO YOUTUBE TUTORIALS" SHATTERING PLAY BUTTON + RED X!
  // =========================================================================
  const youtubeX = new THREE.Group();
  youtubeX.position.set(0.54, 1.72, 0.04);
  const ytBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.25, 0.06),
    new THREE.MeshStandardMaterial({ color: "#dc2626", emissive: "#b91c1c", emissiveIntensity: 0.65, roughness: 0.35 })
  );
  const ytTri = new THREE.Mesh(
    new THREE.ConeGeometry(0.068, 0.11, 3),
    porcelainMat("#ffffff")
  );
  ytTri.rotation.z = -Math.PI / 2;
  ytTri.position.set(0.015, 0, 0.04);
  const xMat = new THREE.MeshStandardMaterial({ color: "#fef08a", emissive: "#f59e0b", emissiveIntensity: 0.9 });
  const xBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.042, 0.03), xMat);
  xBar1.position.z = 0.065;
  xBar1.rotation.z = 0.68;
  const xBar2 = xBar1.clone();
  xBar2.rotation.z = -0.68;
  youtubeX.add(ytBox, ytTri, xBar1, xBar2);
  group.add(youtubeX);

  // =========================================================================
  // 6. STAGE 4 VFX: "4.8★ REVIEWS VANISHING" GOLDEN STARS + SMOKE PUFFS!
  // =========================================================================
  const reviewsVanish = new THREE.Group();
  reviewsVanish.position.set(0.56, 1.74, 0.04);
  const starGoldMat = new THREE.MeshStandardMaterial({
    color: "#facc15",
    emissive: "#eab308",
    emissiveIntensity: 0.95,
    roughness: 0.28,
    metalness: 0.4,
  });
  const revStars: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), starGoldMat);
    st.position.set(-0.22 + i * 0.11, 0.06, 0);
    reviewsVanish.add(st);
    revStars.push(st);
  }
  const revCanvas = document.createElement("canvas");
  revCanvas.width = 512;
  revCanvas.height = 160;
  const rctx = revCanvas.getContext("2d")!;
  rctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  rctx.beginPath();
  rctx.roundRect(8, 8, 496, 144, 26);
  rctx.fill();
  rctx.strokeStyle = "#facc15";
  rctx.lineWidth = 8;
  rctx.stroke();
  rctx.fillStyle = "#facc15";
  rctx.font = "bold 46px 'Segoe UI', Arial, sans-serif";
  rctx.textAlign = "center";
  rctx.fillText("4.8 ★ REVIEWS: 0", 256, 98);
  const revCard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.145),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(revCanvas), transparent: true })
  );
  revCard.position.set(0, -0.09, 0.02);
  reviewsVanish.add(revCard);
  group.add(reviewsVanish);

  // =========================================================================
  // 7. STAGE 4 VFX: "GPS SIGNAL LOST" BLUE MAP PIN + CONFUSED ARROWS!
  // =========================================================================
  const gpsLost = new THREE.Group();
  gpsLost.position.set(0.52, 1.74, 0.04);
  const pinMat = new THREE.MeshStandardMaterial({ color: "#3b82f6", emissive: "#2563eb", emissiveIntensity: 0.75, roughness: 0.3 });
  const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 14), pinMat);
  pinHead.position.y = 0.06;
  const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.14, 14), pinMat);
  pinTip.rotation.x = Math.PI;
  pinTip.position.y = -0.05;
  const gpsArrows: THREE.Mesh[] = [];
  const arrowColors = ["#ef4444", "#f59e0b", "#10b981"];
  for (let i = 0; i < 3; i++) {
    const arr = new THREE.Mesh(
      new THREE.ConeGeometry(0.036, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: arrowColors[i], emissive: arrowColors[i], emissiveIntensity: 0.5 })
    );
    gpsLost.add(arr);
    gpsArrows.push(arr);
  }
  gpsLost.add(pinHead, pinTip);
  group.add(gpsLost);

  // =========================================================================
  // 8. STAGE 4 VFX: "2008?! / NO WAY!" UNSETTLED GOOGLE ARGUMENT BUBBLES!
  // =========================================================================
  const debate2008 = new THREE.Group();
  debate2008.position.set(0.58, 1.78, 0.05);
  const makeBubbleCard = (txt: string, bg: string, fg: string) => {
    const bc = document.createElement("canvas");
    bc.width = 384;
    bc.height = 160;
    const bctx = bc.getContext("2d")!;
    bctx.fillStyle = bg;
    bctx.beginPath();
    bctx.roundRect(10, 10, 364, 140, 34);
    bctx.fill();
    bctx.strokeStyle = "#1e293b";
    bctx.lineWidth = 10;
    bctx.stroke();
    bctx.fillStyle = fg;
    bctx.font = "900 54px 'Segoe UI', Arial, sans-serif";
    bctx.textAlign = "center";
    bctx.fillText(txt, 192, 102);
    const tex = new THREE.CanvasTexture(bc);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.175),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
  };
  const debCard1 = makeBubbleCard("2008 MOVIE?!", "#fef08a", "#991b1b");
  debCard1.position.set(-0.08, 0.10, 0);
  const debCard2 = makeBubbleCard("NO WAY!!", "#fecaca", "#1e293b");
  debCard2.position.set(0.14, -0.10, 0.04);
  debate2008.add(debCard1, debCard2);
  group.add(debate2008);

  let currentMode: FloatingFxMode = "gold_question";

  const setMode = (mode: FloatingFxMode) => {
    currentMode = mode;
    goldQuestion.visible = mode === "gold_question";
    wifiShatter.visible = mode === "wifi_shatter";
    cashThought.visible = mode === "cash_thought";
    youtubeX.visible = mode === "youtube_x";
    reviewsVanish.visible = mode === "reviews_vanish";
    gpsLost.visible = mode === "gps_lost";
    debate2008.visible = mode === "debate_2008";
    notifStorm.visible = mode === "notif_storm";
  };

  setMode("gold_question");

  const update = (t: number) => {
    if (currentMode === "gold_question") {
      goldQuestion.position.y = 1.72 + Math.sin(t * 2.2) * 0.035;
      goldQuestion.rotation.y = Math.sin(t * 1.4) * 0.22;
    } else if (currentMode === "wifi_shatter") {
      const burst = Math.sin(t * 3.0) * 0.5 + 0.5;
      wifiShatter.position.y = 1.66 + Math.sin(t * 2.6) * 0.025;
      const ringScale = 0.6 + ((t * 1.3) % 1.0) * 2.2;
      shockRing.scale.setScalar(ringScale);
      (shockRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - (ringScale - 0.6) / 2.2) * 0.7;
      wifiArcs.forEach((arc, i) => {
        const spread = burst * (0.04 + i * 0.035);
        arc.position.set(Math.sin(t * 5 + i) * spread, spread * 1.4, Math.cos(t * 4 + i) * 0.02);
        arc.rotation.z = Math.PI * 0.21 + Math.sin(t * 6 + i * 2) * 0.22 * burst;
      });
      shards.forEach((sh, i) => {
        const ang = (i / shards.length) * Math.PI * 2 + t * 0.8;
        const dist = 0.08 + burst * (0.16 + (i % 3) * 0.07);
        sh.position.set(Math.cos(ang) * dist, Math.sin(ang) * dist + 0.08, Math.sin(t * 3 + i) * 0.06);
        sh.rotation.set(t * 2.2 + i, t * 1.8, 0);
      });
    } else if (currentMode === "cash_thought") {
      cashThought.position.y = 1.76 + Math.sin(t * 2.0) * 0.03;
      cashThought.rotation.y = -0.18 + Math.sin(t * 1.1) * 0.08;
    } else if (currentMode === "youtube_x") {
      youtubeX.position.y = 1.72 + Math.sin(t * 3.2) * 0.03;
      youtubeX.rotation.y = Math.sin(t * 1.8) * 0.25;
      const pulse = 1.0 + Math.sin(t * 7.5) * 0.08;
      xBar1.scale.setScalar(pulse);
      xBar2.scale.setScalar(pulse);
    } else if (currentMode === "reviews_vanish") {
      reviewsVanish.position.y = 1.74 + Math.sin(t * 2.2) * 0.025;
      revStars.forEach((st, i) => {
        const phase = (t * 1.4 + i * 0.45) % 2.4;
        const fade = Math.max(0.15, Math.sin((phase / 2.4) * Math.PI));
        st.rotation.y = t * 3.0 + i;
        st.position.y = 0.05 + (phase / 2.4) * 0.14;
        st.scale.setScalar(fade);
      });
    } else if (currentMode === "gps_lost") {
      gpsLost.position.y = 1.74 + Math.sin(t * 2.6) * 0.03;
      pinHead.rotation.y = t * 2.4;
      gpsArrows.forEach((arr, i) => {
        const ang = t * 2.6 + (i * Math.PI * 2) / 3;
        arr.position.set(Math.cos(ang) * 0.22, Math.sin(ang) * 0.14, Math.sin(ang) * 0.08);
        arr.rotation.z = ang - Math.PI / 2;
      });
    } else if (currentMode === "debate_2008") {
      debCard1.position.y = 0.10 + Math.sin(t * 5.2) * 0.028;
      debCard1.rotation.z = Math.sin(t * 4.0) * 0.08;
      debCard2.position.y = -0.10 + Math.cos(t * 5.6) * 0.028;
      debCard2.rotation.z = -Math.sin(t * 4.5) * 0.08;
    } else if (currentMode === "notif_storm") {
      badges.forEach((b) => {
        const phase = (t * b.speed + b.seed) % 3.2;
        const p = phase / 3.2;
        const ang = b.seed * 3.1 + t * 0.9;
        const r = 0.18 + p * b.radius;
        b.mesh.position.set(
          Math.cos(ang) * r,
          -0.25 + p * 1.25,
          Math.sin(ang) * r * 0.65
        );
        b.mesh.rotation.set(Math.sin(t * 2 + b.seed) * 0.3, -ang + Math.PI / 2, Math.cos(t * 2 + b.seed) * 0.2);
        const s = Math.sin(p * Math.PI);
        b.mesh.scale.setScalar(Math.max(0.01, s));
      });
    }
  };

  return { group, setMode, update };
}
