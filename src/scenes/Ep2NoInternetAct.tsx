import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { DoFConfig, WhatIfRenderer } from "../engine/dofRenderer";
import { applyHeroPose, buildNexalphHero, NexalphHeroRig } from "../engine/heroCharacter";
import { buildFloatingVfxShowcase, buildHandheldPropsKit, FloatingVfxShowcase, HandheldPropsKit } from "../engine/heroPropsAndBubbles";
import { buildSetABedroom, SetABedroomRig } from "../worlds/ep2/setABedroom";
import { buildSetBCityStreet, SetBCityStreetRig } from "../worlds/ep2/setBCityStreet";
import { buildSetCCityBus, SetCCityBusRig } from "../worlds/ep2/setCCityBus";
import { buildSetDRooftop, SetDRooftopRig } from "../worlds/ep2/setDRooftop";
import { buildSetEOfficeLibrary, SetEOfficeLibraryRig } from "../worlds/ep2/setEOfficeLibrary";
import { buildSetFLocalShop, SetFLocalShopRig } from "../worlds/ep2/setFLocalShop";
import { buildSetGLivingRoom, SetGLivingRoomRig } from "../worlds/ep2/setGLivingRoom";
import { EP2_SCENES } from "../projects/ep2-no-internet/ep2DirectorTimeline";
import { CameraKeyframe, Ep2MoodId, Ep2SceneSegment, HeroActionCue } from "../projects/ep2-no-internet/ep2TimelineTypes";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function sampleCameraPath(path: CameraKeyframe[], t: number) {
  if (path.length === 0) {
    return {
      pos: new THREE.Vector3(0, 2, 5),
      look: new THREE.Vector3(0, 1.3, 0),
      fov: 44,
      aperture: 0,
      maxblur: 0.008,
    };
  }
  if (t <= path[0].t || path.length === 1) {
    const k = path[0];
    return {
      pos: new THREE.Vector3(...k.pos),
      look: new THREE.Vector3(...k.look),
      fov: k.fov ?? 44,
      aperture: k.aperture ?? 0,
      maxblur: k.maxblur ?? 0.01,
    };
  }
  const last = path[path.length - 1];
  if (t >= last.t) {
    return {
      pos: new THREE.Vector3(...last.pos),
      look: new THREE.Vector3(...last.look),
      fov: last.fov ?? 44,
      aperture: last.aperture ?? 0,
      maxblur: last.maxblur ?? 0.01,
    };
  }
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    if (t >= a.t && t <= b.t) {
      const u = smoothstep((t - a.t) / Math.max(0.001, b.t - a.t));
      return {
        pos: new THREE.Vector3(
          lerp(a.pos[0], b.pos[0], u),
          lerp(a.pos[1], b.pos[1], u),
          lerp(a.pos[2], b.pos[2], u)
        ),
        look: new THREE.Vector3(
          lerp(a.look[0], b.look[0], u),
          lerp(a.look[1], b.look[1], u),
          lerp(a.look[2], b.look[2], u)
        ),
        fov: lerp(a.fov ?? 44, b.fov ?? 44, u),
        aperture: lerp(a.aperture ?? 0, b.aperture ?? 0, u),
        maxblur: lerp(a.maxblur ?? 0.01, b.maxblur ?? 0.01, u),
      };
    }
  }
  return {
    pos: new THREE.Vector3(...last.pos),
    look: new THREE.Vector3(...last.look),
    fov: last.fov ?? 44,
    aperture: last.aperture ?? 0,
    maxblur: last.maxblur ?? 0.01,
  };
}

function sampleHeroCue(cues: HeroActionCue[], t: number): {
  pos: [number, number, number];
  rotY: number;
  cue: HeroActionCue;
} {
  let active = cues[0];
  let next: HeroActionCue | null = null;
  for (let i = 0; i < cues.length; i++) {
    if (t >= cues[i].t) {
      active = cues[i];
      next = i + 1 < cues.length ? cues[i + 1] : null;
    }
  }
  if (next && next.t - active.t > 0.01) {
    const u = smoothstep((t - active.t) / (next.t - active.t));
    // Smoothly glide hero position when moving between cues inside the same set!
    const distSq =
      (next.pos[0] - active.pos[0]) ** 2 +
      (next.pos[1] - active.pos[1]) ** 2 +
      (next.pos[2] - active.pos[2]) ** 2;
    if (distSq > 0.001 && active.pose === "walk") {
      return {
        pos: [
          lerp(active.pos[0], next.pos[0], u),
          lerp(active.pos[1], next.pos[1], u),
          lerp(active.pos[2], next.pos[2], u),
        ],
        rotY: lerp(active.rotY, next.rotY, u),
        cue: active,
      };
    }
  }
  return { pos: active.pos, rotY: active.rotY, cue: active };
}

