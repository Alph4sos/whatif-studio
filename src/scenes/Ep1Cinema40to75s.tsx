import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { buildWhatIfCharacter, WhatIfCharacterRig } from "../engine/character";
import { DoFConfig, WhatIfRenderer } from "../engine/dofRenderer";
import { EP1_CAPTIONS } from "../projects/ep1-billionaire/captions";
import { buildEp1CinemaSets, Ep1CinemaSets } from "../worlds/ep1CinemaSets";
import { buildEp1Part3Sets, Ep1Part3Sets } from "../worlds/ep1CinemaPart3Sets";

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

function resetPose(c: WhatIfCharacterRig) {
  c.root.visible = true;
  c.hips.position.set(0, 0.68, 0);
  c.torso.rotation.set(0, 0, 0);
  c.root.rotation.set(0, 0, 0);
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
  p3Sets: Ep1Part3Sets;
  hero: WhatIfCharacterRig;
}

/**
 * Part 3 of Episode 1 (0:40.0 -> 1:15.0, 1050 frames @ 30fps):
 * 14 dynamic cinema shots — full multi-aisle mall follow-cam, abandoned delivery truck,
 * $10,000,000 milk, blackout & power plant, cash mountain, Day 3 sunrise barter & closing hook!
 */
export const Ep1Cinema40to75s: React.FC = () => {
  const frame = useCurrentFrame(); // 0..1049 -> global t = 40.0 .. 75.0s!
  const { fps, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handlesRef = useRef<Handles | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new WhatIfRenderer(canvas, width, height);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#c8d1dc");
    engine.attachEnvironment(scene, 0.24);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 80);

    const hemi = new THREE.HemisphereLight(0xf7e6d4, 0x45365e, 0.46);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffeed6, 1.34);
    sun.position.set(5.5, 6.8, 4.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 28;
    sun.shadow.camera.left = -10;
    sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -10;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const baseSets = buildEp1CinemaSets();
    const p3Sets = buildEp1Part3Sets();
    // Attach Day 3 barter props onto the rich multi-story street set
    baseSets.street.add(p3Sets.barterSign, p3Sets.breadProp, p3Sets.flashlightProp, p3Sets.scatteredCash);

    scene.add(p3Sets.mall, p3Sets.truckBay, p3Sets.powerPlant, p3Sets.blackoutRoom, baseSets.street);

    // Signature Nexalph Studio Hero: Royal Blue Hoodie
    const hero = buildWhatIfCharacter({
      skinColor: "#f3f1f5",
      outfitStyle: "hoodie",
      outfitColor: "#2e74e6",
      pantsColor: "#444959",
      hairStyle: "none",
      blush: false,
    });
    scene.add(hero.root);

    handlesRef.current = { engine, scene, camera, hemi, sun, baseSets, p3Sets, hero };
    return () => {
      engine.dispose();
      handlesRef.current = null;
    };
  }, [width, height]);

  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;

    const t = 40.0 + frame / fps; // Global time 40.0s .. 75.0s!
    const { engine, scene, camera, hemi, sun, baseSets, p3Sets, hero } = h;

    p3Sets.mall.visible = false;
    p3Sets.truckBay.visible = false;
    p3Sets.powerPlant.visible = false;
    p3Sets.blackoutRoom.visible = false;
    baseSets.street.visible = false;
    baseSets.streetBadges.forEach((b) => (b.visible = false));
    p3Sets.breadProp.visible = true;
    p3Sets.flashlightProp.visible = true;

    resetPose(hero);
    hemi.intensity = 0.46;
    sun.intensity = 1.34;
    sun.color.set("#ffeed6");
    let dof: DoFConfig = { enabled: false, focus: 4.0, aperture: 0 };

    if (t < 42.50) {
      // ============================================================
      // SHOT 1 (40.00 - 42.50s): 3RD-PERSON GAME FOLLOW-CAM THROUGH FULL SUPERMARKET AISLE!
      // ============================================================
      p3Sets.mall.visible = true;
      scene.background = new THREE.Color("#c8d1dc");
      const lt = t - 40.0;
      const st = clamp01(lt / 2.50);

      const hz = lerp(5.2, 0.8, easeOutCubic(st));
      hero.root.position.set(0.0, 0, hz);
      hero.root.rotation.y = Math.PI;
      const walk = Math.sin(lt * 7.5);
      hero.leftHip.rotation.x = walk * 0.42;
      hero.rightHip.rotation.x = -walk * 0.42;
      hero.leftShoulder.rotation.x = -0.88;
      hero.rightShoulder.rotation.x = -0.88;
      // Hero looks left and right inspecting the wiped-out shelves!
      hero.head.rotation.y = Math.sin(lt * 2.8) * 0.52;
      p3Sets.shoppingCart.position.set(0.0, 0, hz - 0.88);

      camera.fov = 56;
      camera.updateProjectionMatrix();
      camera.position.set(Math.sin(lt * 1.2) * 0.25, 1.85, hz + 2.55);
      camera.lookAt(0.0, 1.48, hz - 4.5);
    } else if (t < 44.15) {
      // ============================================================
      // SHOT 2 (42.50 - 44.15s): SIDE-ANGLE SHELF INSPECTION — COMPLETELY EMPTY!
      // ============================================================
      p3Sets.mall.visible = true;
      scene.background = new THREE.Color("#c8d1dc");
      const lt = t - 42.50;
      const st = clamp01(lt / 1.65);

      hero.root.position.set(-0.35, 0, 0.2);
      hero.root.rotation.y = -Math.PI / 2; // facing left empty shelf!
      hero.head.rotation.y = lerp(-0.35, 0.35, st);
      hero.face.update({ expression: "worried" });
      p3Sets.shoppingCart.position.set(0.35, 0, -0.4);

      camera.fov = 52;
      camera.updateProjectionMatrix();
      camera.position.set(1.55, 1.62, lerp(1.55, 0.85, st));
      camera.lookAt(-1.65, 1.38, -0.4);
    } else if (t < 45.80) {
      // ============================================================
      // SHOT 3 (44.15 - 45.80s): EXTERIOR CUTAWAY — ABANDONED EMPTY DELIVERY TRUCK!
      // ============================================================
      p3Sets.truckBay.visible = true;
      scene.background = new THREE.Color("#b5c9de");
      hero.root.visible = false;
      const lt = t - 44.15;
      const st = clamp01(lt / 1.65);

      camera.fov = 56;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(4.6, 3.8, st), 2.15, lerp(5.4, 4.6, st));
      camera.lookAt(-0.3, 1.35, -1.5);
    } else if (t < 48.60) {
      // ============================================================
      // SHOT 4 (45.80 - 48.60s): CLOSE-UP WORRIED HERO IN EMPTY AISLE (BOKEH!)
      // ============================================================
      p3Sets.mall.visible = true;
      scene.background = new THREE.Color("#c8d1dc");
      const lt = t - 45.80;
      const st = clamp01(lt / 2.80);

      hero.root.position.set(0.0, 0, -2.5);
      hero.root.rotation.y = 0.08;
      hero.head.rotation.y = Math.sin(lt * 1.8) * 0.16;
      hero.face.update({ expression: "worried", eyebrowLift: -0.3 });
      p3Sets.shoppingCart.position.set(-0.85, 0, -1.8);

      camera.fov = 42;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(0.12, 1.52, lerp(-0.55, -0.88, st));
      const faceTarget = new THREE.Vector3(0.0, 1.48, -2.5);
      camera.position.copy(camPos);
      camera.lookAt(faceTarget);
      dof = { enabled: true, focus: camPos.distanceTo(faceTarget), aperture: 0.0028, maxblur: 0.013 };
    } else if (t < 50.20) {
      // ============================================================
      // SHOT 5 (48.60 - 50.20s): OVER-THE-SHOULDER — HERO BLURRED -> LONE MILK SHARP!
      // ============================================================
      p3Sets.mall.visible = true;
      scene.background = new THREE.Color("#c8d1dc");
      const lt = t - 48.60;
      const st = clamp01(lt / 1.60);

      hero.root.position.set(-0.72, 0, -4.6);
      hero.root.rotation.y = 2.85;
      p3Sets.shoppingCart.position.set(-1.35, 0, -5.2);

      camera.fov = 46;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(-0.98, 1.58, lerp(-3.65, -4.05, st));
      const milkTarget = new THREE.Vector3(0.0, 1.45, -7.35);
      camera.position.copy(camPos);
      camera.lookAt(milkTarget);
      dof = { enabled: true, focus: camPos.distanceTo(milkTarget), aperture: 0.0024, maxblur: 0.011 };
    } else if (t < 52.10) {
      // ============================================================
      // SHOT 6 (50.20 - 52.10s): DRAMATIC PUSH-IN ON CRISP "$10,000,000" MILK SIGN!
      // ============================================================
      p3Sets.mall.visible = true;
      scene.background = new THREE.Color("#c8d1dc");
      hero.root.visible = false;
      const lt = t - 50.20;
      const st = clamp01(lt / 1.90);

      const punch = lt >= 0.25 && lt <= 0.55 ? Math.sin(lt * 55) * 0.03 : 0;
      camera.fov = 56;
      camera.updateProjectionMatrix();
      camera.position.set(punch, 2.35 + punch * 0.4, lerp(-3.6, -4.45, easeOutCubic(st)));
      camera.lookAt(0.0, 2.32, -7.55);
    } else if (t < 54.30) {
      // ============================================================
      // SHOT 7 (52.10 - 54.30s): BLACKOUT FLICKER IN COZY ROOM!
      // ============================================================
      p3Sets.blackoutRoom.visible = true;
      scene.background = new THREE.Color("#161824");
      const lt = t - 52.10; // 0..2.2s

      let lampOn = 0;
      if (lt < 0.45) lampOn = 1;
      else if (lt < 0.72) lampOn = 0.08;
      else if (lt < 1.05) lampOn = 0.85;
      else if (lt < 1.32) lampOn = 0;
      else if (lt < 1.55) lampOn = 0.45;
      else lampOn = 0;

      p3Sets.blackoutLamp.intensity = lampOn * 11;
      hemi.intensity = lerp(0.18, 0.46, lampOn);
      sun.intensity = lerp(0.32, 1.05, lampOn);
      sun.color.set(lampOn > 0.2 ? "#ffeed6" : "#6c8ec4");

      hero.root.position.set(0.0, 0.72, -1.0);
      hero.hips.position.y = 0.35;
      hero.leftHip.rotation.x = -1.45;
      hero.rightHip.rotation.x = -1.45;
      hero.leftKnee.rotation.x = 1.6;
      hero.rightKnee.rotation.x = 1.6;
      hero.head.rotation.x = -0.25; // looking up at flickering ceiling light!
      hero.face.update({ expression: "shocked" });

      camera.fov = 54;
      camera.updateProjectionMatrix();
      camera.position.set(0.45, 2.05, 3.65);
      camera.lookAt(0.0, 1.45, -1.0);
    } else if (t < 56.20) {
      // ============================================================
      // SHOT 8 (54.30 - 56.20s): DARKENED POWER PLANT — WINDOWS SNAPPING OFF ONE BY ONE!
      // ============================================================
      p3Sets.powerPlant.visible = true;
      scene.background = new THREE.Color("#14192b");
      hero.root.visible = false;
      hemi.intensity = 0.22;
      sun.intensity = 0.38;
      sun.color.set("#6a8ac4");
      const lt = t - 54.30;
      const st = clamp01(lt / 1.90);

      p3Sets.plantWindows.forEach((wm, idx) => {
        const isOff = lt > 0.25 + idx * 0.22;
        wm.emissiveIntensity = isOff ? 0 : 1.8;
        wm.color.set(isOff ? "#1d2230" : "#ffe699");
      });

      camera.fov = 52;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-1.2, 0.8, st), 2.85, 5.4);
      camera.lookAt(0.0, 1.85, -2.6);
    } else if (t < 58.60) {
      // ============================================================
      // SHOT 9 (56.20 - 58.60s): DRAMATIC ORBIT AROUND HERO ON MOUNTAIN OF WORTHLESS CASH!
      // ============================================================
      p3Sets.blackoutRoom.visible = true;
      scene.background = new THREE.Color("#141724");
      p3Sets.blackoutLamp.intensity = 0;
      hemi.intensity = 0.22;
      sun.intensity = 0.42;
      sun.color.set("#7296d4");
      const lt = t - 56.20;
      const st = clamp01(lt / 2.40);

      hero.root.position.set(0.0, 0.72, -1.0);
      hero.hips.position.y = 0.35;
      hero.torso.rotation.x = 0.22;
      hero.head.rotation.x = 0.22;
      hero.leftHip.rotation.x = -1.45;
      hero.rightHip.rotation.x = -1.45;
      hero.leftKnee.rotation.x = 1.6;
      hero.rightKnee.rotation.x = 1.6;
      hero.leftShoulder.rotation.x = -0.85;
      hero.rightShoulder.rotation.x = -0.85;
      hero.face.update({ expression: "worried" });

      const ang = lerp(-0.55, 0.55, st);
      camera.fov = 52;
      camera.updateProjectionMatrix();
      camera.position.set(Math.sin(ang) * 3.85, 1.75, -1.0 + Math.cos(ang) * 3.85);
      camera.lookAt(0.0, 1.15, -1.0);
    } else if (t < 60.80) {
      // ============================================================
      // SHOT 10 (58.60 - 60.80s): MOONLIT CLOSE-UP ON SAD HERO (DoF ON!)
      // ============================================================
      p3Sets.blackoutRoom.visible = true;
      scene.background = new THREE.Color("#141724");
      p3Sets.blackoutLamp.intensity = 0;
      hemi.intensity = 0.24;
      sun.intensity = 0.48;
      sun.color.set("#789cd9");
      const lt = t - 58.60;
      const st = clamp01(lt / 2.20);

      hero.root.position.set(0.0, 0.72, -1.0);
      hero.hips.position.y = 0.35;
      hero.torso.rotation.x = 0.16;
      hero.head.rotation.x = lerp(0.15, 0.28, st);
      hero.face.update({ expression: "worried", eyebrowLift: -0.4 });

      camera.fov = 40;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(0.12, 1.85, lerp(1.15, 0.85, st));
      const faceTarget = new THREE.Vector3(0.0, 1.78, -1.0);
      camera.position.copy(camPos);
      camera.lookAt(faceTarget);
      dof = { enabled: true, focus: camPos.distanceTo(faceTarget), aperture: 0.0028, maxblur: 0.013 };
    } else if (t < 63.60) {
      // ============================================================
      // SHOT 11 (60.80 - 63.60s): GOLDEN SUNRISE CRANE OVER SCATTERED CASH -> "BARTER ONLY" SIGN!
      // ============================================================
      baseSets.street.visible = true;
      scene.background = new THREE.Color("#f0c699");
      sun.color.set("#ffdfa6");
      sun.intensity = 1.48;
      hero.root.visible = true;
      hero.root.position.set(-0.82, 0.08, 0.65);
      hero.root.rotation.y = 1.25;
      hero.rightShoulder.rotation.x = -0.82;
      baseSets.neighbors.forEach((nb, i) => (nb.root.visible = i === 0));
      const nb11 = baseSets.neighbors[0];
      resetPose(nb11);
      nb11.root.position.set(0.85, 0.08, 0.55);
      nb11.root.rotation.y = -1.25;
      nb11.leftShoulder.rotation.x = -0.82;
      const lt = t - 60.80;
      const st = clamp01(lt / 2.80);

      p3Sets.breadProp.visible = true;
      p3Sets.flashlightProp.visible = true;
      p3Sets.breadProp.position.set(0.32, 1.10, 0.58);
      p3Sets.flashlightProp.position.set(-0.32, 1.02, 0.62);

      camera.fov = 54;
      camera.updateProjectionMatrix();
      camera.position.set(0.0, lerp(0.85, 2.35, easeOutCubic(st)), lerp(4.8, 3.8, st));
      camera.lookAt(0.0, lerp(0.45, 2.55, easeOutCubic(st)), -1.4);
    } else if (t < 66.90) {
      // ============================================================
      // SHOT 12 (63.60 - 66.90s): OVER-THE-SHOULDER BARTER TRADE (HERO BLURRED -> NEIGHBOR SHARP!)
      // ============================================================
      baseSets.street.visible = true;
      scene.background = new THREE.Color("#f0c699");
      sun.color.set("#ffdfa6");
      sun.intensity = 1.48;
      const lt = t - 63.60;
      const st = clamp01(lt / 3.30);

      hero.root.position.set(-0.78, 0.08, 0.65);
      hero.root.rotation.y = 1.35;
      hero.rightShoulder.rotation.x = -0.88;

      baseSets.neighbors.forEach((nb, i) => (nb.root.visible = i === 0));
      const nb = baseSets.neighbors[0];
      resetPose(nb);
      nb.root.position.set(0.85, 0.08, 0.55);
      nb.root.rotation.y = -1.35;
      nb.leftShoulder.rotation.x = -0.88;
      nb.face.update({ expression: "happy", talk: 0.3 });

      const swapP = easeOutCubic(clamp01((lt - 0.5) / 1.8));
      p3Sets.breadProp.position.set(lerp(0.32, -0.25, swapP), 1.18 + Math.sin(swapP * Math.PI) * 0.16, 0.60);
      p3Sets.flashlightProp.position.set(lerp(-0.25, 0.32, swapP), 0.96 - Math.sin(swapP * Math.PI) * 0.10, 0.62);

      camera.fov = 46;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(-1.45, 1.55, lerp(1.55, 1.35, st));
      const nbHead = new THREE.Vector3(0.85, 1.45, 0.55);
      camera.position.copy(camPos);
      camera.lookAt(nbHead);
      dof = { enabled: true, focus: camPos.distanceTo(nbHead), aperture: 0.0022, maxblur: 0.011 };
    } else if (t < 71.50) {
      // ============================================================
      // SHOT 13 (66.90 - 71.50s): MEDIUM-WIDE SUNRISE STREET — BOTH HAPPY, CASH IGNORED ON GROUND!
      // ============================================================
      baseSets.street.visible = true;
      scene.background = new THREE.Color("#f0c699");
      sun.color.set("#ffdfa6");
      sun.intensity = 1.48;
      const lt = t - 66.90;
      const st = clamp01(lt / 4.60);

      hero.root.position.set(-0.82, 0.08, 0.65);
      hero.root.rotation.y = 0.45;
      hero.rightShoulder.rotation.x = -0.65;
      hero.face.update({ expression: "smug" });

      baseSets.neighbors.forEach((nb, i) => (nb.root.visible = i === 0));
      const nb = baseSets.neighbors[0];
      resetPose(nb);
      nb.root.position.set(0.85, 0.08, 0.55);
      nb.root.rotation.y = -0.45;
      nb.leftShoulder.rotation.x = -0.65;
      nb.face.update({ expression: "happy" });

      p3Sets.breadProp.position.set(-0.38, 1.12, 0.85);
      p3Sets.flashlightProp.position.set(0.45, 1.08, 0.78);

      camera.fov = 54;
      camera.updateProjectionMatrix();
      camera.position.set(0.0, 1.85, lerp(4.85, 4.35, st));
      camera.lookAt(0.0, 1.45, -0.35);
    } else {
      // ============================================================
      // SHOT 14 (71.50 - 75.00s): CHARISMATIC CLOSING CLOSE-UP TO CAMERA (SUNRISE BOKEH!)
      // ============================================================
      baseSets.street.visible = true;
      scene.background = new THREE.Color("#f0c699");
      sun.color.set("#ffdfa6");
      sun.intensity = 1.48;
      const lt = t - 71.50;
      const st = clamp01(lt / 3.50);

      baseSets.neighbors.forEach((nb, i) => (nb.root.visible = i === 0));
      baseSets.neighbors[0].root.position.set(1.65, 0.08, -0.5);
      p3Sets.breadProp.visible = false;
      p3Sets.flashlightProp.visible = false;

      hero.root.position.set(-0.15, 0.08, 0.65);
      hero.root.rotation.y = 0.05;
      hero.head.rotation.z = Math.sin(lt * 2.2) * 0.06;
      hero.rightShoulder.rotation.x = -0.55;
      hero.rightShoulder.rotation.z = -0.35;
      hero.face.update({
        expression: "smug",
        eyebrowLift: 0.35,
        talk: lt < 3.1 ? Math.abs(Math.sin(lt * 13)) * 0.72 : 0,
      });

      camera.fov = 40;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(-0.08, 1.54, lerp(2.75, 2.38, st));
      const faceTarget = new THREE.Vector3(-0.15, 1.50, 0.65);
      camera.position.copy(camPos);
      camera.lookAt(faceTarget);
      dof = { enabled: true, focus: camPos.distanceTo(faceTarget), aperture: 0.0028, maxblur: 0.013 };
    }

    engine.render(scene, camera, dof);
  }, [frame, fps]);

  const tSec = 40.0 + frame / fps;
  const activeCue = EP1_CAPTIONS.find((c) => tSec >= c.startSec && tSec < c.endSec);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />

      {/* Exact 40s..75s slice of ep1-billionaire-mix.wav! */}
      <Audio src={staticFile("ep1-billionaire-mix.wav")} startFrom={1200} endAt={2250} />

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
