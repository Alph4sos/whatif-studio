import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { buildWhatIfCharacter, WhatIfCharacterRig } from "../engine/character";
import { DoFConfig, WhatIfRenderer } from "../engine/dofRenderer";
import { EP1_CAPTIONS } from "../projects/ep1-billionaire/captions";
import { buildEp1CinemaSets, Ep1CinemaSets } from "../worlds/ep1CinemaSets";
import { buildEp1Part2Sets, Ep1Part2Sets } from "../worlds/ep1CinemaPart2Sets";

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}
function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function resetPose(c: WhatIfCharacterRig) {
  c.root.visible = true;
  c.hips.position.set(0, 0.68, 0);
  c.torso.rotation.set(0, 0, 0);
  c.head.rotation.set(0, 0, 0);
  c.leftShoulder.rotation.set(0, 0, 0.12);
  c.leftElbow.rotation.set(0, 0, 0);
  c.rightShoulder.rotation.set(0, 0, -0.12);
  c.rightElbow.rotation.set(0, 0, 0);
  c.leftHip.rotation.set(0, 0, 0);
  c.leftKnee.rotation.set(0, 0, 0);
  c.rightHip.rotation.set(0, 0, 0);
  c.rightKnee.rotation.set(0, 0, 0);
}

interface Handles {
  engine: WhatIfRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  baseSets: Ep1CinemaSets;
  p2Sets: Ep1Part2Sets;
  hero: WhatIfCharacterRig;
  owner: WhatIfCharacterRig;
}

/**
 * Part 2 of Episode 1 (0:20.0 -> 0:40.0, 600 frames @ 30fps):
 * 11 dynamic cinema shots synced directly to seconds 20..40 of ep1-billionaire-mix.wav!
 */