interface Handles {
  engine: WhatIfRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  hemi: THREE.HemisphereLight;
  keyLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
  heroHolder: THREE.Group;
  hero: NexalphHeroRig;
  propsKit: HandheldPropsKit;
  vfx: FloatingVfxShowcase;
  setA?: SetABedroomRig;
  setB?: SetBCityStreetRig;
  setC?: SetCCityBusRig;
  setD?: SetDRooftopRig;
  setE?: SetEOfficeLibraryRig;
  setF?: SetFLocalShopRig;
  setG?: SetGLivingRoomRig;
}

export interface Ep2NoInternetActProps {
  startSec: number;
  audioFile?: string;
}

/**
 * NEXALPH STUDIO — EPISODE 2 (16:9 LONG-FORM CINEMA ENGINE)
 * "What If the Internet Permanently Shut Down Tomorrow?"
 *
 * Renders any time window [startSec, startSec + duration] with:
 * - Seamless One-Camera Continuous Choreography inside each of our 7 Movie Sets (A-G)
 * - Upgraded Royal-Blue Hoodie Hero Mascot + 2048x1024 Face Rig + Live Lip-Sync
 * - Full Stage 4 VFX & Auto-Camera-Facing 3D Thought Bubbles
 * - True Cinematic Lighting Moods + Depth-of-Field Bokeh + 2.35:1 Film Letterbox
 */
