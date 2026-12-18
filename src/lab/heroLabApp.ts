import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { DoFConfig, WhatIfRenderer } from "../engine/dofRenderer";
import {
  applyHeroPose,
  buildNexalphHero,
  HeroLegStyle,
  HeroNeckStyle,
  HeroPosePreset,
} from "../engine/heroCharacter";
import { HeroExpression, HeroEyeStyle } from "../engine/heroFaceRig";
import {
  buildFloatingVfxShowcase,
  buildHandheldPropsKit,
  FloatingFxMode,
} from "../engine/heroPropsAndBubbles";
import { buildSetABedroom } from "../worlds/ep2/setABedroom";
import { buildSetBCityStreet } from "../worlds/ep2/setBCityStreet";
import { buildSetCCityBus } from "../worlds/ep2/setCCityBus";
import { buildSetDRooftop } from "../worlds/ep2/setDRooftop";
import { buildSetEOfficeLibrary } from "../worlds/ep2/setEOfficeLibrary";
import { buildSetFLocalShop } from "../worlds/ep2/setFLocalShop";
import { buildSetGLivingRoom } from "../worlds/ep2/setGLivingRoom";

type StudioTab = "hero" | "setA" | "setB" | "setC" | "setD" | "setE" | "setF" | "setG";
type LightingMood = "plum" | "dark_phone" | "daylight" | "sunset" | "rooftop";

interface CameraRigTarget {
  id: string;
  label: string;
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  dofAperture: number;
  dofMaxBlur: number;
}