export const Ep1Cinema20to40s: React.FC = () => {
  const frame = useCurrentFrame(); // 0..599 -> maps to global t = 20.0 .. 40.0s!
  const { fps, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handlesRef = useRef<Handles | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new WhatIfRenderer(canvas, width, height);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#d9bca4");
    engine.attachEnvironment(scene, 0.24);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 75);

    const hemi = new THREE.HemisphereLight(0xf7e6d4, 0x45365e, 0.44);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffeed6, 1.32);
    sun.position.set(5.5, 6.8, 4.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 26;
    sun.shadow.camera.left = -9;
    sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 9;
    sun.shadow.camera.bottom = -9;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const baseSets = buildEp1CinemaSets();
    const p2Sets = buildEp1Part2Sets();
    // Mount inflated $450,000 menu right onto the diner wall
    baseSets.diner.add(p2Sets.inflatedMenuBoard);
    baseSets.street.add(p2Sets.carPovPhone);

    scene.add(baseSets.diner, baseSets.street, p2Sets.showroom);

    // Signature Nexalph Royal-Blue Hoodie Hero
    const hero = buildWhatIfCharacter({
      skinColor: "#f3f1f5",
      outfitStyle: "hoodie",
      outfitColor: "#2e74e6",
      pantsColor: "#444959",
      hairStyle: "none",
      blush: false,
    });
    scene.add(hero.root);

    // Smug Smiling Burger Shop Owner
    const owner = buildWhatIfCharacter({
      skinColor: "#e8c4a6",
      outfitStyle: "teacher",
      outfitColor: "#9c3830",
      pantsColor: "#383a45",
      hairStyle: "teacher_sides",
      hairColor: "#8c8794",
      mustacheColor: "#6b6573",
      glasses: true,
      blush: true,
    });
    scene.add(owner.root);

    handlesRef.current = { engine, scene, camera, hemi, sun, baseSets, p2Sets, hero, owner };
    return () => {
      engine.dispose();
      handlesRef.current = null;
    };
  }, [width, height]);

  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;

    const t = 20.0 + frame / fps; // Global story time: 20.0s .. 40.0s!
    const { engine, scene, camera, hemi, sun, baseSets, p2Sets, hero, owner } = h;

    baseSets.diner.visible = false;
    baseSets.street.visible = false;
    p2Sets.showroom.visible = false;
    p2Sets.carPovPhone.visible = false;
    p2Sets.carSoldStamp.visible = false;
    p2Sets.houseSoldStamp.visible = false;
    p2Sets.jetSoldStamp.visible = false;
    baseSets.streetBadges.forEach((b) => (b.visible = false));

    resetPose(hero);
    resetPose(owner);
    owner.root.visible = false;

    hemi.intensity = 0.44;
    sun.intensity = 1.32;
    sun.color.set("#ffeed6");

    let dof: DoFConfig = { enabled: false, focus: 4.0, aperture: 0 };

    if (t < 21.35) {
      // ============================================================
      // SHOT 1 (20.00 - 21.35s): SIDE ANGLE — HERO LEANS OVER EMPTY DINER COUNTER
      // ============================================================
      baseSets.diner.visible = true;
      scene.background = new THREE.Color("#d9bca4");
      const lt = t - 20.0;
      const st = clamp01(lt / 1.35);

      hero.root.position.set(-0.95, 0, -0.75);
      hero.root.rotation.y = 2.65;
      hero.torso.rotation.x = 0.16;
      hero.head.rotation.y = Math.sin(lt * 3.5) * 0.25;
      hero.face.update({ expression: "worried" });

      baseSets.kitchenDoor.rotation.y = 0.35 + Math.sin(lt * 2.5) * 0.15;

      camera.fov = 50;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(1.55, 1.15, st), 1.62, 0.75);
      camera.lookAt(-0.45, 1.32, -1.55);
    } else if (t < 22.85) {
      // ============================================================
      // SHOT 2 (21.35 - 22.85s): OVER-THE-SHOULDER — HERO BLURRED, SMILING OWNER SHARP!
      // ============================================================
      baseSets.diner.visible = true;
      scene.background = new THREE.Color("#d9bca4");
      const lt = t - 21.35;
      const st = clamp01(lt / 1.50);

      hero.root.position.set(-1.15, 0, -0.55);
      hero.root.rotation.y = 2.55;

      owner.root.visible = true;
      const ownWalk = easeOutCubic(clamp01(lt / 0.85));
      owner.root.position.set(lerp(1.65, 0.55, ownWalk), 0, -2.75);
      owner.root.rotation.y = -0.35;
      owner.face.update({ expression: "smug", talk: 0.35 });
      baseSets.kitchenDoor.rotation.y = 0.65;

      camera.fov = 45;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(-1.38, 1.56, lerp(0.65, 0.48, st));
      const ownHead = new THREE.Vector3(0.55, 1.48, -2.75);
      camera.position.copy(camPos);
      camera.lookAt(ownHead);
      dof = { enabled: true, focus: camPos.distanceTo(ownHead), aperture: 0.0024, maxblur: 0.012 };
    } else if (t < 24.20) {
      // ============================================================
      // SHOT 3 (22.85 - 24.20s): MEDIUM-LOW SIDE ANGLE — OWNER POINTS UP AT MENU!
      // ============================================================
      baseSets.diner.visible = true;
      scene.background = new THREE.Color("#d9bca4");
      const lt = t - 22.85;
      const st = clamp01(lt / 1.35);

      hero.root.position.set(-1.05, 0, -0.55);
      hero.root.rotation.y = 2.65;
      hero.head.rotation.x = lerp(0, -0.38, easeOutCubic(st));
      hero.face.update({ expression: "neutral" });

      owner.root.visible = true;
      owner.root.position.set(0.62, 0, -2.75);
      owner.root.rotation.y = -0.35;
      const pUp = easeOutBack(clamp01(lt / 0.55));
      owner.rightShoulder.rotation.x = -2.45 * pUp;
      owner.rightShoulder.rotation.z = -0.35 * pUp;
      owner.face.update({ expression: "smug", eyebrowLift: 0.35 });
      baseSets.kitchenDoor.rotation.y = 0.35;

      camera.fov = 52;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(1.45, 1.05, st), 1.32, 1.05);
      camera.lookAt(-0.15, 1.95, -2.85);
    } else if (t < 26.25) {
      // ============================================================
      // SHOT 4 (24.20 - 26.25s): DRAMATIC PUSH-IN ON CRISP WHITE/RED "$450,000" MENU!
      // ============================================================
      baseSets.diner.visible = true;
      scene.background = new THREE.Color("#d9bca4");
      const lt = t - 24.20;
      const st = clamp01(lt / 2.05);

      owner.root.visible = true;
      owner.root.position.set(0.62, 0, -2.75);
      hero.root.visible = false;

      const punch = lt >= 0.95 && lt <= 1.25 ? Math.sin(lt * 55) * 0.03 : 0;
      camera.fov = 78;
      camera.updateProjectionMatrix();
      // Past the z=-1.8 pendant lamps AND wide enough that the entire "$450,000" board fits cleanly!
      camera.position.set(-0.35 + punch, 3.12 + punch * 0.4, lerp(-1.88, -2.08, easeOutCubic(st)));
      camera.lookAt(-0.35, 3.12, -4.16);
    } else if (t < 28.05) {
      // ============================================================
      // SHOT 5 (26.25 - 28.05s): EXTREME CLOSE-UP SHOCKED HERO (DINER PENDANT BOKEH!)
      // ============================================================
      baseSets.diner.visible = true;
      scene.background = new THREE.Color("#d9bca4");
      const lt = t - 26.25;
      const st = clamp01(lt / 1.80);

      hero.root.position.set(-0.45, 0, 0.35);
      hero.root.rotation.y = 0.08;
      hero.head.rotation.x = lerp(-0.22, -0.05, easeOutCubic(st));
      hero.leftShoulder.rotation.x = -0.6;
      hero.rightShoulder.rotation.x = -0.6;
      hero.face.update({ expression: "shocked", eyebrowLift: 0.75, talk: lt < 0.7 ? 0.65 : 0.25 });

      camera.fov = 40;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(-0.42, 1.54, lerp(2.25, 1.92, st));
      const faceTarget = new THREE.Vector3(-0.45, 1.50, 0.35);
      camera.position.copy(camPos);
      camera.lookAt(faceTarget);
      dof = { enabled: true, focus: camPos.distanceTo(faceTarget), aperture: 0.0030, maxblur: 0.013 };
    } else if (t < 29.85) {
      // ============================================================
      // SHOT 6 (28.05 - 29.85s): SIDE TRACKING SHOT — HERO WALKS OUTSIDE PULLING PHONE
      // ============================================================
      baseSets.street.visible = true;
      scene.background = new THREE.Color("#b5d6f0");
      const lt = t - 28.05;
      const st = clamp01(lt / 1.80);

      const hx = lerp(-2.2, 0.6, easeOutCubic(st));
      hero.root.position.set(hx, 0.08, 0.65);
      hero.root.rotation.y = Math.PI / 2;
      const w = Math.sin(lt * 8.5);
      hero.leftHip.rotation.x = w * 0.5;
      hero.rightHip.rotation.x = -w * 0.5;
      hero.rightShoulder.rotation.x = -1.05;
      hero.rightElbow.rotation.x = -0.55;
      hero.head.rotation.x = 0.16;
      hero.face.update({ expression: "smug" });

      camera.fov = 50;
      camera.updateProjectionMatrix();
      camera.position.set(hx + 0.4, 1.55, 3.65);
      camera.lookAt(hx + 0.1, 1.38, 0.4);
    } else if (t < 33.65) {
      // ============================================================
      // SHOT 7 & 8 (29.85 - 33.65s): FIRST-PERSON POV CAR APP -> INSTANT "SOLD OUT!" CRASH
      // ============================================================
      baseSets.street.visible = true;
      scene.background = new THREE.Color("#b5d6f0");
      hero.root.visible = false;
      const lt = t - 29.85; // 0..3.80s
      const sold = t >= 31.65;

      p2Sets.carPovPhone.visible = true;
      const mat = p2Sets.carPovScreen.material as THREE.MeshStandardMaterial;
      mat.map = sold ? p2Sets.texCarSold : p2Sets.texCarBuy;
      mat.needsUpdate = true;

      const shake = sold && t < 32.05 ? Math.sin(t * 65) * 0.025 : 0;
      p2Sets.carPovPhone.position.set(0 + shake, 1.58, 0.4);
      p2Sets.carPovPhone.rotation.set(-0.28, Math.sin(lt * 1.4) * 0.04, 0);

      camera.fov = 46;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(0, 2.25, lerp(1.92, 1.72, clamp01(lt / 3.8)));
      const phoneTarget = new THREE.Vector3(0, 1.58, 0.4);
      camera.position.copy(camPos);
      camera.lookAt(phoneTarget);
      dof = { enabled: true, focus: camPos.distanceTo(phoneTarget), aperture: 0.0024, maxblur: 0.011 };
    } else if (t < 35.95) {
      // ============================================================
      // SHOT 9 (33.65 - 35.95s): ORBITING LUXURY GLASS SHOWROOM + SLEEK RED CAR + STAMP!
      // ============================================================
      p2Sets.showroom.visible = true;
      scene.background = new THREE.Color("#2a2f42");
      hero.root.visible = false;
      const lt = t - 33.65;
      const st = clamp01(lt / 2.30);

      p2Sets.heroCar.rotation.y = 0.55 + lt * 0.55;
      p2Sets.carSoldStamp.visible = true;
      p2Sets.carSoldStamp.scale.setScalar(Math.max(0.001, easeOutBack(clamp01(lt / 0.35))));

      const angle = lerp(-0.35, 0.35, st);
      camera.fov = 52;
      camera.updateProjectionMatrix();
      camera.position.set(Math.sin(angle) * 4.2, lerp(2.05, 1.75, st), -1.6 + Math.cos(angle) * 4.2);
      camera.lookAt(0, 1.15, -1.6);
    } else if (t < 38.10) {
      // ============================================================
      // SHOT 10 (35.95 - 38.10s): SWEEPING 3-PEDESTAL CASCADE (CAR -> HOUSE -> JET SOLD OUT!)
      // ============================================================
      p2Sets.showroom.visible = true;
      scene.background = new THREE.Color("#2a2f42");
      hero.root.visible = false;
      const lt = t - 35.95; // 0..2.15s
      const st = clamp01(lt / 2.15);

      p2Sets.heroCar.rotation.y = 1.8 + lt * 0.4;
      p2Sets.housePedestal.rotation.y = lt * 0.4;
      p2Sets.jetPedestal.rotation.y = -lt * 0.4;

      p2Sets.carSoldStamp.visible = true;
      p2Sets.houseSoldStamp.visible = true;
      p2Sets.jetSoldStamp.visible = true;
      p2Sets.houseSoldStamp.scale.setScalar(Math.max(0.001, easeOutBack(clamp01(lt / 0.35))));
      p2Sets.carSoldStamp.scale.setScalar(1.0);
      p2Sets.jetSoldStamp.scale.setScalar(Math.max(0.001, easeOutBack(clamp01((lt - 0.55) / 0.35))));

      // Smooth horizontal crane sweep across all 3 pedestals!
      camera.fov = 54;
      camera.updateProjectionMatrix();
      const camX = lerp(-4.3, 4.3, easeOutCubic(st));
      camera.position.set(camX, 2.25, 2.85);
      camera.lookAt(camX * 0.92, 1.45, -1.6);
    } else {
      // ============================================================
      // SHOT 11 (38.10 - 40.00s): MOODY CLOSE-UP ON DEFEATED HERO (SHOWROOM BOKEH!)
      // ============================================================
      p2Sets.showroom.visible = true;
      scene.background = new THREE.Color("#2a2f42");
      const lt = t - 38.10;
      const st = clamp01(lt / 1.90);

      p2Sets.carSoldStamp.visible = true;
      p2Sets.carSoldStamp.scale.setScalar(1.0);

      hero.root.position.set(0.0, 0, 1.45);
      hero.root.rotation.y = 0.05;
      hero.torso.rotation.x = 0.12;
      hero.head.rotation.x = lerp(0.0, 0.22, easeOutCubic(st));
      hero.leftShoulder.rotation.x = -0.25;
      hero.rightShoulder.rotation.x = -0.25;
      hero.face.update({ expression: "worried", eyebrowLift: -0.35 });

      camera.fov = 42;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(0.15, 1.52, lerp(3.45, 3.05, st));
      const faceTarget = new THREE.Vector3(0.0, 1.46, 1.45);
      camera.position.copy(camPos);
      camera.lookAt(faceTarget);
      dof = { enabled: true, focus: camPos.distanceTo(faceTarget), aperture: 0.0028, maxblur: 0.013 };
    }

    engine.render(scene, camera, dof);
  }, [frame, fps]);

  const tSec = 20.0 + frame / fps;
  const activeCue = EP1_CAPTIONS.find((c) => tSec >= c.startSec && tSec < c.endSec);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />

      {/* Exact 20s..40s slice of ep1-billionaire-mix.wav! */}
      <Audio src={staticFile("ep1-billionaire-mix.wav")} startFrom={600} endAt={1200} />

      {activeCue && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "76%",
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            padding: "0 34px",
          }}
        >
          <span
            style={{
              fontFamily: "'Arial Black', 'Segoe UI', Impact, sans-serif",
              fontWeight: 900,
              fontSize: activeCue.emphasis ? 45 : 39,
              lineHeight: 1.12,
              color: activeCue.emphasis ? "#ffe054" : "#ffffff",
              textAlign: "center",
              WebkitTextStroke: "3.5px #14101c",
              paintOrder: "stroke fill",
              textShadow: "0 4px 0 #14101c, 0 8px 18px rgba(0,0,0,0.45)",
            }}
          >
            {activeCue.text}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