export const Ep2NoInternetAct: React.FC<Ep2NoInternetActProps> = ({
  startSec,
  audioFile = "ep2-no-internet-mix.wav",
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handlesRef = useRef<Handles | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new WhatIfRenderer(canvas, width, height);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070a15");
    scene.fog = new THREE.FogExp2("#070a15", 0.015);
    engine.attachEnvironment(scene, 0.22);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.08, 160);

    const hemi = new THREE.HemisphereLight("#e8dfff", "#2c223c", 0.56);
    const keyLight = new THREE.DirectionalLight("#fff1dc", 1.32);
    keyLight.position.set(5.5, 9.5, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -14;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.bias = -0.0005;

    const rimLight = new THREE.DirectionalLight("#b8a6ff", 0.85);
    rimLight.position.set(-4.5, 5.2, -5.0);
    scene.add(hemi, keyLight, rimLight);

    const heroHolder = new THREE.Group();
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

    const vfx = buildFloatingVfxShowcase();
    heroHolder.add(vfx.group);
    scene.add(heroHolder);

    handlesRef.current = {
      engine, scene, camera, hemi, keyLight, rimLight,
      heroHolder, hero, propsKit, vfx,
    };

    return () => {
      hero.dispose();
      engine.dispose();
      handlesRef.current = null;
    };
  }, [width, height]);

  const t = startSec + frame / fps;

  // Find active scene segment
  const activeScene: Ep2SceneSegment =
    EP2_SCENES.find((s) => t >= s.startSec && t < s.endSec) ?? EP2_SCENES[EP2_SCENES.length - 1];

  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;

    const {
      engine, scene, camera, hemi, keyLight, rimLight,
      heroHolder, hero, propsKit, vfx,
    } = h;

    // 1. Lazy-build ONLY the active 3D Movie Set on demand (7x faster startup & lower VRAM!)
    if (activeScene.set === "setA" && !h.setA) { h.setA = buildSetABedroom(); scene.add(h.setA.root); }
    if (activeScene.set === "setB" && !h.setB) { h.setB = buildSetBCityStreet(); scene.add(h.setB.root); }
    if (activeScene.set === "setC" && !h.setC) { h.setC = buildSetCCityBus(); scene.add(h.setC.root); }
    if (activeScene.set === "setD" && !h.setD) { h.setD = buildSetDRooftop(); scene.add(h.setD.root); }
    if (activeScene.set === "setE" && !h.setE) { h.setE = buildSetEOfficeLibrary(); scene.add(h.setE.root); }
    if (activeScene.set === "setF" && !h.setF) { h.setF = buildSetFLocalShop(); scene.add(h.setF.root); }
    if (activeScene.set === "setG" && !h.setG) { h.setG = buildSetGLivingRoom(); scene.add(h.setG.root); }

    if (h.setA) h.setA.root.visible = activeScene.set === "setA";
    if (h.setB) h.setB.root.visible = activeScene.set === "setB";
    if (h.setC) h.setC.root.visible = activeScene.set === "setC";
    if (h.setD) h.setD.root.visible = activeScene.set === "setD";
    if (h.setE) h.setE.root.visible = activeScene.set === "setE";
    if (h.setF) h.setF.root.visible = activeScene.set === "setF";
    if (h.setG) h.setG.root.visible = activeScene.set === "setG";

    // 2. Apply Cinematic Lighting Mood
    const mood: Ep2MoodId = activeScene.mood;
    if (mood === "dark_coldopen") {
      scene.background = new THREE.Color("#070a15");
      (scene.fog as THREE.FogExp2).color.set("#070a15");
      (scene.fog as THREE.FogExp2).density = 0.022;
      hemi.color.set("#283a6e");
      hemi.groundColor.set("#05060d");
      hemi.intensity = 0.18;
      keyLight.color.set("#5e88cc");
      keyLight.intensity = 0.22;
      rimLight.color.set("#77a8ff");
      rimLight.intensity = 0.92;
      engine.attachEnvironment(scene, 0.06);
      engine.setExposure(0.88);
      h.setA?.setMood("dark_coldopen");
    } else if (mood === "warm_night") {
      scene.background = new THREE.Color("#1a1529");
      (scene.fog as THREE.FogExp2).color.set("#1a1529");
      (scene.fog as THREE.FogExp2).density = 0.015;
      hemi.color.set("#e6d8ff");
      hemi.groundColor.set("#2c1e38");
      hemi.intensity = 0.48;
      keyLight.color.set("#ffdfa8");
      keyLight.intensity = 0.95;
      rimLight.color.set("#c0a8ff");
      rimLight.intensity = 0.75;
      engine.attachEnvironment(scene, 0.18);
      engine.setExposure(0.90);
      h.setA?.setMood("warm_night_twist");
    } else if (mood === "chaos_overcast") {
      scene.background = new THREE.Color("#8b9bb3");
      (scene.fog as THREE.FogExp2).color.set("#8b9bb3");
      (scene.fog as THREE.FogExp2).density = 0.012;
      hemi.color.set("#d8e2f0");
      hemi.groundColor.set("#4a5568");
      hemi.intensity = 0.68;
      keyLight.color.set("#e2e8f0");
      keyLight.intensity = 1.15;
      rimLight.color.set("#94a3b8");
      rimLight.intensity = 0.45;
      engine.attachEnvironment(scene, 0.22);
      engine.setExposure(0.86);
      h.setB?.setMood("chaos_overcast");
    } else if (mood === "evening_neon") {
      scene.background = new THREE.Color("#141933");
      (scene.fog as THREE.FogExp2).color.set("#141933");
      (scene.fog as THREE.FogExp2).density = 0.012;
      hemi.color.set("#6b82c4");
      hemi.groundColor.set("#1c1830");
      hemi.intensity = 0.40;
      keyLight.color.set("#ffd18c");
      keyLight.intensity = 0.78;
      rimLight.color.set("#82aaff");
      rimLight.intensity = 0.90;
      engine.attachEnvironment(scene, 0.14);
      engine.setExposure(0.92);
      h.setB?.setMood("evening_neon");
    } else if (mood === "golden_sunset") {
      scene.background = new THREE.Color("#d98b68");
      (scene.fog as THREE.FogExp2).color.set("#d98b68");
      (scene.fog as THREE.FogExp2).density = 0.010;
      hemi.color.set("#ffdbb3");
      hemi.groundColor.set("#4a2d4c");
      hemi.intensity = 0.62;
      keyLight.color.set("#ffb866");
      keyLight.intensity = 1.72;
      rimLight.color.set("#ff91b8");
      rimLight.intensity = 0.80;
      engine.attachEnvironment(scene, 0.22);
      engine.setExposure(0.88);
      h.setD?.setMood("golden_sunset");
    } else if (mood === "starry_night") {
      scene.background = new THREE.Color("#11152c");
      (scene.fog as THREE.FogExp2).color.set("#11152c");
      (scene.fog as THREE.FogExp2).density = 0.010;
      hemi.color.set("#5c72b5");
      hemi.groundColor.set("#181429");
      hemi.intensity = 0.36;
      keyLight.color.set("#ffd18c");
      keyLight.intensity = 0.82;
      rimLight.color.set("#82aaff");
      rimLight.intensity = 0.95;
      engine.attachEnvironment(scene, 0.14);
      engine.setExposure(0.92);
      h.setD?.setMood("starry_night");
    } else {
      // morning_day / sunny_day
      scene.background = new THREE.Color("#b4d2ee");
      (scene.fog as THREE.FogExp2).color.set("#b4d2ee");
      (scene.fog as THREE.FogExp2).density = 0.008;
      hemi.color.set("#f2f7ff");
      hemi.groundColor.set("#6b7f99");
      hemi.intensity = 0.76;
      keyLight.color.set("#fff6e6");
      keyLight.intensity = 1.42;
      rimLight.color.set("#cde4ff");
      rimLight.intensity = 0.45;
      engine.attachEnvironment(scene, 0.26);
      engine.setExposure(0.86);
      h.setA?.setMood("morning_day");
      h.setB?.setMood("sunny_afternoon");
      h.setC?.sky.setSkyPreset("daylight");
    }

    // 3. Update active set real-time animations
    if (activeScene.set === "setA") h.setA?.update(t);
    else if (activeScene.set === "setB") h.setB?.update(t);
    else if (activeScene.set === "setC") h.setC?.update(t);
    else if (activeScene.set === "setD") h.setD?.update(t);
    else if (activeScene.set === "setE") h.setE?.update(t);
    else if (activeScene.set === "setF") h.setF?.update(t);
    else if (activeScene.set === "setG") h.setG?.update(t);

    // 4. Drive Hero Position, Pose, Props, Face Rig & Stage 4 VFX!
    const { pos, rotY, cue } = sampleHeroCue(activeScene.heroCues, t);
    const busBounceY = activeScene.set === "setC" && h.setC ? h.setC.busBodyGroup.position.y + 0.16 : 0;
    heroHolder.position.set(pos[0], pos[1] + busBounceY, pos[2]);
    heroHolder.rotation.set(0, rotY, 0);

    applyHeroPose(hero, cue.pose, t);

    const showPhone = cue.pose === "phone_glow" || cue.pose === "panic_burst";
    propsKit.phoneGroup.visible = showPhone;
    propsKit.cashEnvelopeGroup.visible = cue.pose === "cash_envelope";
    propsKit.bookGroup.visible = cue.pose === "reading_book";
    propsKit.setPhoneScreen(cue.pose === "panic_burst" ? "notifications" : "no_service");
    propsKit.phoneLight.intensity = showPhone ? (mood === "dark_coldopen" || mood === "warm_night" ? 1.35 : 0.42) : 0;

    // Natural auto-blink + expressive lip-sync
    const blinkCycle = t % 4.1;
    const blink = blinkCycle > 3.92 ? Math.sin(((blinkCycle - 3.92) / 0.18) * Math.PI) : 0;
    const talk = cue.talk ? Math.max(0, Math.sin(t * 15) * 0.55 + Math.sin(t * 23) * 0.35 + 0.12) : 0;
    hero.face.update({
      expression: cue.expr,
      eyeStyle: "sclera",
      blink,
      talk,
      time: t,
    });

    // Stage 4 VFX auto-facing camera
    vfx.setMode(cue.vfx ?? "none");
    vfx.group.rotation.y = -rotY;
    vfx.update(t);

    // 5. One-Camera Continuous Glide!
    const camState = sampleCameraPath(activeScene.cameraPath, t);
    camera.position.copy(camState.pos);
    camera.fov = camState.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(camState.look);

    const dof: DoFConfig = {
      enabled: camState.aperture > 0.0001,
      focus: camera.position.distanceTo(camState.look),
      aperture: camState.aperture,
      maxblur: camState.maxblur,
    };

    engine.render(scene, camera, dof);
  }, [frame, fps, t, activeScene]);

  // Subtle chapter card opacity (e.g. "7:02 AM", "1 MONTH LATER", "1 YEAR LATER")
  const localT = t - activeScene.startSec;
  const chapDur = activeScene.chapterDuration ?? 2.8;
  const showChapter = Boolean(activeScene.chapterTitle && localT >= 0.15 && localT <= chapDur);
  const chapOpacity = showChapter
    ? Math.min(clamp01((localT - 0.15) / 0.35), clamp01((chapDur - localT) / 0.45))
    : 0;

  // Optional dip-from-black on major time jumps
  const fadeInSec = activeScene.fadeInSec ?? 0;
  const blackFadeOpacity = fadeInSec > 0 ? 1 - clamp01(localT / fadeInSec) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#050508" }}>
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />

      {/* 2.35:1 Film Letterbox Bars */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "5.2%", backgroundColor: "#050508" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "5.2%", backgroundColor: "#050508" }} />

      {/* Optional Chapter Time-Jump Title Card */}
      {showChapter && (
        <div
          style={{
            position: "absolute",
            top: "11%",
            left: "50%",
            transform: "translateX(-50%)",
            opacity: chapOpacity,
            backgroundColor: "rgba(10, 12, 24, 0.78)",
            border: "1px solid rgba(147, 197, 253, 0.45)",
            padding: "8px 26px",
            borderRadius: 999,
            color: "#f8fafc",
            fontFamily: "'Segoe UI', Inter, Arial, sans-serif",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            boxShadow: "0 8px 28px rgba(0,0,0,0.45)",
          }}
        >
          {activeScene.chapterTitle}
        </div>
      )}

      {/* Dip-from-black transition overlay */}
      {blackFadeOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#050508",
            opacity: blackFadeOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      <Audio src={staticFile(audioFile)} startFrom={Math.round(startSec * fps)} />
    </AbsoluteFill>
  );
};