const TAB_CAMERAS: Record<StudioTab, CameraRigTarget[]> = {
  hero: [
    { id: "hero34", label: "3/4 Hero", pos: new THREE.Vector3(0.76, 1.30, 3.15), look: new THREE.Vector3(0.16, 1.06, 0.0), fov: 38, dofAperture: 0.0012, dofMaxBlur: 0.008 },
    { id: "closeup", label: "Close-Up (DoF)", pos: new THREE.Vector3(0.16, 1.56, 1.65), look: new THREE.Vector3(0.06, 1.50, 0.0), fov: 35, dofAperture: 0.0030, dofMaxBlur: 0.015 },
    { id: "backhood", label: "Back Hood Check", pos: new THREE.Vector3(-0.72, 1.32, -2.75), look: new THREE.Vector3(0.0, 1.06, 0.0), fov: 38, dofAperture: 0.0012, dofMaxBlur: 0.008 },
    { id: "fullbody", label: "Full Body Wide", pos: new THREE.Vector3(0.45, 1.24, 3.75), look: new THREE.Vector3(0.0, 1.00, 0.0), fov: 40, dofAperture: 0.0004, dofMaxBlur: 0.004 },
    { id: "lowhero", label: "Low-Angle Hero", pos: new THREE.Vector3(-0.88, 0.72, 2.35), look: new THREE.Vector3(0.0, 1.26, 0.0), fov: 42, dofAperture: 0.0018, dofMaxBlur: 0.010 },
    { id: "zipper", label: "Zipper & Pocket", pos: new THREE.Vector3(-0.18, 1.02, 1.24), look: new THREE.Vector3(-0.02, 0.96, 0.08), fov: 32, dofAperture: 0.0018, dofMaxBlur: 0.009 },
  ],
  setA: [
    { id: "wide", label: "Wide Apartment", pos: new THREE.Vector3(0.4, 2.55, 4.9), look: new THREE.Vector3(0.0, 1.25, -1.5), fov: 48, dofAperture: 0.0004, dofMaxBlur: 0.004 },
    { id: "bed", label: "Bed & Lamp", pos: new THREE.Vector3(0.1, 1.72, 2.25), look: new THREE.Vector3(-2.65, 0.95, -0.85), fov: 42, dofAperture: 0.0014, dofMaxBlur: 0.009 },
    { id: "desk", label: "Desk & Router", pos: new THREE.Vector3(-0.85, 1.55, -0.35), look: new THREE.Vector3(0.95, 1.12, -2.85), fov: 40, dofAperture: 0.0016, dofMaxBlur: 0.010 },
    { id: "window", label: "City Window View", pos: new THREE.Vector3(-0.4, 1.85, 0.2), look: new THREE.Vector3(0.0, 2.05, -4.5), fov: 44, dofAperture: 0.0008, dofMaxBlur: 0.006 },
    { id: "calendar", label: "Calendar & Sink", pos: new THREE.Vector3(0.45, 1.65, 0.85), look: new THREE.Vector3(3.6, 1.48, -0.45), fov: 44, dofAperture: 0.0012, dofMaxBlur: 0.008 },
    { id: "hero_cu", label: "Hero Close-Up", pos: new THREE.Vector3(-0.35, 1.52, 1.35), look: new THREE.Vector3(-0.55, 1.42, -0.35), fov: 36, dofAperture: 0.0026, dofMaxBlur: 0.013 },
  ],
  setB: [
    { id: "wide", label: "Street Wide", pos: new THREE.Vector3(0.5, 4.2, 16.5), look: new THREE.Vector3(0.5, 2.8, -6.5), fov: 48, dofAperture: 0.0002, dofMaxBlur: 0.002 },
    { id: "cafe", label: "Café Cash Only", pos: new THREE.Vector3(-8.8, 1.85, -0.2), look: new THREE.Vector3(-10.2, 1.75, -6.2), fov: 42, dofAperture: 0.0010, dofMaxBlur: 0.007 },
    { id: "bank", label: "Bank & Side ATM", pos: new THREE.Vector3(-1.2, 2.25, 1.8), look: new THREE.Vector3(-1.8, 2.2, -6.2), fov: 44, dofAperture: 0.0008, dofMaxBlur: 0.006 },
    { id: "mailbox", label: "Mailbox & Stoop", pos: new THREE.Vector3(3.4, 1.75, 1.8), look: new THREE.Vector3(4.6, 1.65, -5.5), fov: 42, dofAperture: 0.0012, dofMaxBlur: 0.008 },
    { id: "dvd", label: "DVD Rental Shop", pos: new THREE.Vector3(11.4, 2.05, -0.2), look: new THREE.Vector3(11.8, 1.95, -6.2), fov: 44, dofAperture: 0.0010, dofMaxBlur: 0.007 },
    { id: "drone", label: "Drone Overview", pos: new THREE.Vector3(-14.5, 10.2, 16.5), look: new THREE.Vector3(1.2, 2.2, -5.5), fov: 46, dofAperture: 0.0002, dofMaxBlur: 0.002 },
  ],
  setC: [
    { id: "aisle", label: "Bus Interior Aisle", pos: new THREE.Vector3(0.0, 1.88, 3.9), look: new THREE.Vector3(0.0, 1.55, -2.5), fov: 50, dofAperture: 0.0010, dofMaxBlur: 0.007 },
    { id: "window_seat", label: "Window Ride Close-Up", pos: new THREE.Vector3(-0.75, 1.88, 1.35), look: new THREE.Vector3(0.35, 1.62, -0.35), fov: 42, dofAperture: 0.0018, dofMaxBlur: 0.010 },
    { id: "bus_stop", label: "Bus Stop Shelter", pos: new THREE.Vector3(-4.2, 1.85, -0.6), look: new THREE.Vector3(-4.2, 1.55, -5.6), fov: 44, dofAperture: 0.0010, dofMaxBlur: 0.007 },
    { id: "exterior", label: "Bus Wide Exterior", pos: new THREE.Vector3(-7.2, 2.8, 7.6), look: new THREE.Vector3(-0.6, 1.6, -0.5), fov: 46, dofAperture: 0.0004, dofMaxBlur: 0.004 },
    { id: "driver", label: "Route 42 Front", pos: new THREE.Vector3(2.8, 2.1, -8.5), look: new THREE.Vector3(0.0, 1.65, -3.5), fov: 44, dofAperture: 0.0008, dofMaxBlur: 0.006 },
  ],
  setD: [
    { id: "wide", label: "Rooftop Wide", pos: new THREE.Vector3(3.4, 2.35, 4.4), look: new THREE.Vector3(-0.2, 1.35, -2.2), fov: 46, dofAperture: 0.0008, dofMaxBlur: 0.006 },
    { id: "railing", label: "Fairy-Light Hero", pos: new THREE.Vector3(1.55, 1.58, -0.65), look: new THREE.Vector3(0.0, 1.42, -2.85), fov: 38, dofAperture: 0.0026, dofMaxBlur: 0.014 },
    { id: "table", label: "Table & Lantern", pos: new THREE.Vector3(0.4, 1.45, 1.15), look: new THREE.Vector3(-1.65, 0.95, -0.95), fov: 40, dofAperture: 0.0016, dofMaxBlur: 0.009 },
    { id: "drone", label: "Starry Drone Crane", pos: new THREE.Vector3(7.8, 5.2, 7.2), look: new THREE.Vector3(-1.5, 0.8, -4.5), fov: 48, dofAperture: 0.0004, dofMaxBlur: 0.004 },
    { id: "skyline", label: "Skyline & Moon", pos: new THREE.Vector3(-2.6, 1.85, 2.2), look: new THREE.Vector3(2.2, 2.4, -12.0), fov: 46, dofAperture: 0.0008, dofMaxBlur: 0.006 },
  ],
  setE: [
    { id: "wide", label: "Office & Library Wide", pos: new THREE.Vector3(0.2, 2.65, 5.6), look: new THREE.Vector3(0.0, 1.35, -1.6), fov: 48, dofAperture: 0.0004, dofMaxBlur: 0.004 },
    { id: "fax", label: "Fax & Filing Cabinets", pos: new THREE.Vector3(-0.6, 1.68, 2.2), look: new THREE.Vector3(-2.6, 1.25, -1.5), fov: 42, dofAperture: 0.0014, dofMaxBlur: 0.008 },
    { id: "library", label: "Library & Textbooks", pos: new THREE.Vector3(0.5, 1.75, 2.5), look: new THREE.Vector3(2.45, 1.35, -1.4), fov: 44, dofAperture: 0.0012, dofMaxBlur: 0.008 },
    { id: "cork", label: "Corkboard Memos", pos: new THREE.Vector3(-1.2, 2.05, 0.2), look: new THREE.Vector3(-5.0, 2.05, -0.8), fov: 42, dofAperture: 0.0014, dofMaxBlur: 0.008 },
  ],
  setF: [
    { id: "wide", label: "Local Shop Wide", pos: new THREE.Vector3(0.0, 2.45, 5.2), look: new THREE.Vector3(0.0, 1.35, -1.8), fov: 48, dofAperture: 0.0004, dofMaxBlur: 0.004 },
    { id: "counter", label: "Clerk & Cash Register", pos: new THREE.Vector3(0.35, 1.55, 0.85), look: new THREE.Vector3(-0.1, 1.38, -2.5), fov: 40, dofAperture: 0.0018, dofMaxBlur: 0.010 },
    { id: "audio", label: "Headphones Wall", pos: new THREE.Vector3(-1.0, 1.75, 1.4), look: new THREE.Vector3(-4.5, 1.55, -0.45), fov: 44, dofAperture: 0.0012, dofMaxBlur: 0.008 },
    { id: "shoes", label: "Sneaker & Box Wall", pos: new THREE.Vector3(0.8, 1.65, 1.6), look: new THREE.Vector3(4.4, 1.45, -0.45), fov: 44, dofAperture: 0.0012, dofMaxBlur: 0.008 },
  ],
  setG: [
    { id: "wide", label: "Living Room Wide", pos: new THREE.Vector3(0.1, 2.55, 5.4), look: new THREE.Vector3(0.0, 1.25, -1.6), fov: 48, dofAperture: 0.0005, dofMaxBlur: 0.005 },
    { id: "photos", label: "Photo Album & Sofa", pos: new THREE.Vector3(-0.3, 1.55, 1.85), look: new THREE.Vector3(-2.2, 0.92, -1.2), fov: 42, dofAperture: 0.0016, dofMaxBlur: 0.010 },
    { id: "argument", label: "2008 Movie Argument", pos: new THREE.Vector3(1.65, 1.65, 2.35), look: new THREE.Vector3(2.35, 1.28, -1.05), fov: 40, dofAperture: 0.0020, dofMaxBlur: 0.012 },
  ],
};

function makeContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 14, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(8, 6, 16, 0.58)");
  grad.addColorStop(0.52, "rgba(8, 6, 16, 0.22)");
  grad.addColorStop(1, "rgba(8, 6, 16, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

function initLab() {
  const canvas = document.getElementById("studio-canvas") as HTMLCanvasElement;
  const wrap = canvas.parentElement!;
  const width = Math.max(640, wrap.clientWidth);
  const height = Math.max(360, wrap.clientHeight);

  const engine = new WhatIfRenderer(canvas, width, height);
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  engine.resize(width, height, dpr);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#2e223d");
  scene.fog = new THREE.FogExp2("#2e223d", 0.036);
  engine.attachEnvironment(scene, 0.24);

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.08, 160);
  camera.position.copy(TAB_CAMERAS.hero[0].pos);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.target.copy(TAB_CAMERAS.hero[0].look);
  controls.minDistance = 0.65;
  controls.maxDistance = 32;
  controls.maxPolarAngle = Math.PI * 0.56;

  // =========================================================================
  // GLOBAL 3-POINT LIGHTING RIG
  // =========================================================================
  const hemi = new THREE.HemisphereLight("#e8dfff", "#2c223c", 0.56);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight("#fff1dc", 1.24);
  keyLight.position.set(4.5, 8.0, 5.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 36;
  keyLight.shadow.camera.left = -14;
  keyLight.shadow.camera.right = 14;
  keyLight.shadow.camera.top = 14;
  keyLight.shadow.camera.bottom = -14;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight("#b8a6ff", 0.85);
  rimLight.position.set(-4.0, 5.0, -4.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight("#88a8ff", 0.28);
  fillLight.position.set(-3.2, 2.2, 3.0);
  scene.add(fillLight);

  // =========================================================================
  // HERO LAB STUDIO STAGE (Visible on "Hero Mascot" Tab)
  // =========================================================================
  const heroStageGroup = new THREE.Group();
  scene.add(heroStageGroup);

  const floorMat = new THREE.MeshStandardMaterial({ color: "#261c36", roughness: 0.88, metalness: 0.05 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 48), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  heroStageGroup.add(floor);

  const plinthMat = new THREE.MeshStandardMaterial({ color: "#382b4d", roughness: 0.68, metalness: 0.14 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.94, 0.055, 48), plinthMat);
  plinth.position.y = -0.028;
  plinth.receiveShadow = true;
  heroStageGroup.add(plinth);

  const plinthRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.90, 0.009, 10, 64),
    new THREE.MeshStandardMaterial({ color: "#3b82f6", emissive: "#2b70e4", emissiveIntensity: 0.9, roughness: 0.3 })
  );
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = -0.004;
  heroStageGroup.add(plinthRing);

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.76),
    new THREE.MeshBasicMaterial({ map: makeContactShadowTexture(), transparent: true, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.003;
  heroStageGroup.add(contactShadow);

  // Dreamy Bokeh Fairy-Light Strings behind Hero Lab
  const fairyGroup = new THREE.Group();
  const wireMat = new THREE.MeshBasicMaterial({ color: "#4e405e" });
  const bulbMat = new THREE.MeshStandardMaterial({ color: "#ffe9b0", emissive: "#ffbe55", emissiveIntensity: 2.3, roughness: 0.2 });
  const addFairyStrand = (yBase: number, zDist: number, sag: number, bulbCount: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const x = -4.2 + u * 8.4;
      const y = yBase - Math.sin(u * Math.PI) * sag + Math.sin(u * Math.PI * 3) * 0.14;
      const z = zDist - Math.cos((u - 0.5) * Math.PI) * 0.65;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    fairyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.005, 6, false), wireMat));
    for (let i = 1; i < bulbCount; i++) {
      const p = curve.getPoint(i / bulbCount);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), bulbMat);
      bulb.position.set(p.x, p.y - 0.03, p.z);
      fairyGroup.add(bulb);
    }
  };
  addFairyStrand(2.05, -2.55, 0.62, 11);
  addFairyStrand(1.42, -3.15, 0.48, 12);
  addFairyStrand(2.65, -3.65, 0.52, 9);
  heroStageGroup.add(fairyGroup);

  // =========================================================================
  // BUILD ALL 7 MODULAR 3D MOVIE SETS (STAGE 3 COMPLETE!)
  // =========================================================================
  const setA = buildSetABedroom();
  const setB = buildSetBCityStreet();
  const setC = buildSetCCityBus();
  const setD = buildSetDRooftop();
  const setE = buildSetEOfficeLibrary();
  const setF = buildSetFLocalShop();
  const setG = buildSetGLivingRoom();
  setA.root.visible = false;
  setB.root.visible = false;
  setC.root.visible = false;
  setD.root.visible = false;
  setE.root.visible = false;
  setF.root.visible = false;
  setG.root.visible = false;
  scene.add(setA.root, setB.root, setC.root, setD.root, setE.root, setF.root, setG.root);

  // =========================================================================
  // MASTER NEXALPH HERO + PROPS + FLOATING VFX (Shared Across All Sets!)
  // =========================================================================
  const heroHolder = new THREE.Group();
  scene.add(heroHolder);

  const hero = buildNexalphHero({
    hoodieColor: "#2b70e4",
    neckStyle: "charcoal",
    legStyle: "joggers",
    eyeStyle: "sclera",
    outlineMultiplier: 0.95,
    pocketPhone: true,
  });
  heroHolder.add(hero.root);

  const propsKit = buildHandheldPropsKit();
  hero.rightHandAnchor.add(propsKit.phoneGroup);
  hero.rightHandAnchor.add(propsKit.cashEnvelopeGroup);
  hero.leftHandAnchor.add(propsKit.bookGroup);
  propsKit.phoneGroup.visible = false;
  propsKit.cashEnvelopeGroup.visible = false;
  propsKit.bookGroup.visible = false;

  const floatingVfx = buildFloatingVfxShowcase();
  heroHolder.add(floatingVfx.group);

  // =========================================================================
  // STATE & TRANSITIONS
  // =========================================================================
  let activeTab: StudioTab = "hero";
  let currentExpr: HeroExpression = "smug";
  let currentEyeStyle: HeroEyeStyle = "sclera";
  let currentPose: HeroPosePreset = "idle";
  let currentMood: LightingMood = "plum";
  let currentCamId = "hero34";
  let talkEnabled = false;
  let dofEnabled = true;
  let autoSweep = false;

  let camTransitioning = false;
  const desiredCamPos = TAB_CAMERAS.hero[0].pos.clone();
  const desiredCamLook = TAB_CAMERAS.hero[0].look.clone();
  let desiredFov = TAB_CAMERAS.hero[0].fov;
  let desiredAperture = TAB_CAMERAS.hero[0].dofAperture;
  let desiredMaxBlur = TAB_CAMERAS.hero[0].dofMaxBlur;

  controls.addEventListener("start", () => {
    camTransitioning = false;
    autoSweep = false;
    const chk = document.getElementById("chk-autosweep") as HTMLInputElement | null;
    if (chk) chk.checked = false;
  });

  const syncPropsWithPose = (pose: HeroPosePreset) => {
    const showPhone = pose === "phone_glow" || pose === "panic_burst";
    propsKit.phoneGroup.visible = showPhone;
    propsKit.cashEnvelopeGroup.visible = pose === "cash_envelope";
    propsKit.bookGroup.visible = pose === "reading_book";
    propsKit.setPhoneScreen(pose === "panic_burst" ? "notifications" : "no_service");
    propsKit.phoneLight.intensity = showPhone ? (currentMood === "dark_phone" ? 1.35 : 0.45) : 0;
  };

  const applyMood = (mood: LightingMood) => {
    currentMood = mood;

    if (mood === "plum") {
      scene.background = new THREE.Color("#2e223d");
      (scene.fog as THREE.FogExp2).color.set("#2e223d");
      (scene.fog as THREE.FogExp2).density = activeTab === "hero" ? 0.042 : 0.016;
      floorMat.color.set("#261c36");
      plinthMat.color.set("#382b4d");
      fairyGroup.visible = activeTab === "hero";
      hemi.color.set("#efe5ff");
      hemi.groundColor.set("#2f2242");
      hemi.intensity = 0.56;
      keyLight.color.set("#fff0d9");
      keyLight.intensity = 1.24;
      keyLight.position.set(4.5, 7.5, 5.2);
      rimLight.color.set("#c0a8ff");
      rimLight.intensity = 0.85;
      fillLight.color.set("#8cb0ff");
      fillLight.intensity = 0.28;
      engine.attachEnvironment(scene, 0.22);
      engine.setExposure(0.88);
      setA.setMood("warm_night_twist");
      setB.setMood("evening_neon");
      setC.sky.setSkyPreset("night");
      setD.setMood("starry_night");
    } else if (mood === "dark_phone") {
      scene.background = new THREE.Color("#070a15");
      (scene.fog as THREE.FogExp2).color.set("#070a15");
      (scene.fog as THREE.FogExp2).density = activeTab === "hero" ? 0.042 : 0.022;
      floorMat.color.set("#0a0d1a");
      plinthMat.color.set("#12172a");
      fairyGroup.visible = false;
      hemi.color.set("#283a6e");
      hemi.groundColor.set("#05060d");
      hemi.intensity = 0.20;
      keyLight.color.set("#5e88cc");
      keyLight.intensity = 0.24;
      keyLight.position.set(-2.5, 5.5, 2.0);
      rimLight.color.set("#77a8ff");
      rimLight.intensity = 0.95;
      fillLight.color.set("#1b2a4d");
      fillLight.intensity = 0.14;
      engine.attachEnvironment(scene, 0.06);
      engine.setExposure(0.88);
      setA.setMood("dark_coldopen");
      setB.setMood("evening_neon");
      setD.setMood("starry_night");
    } else if (mood === "daylight") {
      scene.background = new THREE.Color("#b4d2ee");
      (scene.fog as THREE.FogExp2).color.set("#b4d2ee");
      (scene.fog as THREE.FogExp2).density = activeTab === "hero" ? 0.022 : 0.010;
      floorMat.color.set("#99acc2");
      plinthMat.color.set("#7d91a8");
      fairyGroup.visible = false;
      hemi.color.set("#f2f7ff");
      hemi.groundColor.set("#6b7f99");
      hemi.intensity = 0.76;
      keyLight.color.set("#fff6e6");
      keyLight.intensity = 1.45;
      keyLight.position.set(6.5, 10.5, 6.5);
      rimLight.color.set("#cde4ff");
      rimLight.intensity = 0.45;
      fillLight.color.set("#dbeafe");
      fillLight.intensity = 0.28;
      engine.attachEnvironment(scene, 0.28);
      engine.setExposure(0.86);
      setA.setMood("morning_day");
      setB.setMood("sunny_afternoon");
      setC.sky.setSkyPreset("daylight");
      setD.setMood("golden_sunset");
    } else if (mood === "sunset") {
      scene.background = new THREE.Color("#d98b68");
      (scene.fog as THREE.FogExp2).color.set("#d98b68");
      (scene.fog as THREE.FogExp2).density = 0.012;
      floorMat.color.set("#69434e");
      plinthMat.color.set("#80535e");
      fairyGroup.visible = activeTab === "hero";
      hemi.color.set("#ffdbb3");
      hemi.groundColor.set("#4a2d4c");
      hemi.intensity = 0.62;
      keyLight.color.set("#ffb866");
      keyLight.intensity = 1.75;
      keyLight.position.set(8.5, 3.8, 5.5);
      rimLight.color.set("#ff91b8");
      rimLight.intensity = 0.80;
      fillLight.color.set("#8a68a8");
      fillLight.intensity = 0.28;
      engine.attachEnvironment(scene, 0.22);
      engine.setExposure(0.88);
      setA.setMood("warm_night_twist");
      setB.setMood("chaos_overcast");
      setC.sky.setSkyPreset("sunset");
      setD.setMood("golden_sunset");
    } else if (mood === "rooftop") {
      scene.background = new THREE.Color("#11152c");
      (scene.fog as THREE.FogExp2).color.set("#11152c");
      (scene.fog as THREE.FogExp2).density = 0.012;
      floorMat.color.set("#191d33");
      plinthMat.color.set("#272b45");
      fairyGroup.visible = activeTab === "hero";
      hemi.color.set("#5c72b5");
      hemi.groundColor.set("#181429");
      hemi.intensity = 0.36;
      keyLight.color.set("#ffd18c");
      keyLight.intensity = 0.85;
      keyLight.position.set(4.5, 6.5, 4.5);
      rimLight.color.set("#82aaff");
      rimLight.intensity = 0.95;
      fillLight.color.set("#ffaa55");
      fillLight.intensity = 0.26;
      engine.attachEnvironment(scene, 0.14);
      engine.setExposure(0.92);
      setA.setMood("warm_night_twist");
      setB.setMood("evening_neon");
      setC.sky.setSkyPreset("night");
      setD.setMood("starry_night");
    }

    // Highlight matching mood chip in UI
    document.querySelectorAll("#mood-buttons .chip").forEach((el) => {
      el.classList.toggle("active", (el as HTMLElement).dataset.mood === mood);
    });
    syncPropsWithPose(currentPose);
  };

  const setCameraTarget = (target: CameraRigTarget, instant = false) => {
    currentCamId = target.id;
    desiredCamPos.copy(target.pos);
    desiredCamLook.copy(target.look);
    desiredFov = target.fov;
    desiredAperture = target.dofAperture;
    desiredMaxBlur = target.dofMaxBlur;

    const readout = document.getElementById("cam-readout");
    if (readout) readout.textContent = `Camera: ${target.label}`;

    if (instant) {
      camera.position.copy(target.pos);
      controls.target.copy(target.look);
      camera.fov = target.fov;
      camera.updateProjectionMatrix();
      camTransitioning = false;
    } else {
      camTransitioning = true;
    }
  };

  const renderCameraButtons = (tab: StudioTab) => {
    const grid = document.getElementById("camera-buttons");
    if (!grid) return;
    const cams = TAB_CAMERAS[tab];
    grid.innerHTML = cams
      .map(
        (c, i) =>
          `<button class="chip${i === 0 ? " active" : ""}" data-cam="${c.id}">${c.label}</button>`
      )
      .join("");
  };

  const switchTab = (tab: StudioTab, opts?: { instant?: boolean; skipDefaultMood?: boolean }) => {
    activeTab = tab;
    heroStageGroup.visible = tab === "hero";
    setA.root.visible = tab === "setA";
    setB.root.visible = tab === "setB";
    setC.root.visible = tab === "setC";
    setD.root.visible = tab === "setD";
    setE.root.visible = tab === "setE";
    setF.root.visible = tab === "setF";
    setG.root.visible = tab === "setG";

    // Place hero naturally in each 3D Movie Set!
    if (tab === "hero") {
      heroHolder.position.set(0, 0, 0);
      heroHolder.rotation.set(0, 0, 0);
      floatingVfx.setMode("gold_question");
      if (!opts?.skipDefaultMood) applyMood("plum");
    } else if (tab === "setA") {
      heroHolder.position.set(-0.55, 0, -0.35);
      heroHolder.rotation.set(0, 0.22, 0);
      floatingVfx.setMode("none");
      if (!opts?.skipDefaultMood) applyMood("plum");
    } else if (tab === "setB") {
      heroHolder.position.set(-0.25, 0.18, -4.6);
      heroHolder.rotation.set(0, 0.15, 0);
      floatingVfx.setMode("none");
      if (!opts?.skipDefaultMood) applyMood("daylight");
    } else if (tab === "setC") {
      heroHolder.position.set(0.08, 0.52, -0.25);
      heroHolder.rotation.set(0, 0.55, 0);
      floatingVfx.setMode("none");
      if (!opts?.skipDefaultMood) applyMood("daylight");
    } else if (tab === "setD") {
      heroHolder.position.set(0.0, 0, -2.85);
      heroHolder.rotation.set(0, 0.35, 0);
      floatingVfx.setMode("none");
      if (!opts?.skipDefaultMood) applyMood("rooftop");
    } else if (tab === "setE") {
      heroHolder.position.set(0.0, 0, -0.55);
      heroHolder.rotation.set(0, 0.15, 0);
      floatingVfx.setMode("none");
      if (!opts?.skipDefaultMood) applyMood("daylight");
    } else if (tab === "setF") {
      heroHolder.position.set(-0.55, 0, -0.95);
      heroHolder.rotation.set(0, Math.PI - 0.25, 0);
      floatingVfx.setMode("none");
      if (!opts?.skipDefaultMood) applyMood("daylight");
    } else if (tab === "setG") {
      heroHolder.position.set(1.15, 0, -0.95);
      heroHolder.rotation.set(0, 1.35, 0);
      floatingVfx.setMode("none");
      if (!opts?.skipDefaultMood) applyMood("plum");
    }

    document.querySelectorAll("#stage-tabs .tab").forEach((el) => {
      el.classList.toggle("active", (el as HTMLElement).dataset.tab === tab);
    });

    renderCameraButtons(tab);
    setCameraTarget(TAB_CAMERAS[tab][0], opts?.instant ?? false);
  };

  // =========================================================================
  // WIRE UI CONTROLS
  // =========================================================================
  const activateInGroup = (containerId: string, clicked: Element) => {
    document.querySelectorAll(`#${containerId} .chip, #${containerId} .swatch`).forEach((el) => {
      el.classList.remove("active");
    });
    clicked.classList.add("active");
  };

  document.getElementById("stage-tabs")?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest("[data-tab]") as HTMLElement | null;
    if (!btn) return;
    switchTab(btn.dataset.tab as StudioTab);
  });

  document.getElementById("camera-buttons")?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest("[data-cam]") as HTMLElement | null;
    if (!btn) return;
    autoSweep = false;
    (document.getElementById("chk-autosweep") as HTMLInputElement).checked = false;
    activateInGroup("camera-buttons", btn);
    const found = TAB_CAMERAS[activeTab].find((c) => c.id === btn.dataset.cam);
    if (found) setCameraTarget(found);
  });

  document.getElementById("expression-buttons")?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest("[data-expr]") as HTMLElement | null;
    if (!btn) return;
    activateInGroup("expression-buttons", btn);
    currentExpr = btn.dataset.expr as HeroExpression;
  });

  document.getElementById("pose-buttons")?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest("[data-pose]") as HTMLElement | null;
    if (!btn) return;
    activateInGroup("pose-buttons", btn);
    currentPose = btn.dataset.pose as HeroPosePreset;
    syncPropsWithPose(currentPose);
  });

  document.getElementById("mood-buttons")?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest("[data-mood]") as HTMLElement | null;
    if (!btn) return;
    activateInGroup("mood-buttons", btn);
    applyMood(btn.dataset.mood as LightingMood);
  });

  document.getElementById("vfx-buttons")?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest("[data-vfx]") as HTMLElement | null;
    if (!btn) return;
    activateInGroup("vfx-buttons", btn);
    floatingVfx.setMode(btn.dataset.vfx as FloatingFxMode);
  });

  document.getElementById("hoodie-swatches")?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest("[data-color]") as HTMLElement | null;
    if (!btn) return;
    activateInGroup("hoodie-swatches", btn);
    hero.setHoodieColor(btn.dataset.color!);
  });

  document.getElementById("sel-outline")?.addEventListener("change", (e) => {
    hero.setOutlineScale(Number((e.target as HTMLSelectElement).value));
  });
  document.getElementById("sel-eyes")?.addEventListener("change", (e) => {
    currentEyeStyle = (e.target as HTMLSelectElement).value as HeroEyeStyle;
  });
  document.getElementById("sel-neck")?.addEventListener("change", (e) => {
    hero.setNeckStyle((e.target as HTMLSelectElement).value as HeroNeckStyle);
  });
  document.getElementById("sel-legs")?.addEventListener("change", (e) => {
    hero.setLegStyle((e.target as HTMLSelectElement).value as HeroLegStyle);
  });
  document.getElementById("chk-pocketphone")?.addEventListener("change", (e) => {
    hero.setPocketPhoneVisible((e.target as HTMLInputElement).checked);
  });
  document.getElementById("chk-talk")?.addEventListener("change", (e) => {
    talkEnabled = (e.target as HTMLInputElement).checked;
  });
  document.getElementById("chk-dof")?.addEventListener("change", (e) => {
    dofEnabled = (e.target as HTMLInputElement).checked;
  });
  document.getElementById("chk-autosweep")?.addEventListener("change", (e) => {
    autoSweep = (e.target as HTMLInputElement).checked;
    if (autoSweep) camTransitioning = false;
  });
  document.getElementById("btn-letterbox")?.addEventListener("click", (e) => {
    const btn = e.currentTarget as HTMLElement;
    const active = btn.classList.toggle("active");
    document.body.classList.toggle("no-letterbox", !active);
  });

  const togglePanel = () => {
    const hidden = document.body.classList.toggle("panel-hidden");
    const btn = document.getElementById("btn-ui-toggle");
    if (btn) btn.textContent = hidden ? "Show Panel" : "Hide Panel";
  };
  document.getElementById("btn-ui-toggle")?.addEventListener("click", togglePanel);
  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "h") togglePanel();
  });

  window.addEventListener("resize", () => {
    const w = Math.max(320, wrap.clientWidth);
    const h = Math.max(240, wrap.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    engine.resize(w, h, Math.min(window.devicePixelRatio || 1, 1.5));
  });

  // URL parameter loader for bookmarks & visual QA
  const params = new URLSearchParams(window.location.search);
  if (params.get("hideui") === "1") document.body.classList.add("panel-hidden");
  const tabParam = (params.get("tab") as StudioTab | null) ?? "hero";
  const moodParam = params.get("mood") as LightingMood | null;
  switchTab(tabParam, { instant: true, skipDefaultMood: Boolean(moodParam) });
  if (moodParam) applyMood(moodParam);
  if (params.get("expr")) currentExpr = params.get("expr") as HeroExpression;
  if (params.get("pose")) {
    currentPose = params.get("pose") as HeroPosePreset;
    syncPropsWithPose(currentPose);
  }
  if (params.get("vfx")) floatingVfx.setMode(params.get("vfx") as FloatingFxMode);
  if (params.get("cam")) {
    const found = TAB_CAMERAS[activeTab].find((c) => c.id === params.get("cam"));
    if (found) setCameraTarget(found, true);
  }
  if (params.get("outline")) hero.setOutlineScale(Number(params.get("outline")));
  if (params.get("eyes")) currentEyeStyle = params.get("eyes") as HeroEyeStyle;

  const snapMode = params.get("snap") === "1";

  // =========================================================================
  // MAIN REAL-TIME RENDER LOOP
  // =========================================================================
  const clock = new THREE.Clock();
  let lastFaceUpdate = -1;
  let frameCount = 0;

  const animate = () => {
    frameCount++;
    if (!snapMode || frameCount < 4) {
      requestAnimationFrame(animate);
    }
    const dt = snapMode ? 0.016 : Math.min(clock.getDelta(), 0.05);
    const t = snapMode ? 0.35 : clock.elapsedTime;

    applyHeroPose(hero, currentPose, t);
    // Keep floating 3D thought bubbles & VFX oriented cleanly toward camera regardless of hero turn!
    floatingVfx.group.rotation.y = -heroHolder.rotation.y;
    floatingVfx.update(t);

    if (activeTab === "setA") setA.update(t);
    else if (activeTab === "setB") setB.update(t);
    else if (activeTab === "setC") {
      setC.update(t);
      // Match hero subtle bounce with moving bus floor!
      heroHolder.position.y = setC.busBodyGroup.position.y + 0.16;
    } else if (activeTab === "setD") setD.update(t);
    else if (activeTab === "setE") setE.update(t);
    else if (activeTab === "setF") setF.update(t);
    else if (activeTab === "setG") setG.update(t);

    if (t - lastFaceUpdate > 0.042) {
      lastFaceUpdate = t;
      const blinkCycle = t % 4.1;
      const blink = blinkCycle > 3.92 ? Math.sin(((blinkCycle - 3.92) / 0.18) * Math.PI) : 0;
      const talk = talkEnabled
        ? Math.max(0, Math.sin(t * 14) * 0.55 + Math.sin(t * 23) * 0.35 + 0.15)
        : 0;

      hero.face.update({
        expression: currentExpr,
        eyeStyle: currentEyeStyle,
        blink,
        talk,
        time: t,
      });
    }

    if (autoSweep) {
      const baseDist = activeTab === "hero" ? 2.5 : activeTab === "setB" ? 11.0 : 5.5;
      const angle = t * 0.36;
      const dist = baseDist + Math.sin(t * 0.5) * (baseDist * 0.25);
      const elev = (activeTab === "hero" ? 1.38 : 2.6) + Math.sin(t * 0.35) * 0.65;
      camera.position.set(Math.sin(angle) * dist, elev, Math.cos(angle) * dist);
      controls.target.set(0, activeTab === "hero" ? 1.2 : 1.5, activeTab === "setB" ? -4.5 : -1.0);
    } else if (camTransitioning) {
      const k = 1 - Math.exp(-5.5 * dt);
      camera.position.lerp(desiredCamPos, k);
      controls.target.lerp(desiredCamLook, k);
      camera.fov += (desiredFov - camera.fov) * k;
      camera.updateProjectionMatrix();
      if (
        camera.position.distanceTo(desiredCamPos) < 0.01 &&
        controls.target.distanceTo(desiredCamLook) < 0.01
      ) {
        camTransitioning = false;
      }
    }

    controls.update();

    const focusPoint =
      activeTab === "hero"
        ? new THREE.Vector3(0, currentCamId === "zipper" ? 0.96 : 1.48, 0)
        : controls.target;
    const dof: DoFConfig = {
      enabled: dofEnabled && desiredAperture > 0.0001,
      focus: camera.position.distanceTo(focusPoint),
      aperture: desiredAperture,
      maxblur: desiredMaxBlur,
    };

    engine.render(scene, camera, dof);
  };

  animate();
}

initLab();
