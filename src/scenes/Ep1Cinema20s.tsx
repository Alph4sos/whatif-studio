import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { buildWhatIfCharacter, WhatIfCharacterRig } from "../engine/character";
import { DoFConfig, WhatIfRenderer } from "../engine/dofRenderer";
import { EP1_CAPTIONS } from "../projects/ep1-billionaire/captions";
import { buildEp1CinemaSets, Ep1CinemaSets } from "../worlds/ep1CinemaSets";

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

function applyRunCycle(c: WhatIfCharacterRig, t: number, speed = 11.0, amp = 0.72) {
  const s = Math.sin(t * speed);
  c.hips.position.y = 0.68 + Math.abs(s) * 0.08;
  c.torso.rotation.x = 0.18;
  c.leftHip.rotation.x = s * amp;
  c.rightHip.rotation.x = -s * amp;
  c.leftKnee.rotation.x = Math.max(0, -s) * 0.85;
  c.rightKnee.rotation.x = Math.max(0, s) * 0.85;
  c.leftShoulder.rotation.x = -s * amp * 0.8;
  c.rightShoulder.rotation.x = s * amp * 0.8;
  c.leftElbow.rotation.x = -0.65;
  c.rightElbow.rotation.x = -0.65;
}

interface Handles {
  engine: WhatIfRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  sets: Ep1CinemaSets;
  hero: WhatIfCharacterRig;
}

export const Ep1Cinema20s: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handlesRef = useRef<Handles | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new WhatIfRenderer(canvas, width, height);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#b4a9cc");
    engine.attachEnvironment(scene, 0.22);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 70);

    const hemi = new THREE.HemisphereLight(0xf7e6d4, 0x45365e, 0.44);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffeed6, 1.38);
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

    const sets = buildEp1CinemaSets();
    scene.add(sets.bedroom, sets.street, sets.diner);

    // Signature Nexalph Studio Hero: Royal Blue Hoodie + White Porcelain Sphere Head!
    const hero = buildWhatIfCharacter({
      skinColor: "#f3f1f5",
      outfitStyle: "hoodie",
      outfitColor: "#2e74e6",
      pantsColor: "#444959",
      hairStyle: "none",
      blush: false,
    });
    scene.add(hero.root);

    handlesRef.current = { engine, scene, camera, hemi, sun, sets, hero };
    return () => {
      engine.dispose();
      handlesRef.current = null;
    };
  }, [width, height]);

  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;

    const t = frame / fps;
    const { engine, scene, camera, hemi, sun, sets, hero } = h;

    sets.bedroom.visible = false;
    sets.street.visible = false;
    sets.diner.visible = false;
    sets.povPhone.visible = false;
    sets.quitBubble.visible = false;
    sets.bedBillionHolo.visible = false;
    resetPose(hero);

    hemi.intensity = 0.44;
    sun.intensity = 1.38;
    sun.color.set("#ffeed6");

    let dof: DoFConfig = { enabled: false, focus: 4.0, aperture: 0 };

    if (t < 1.40) {
      // ============================================================
      // SHOT 1 (0.00 - 1.40s): HIGH-ANGLE OVERHEAD BEDROOM ESTABLISHING (SHARP)
      // Hero perched cleanly ON the front edge of the bed (z = -0.42) so legs hang freely in front!
      // ============================================================
      sets.bedroom.visible = true;
      scene.background = new THREE.Color("#b4a9cc");
      const st = clamp01(t / 1.40);

      hero.root.position.set(-0.72, 0.24, -0.42);
      hero.root.rotation.y = 0.22;
      hero.hips.position.y = 0.48; // sits right on top of mattress surface (y = 0.68)!
      hero.leftHip.rotation.x = -1.48;
      hero.rightHip.rotation.x = -1.48;
      hero.leftKnee.rotation.x = 1.48;
      hero.rightKnee.rotation.x = 1.48;
      hero.rightShoulder.rotation.x = lerp(-0.3, -0.95, easeOutCubic(st));
      hero.head.rotation.x = 0.22;
      hero.face.update({ expression: "neutral", blink: st < 0.25 ? 1 - st * 4 : 0 });

      camera.fov = 54;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(1.45, 0.95, st), lerp(3.35, 2.95, st), lerp(2.55, 2.15, st));
      camera.lookAt(-0.45, 1.05, -0.85);
    } else if (t < 2.85) {
      // ============================================================
      // SHOT 2 (1.40 - 2.85s): FIRST-PERSON POV LOOKING DOWN AT GLOWING PHONE (DoF ON!)
      // ============================================================
      sets.bedroom.visible = true;
      scene.background = new THREE.Color("#b4a9cc");
      hero.root.visible = false; // 1st-person POV!
      const lt = t - 1.40;
      const st = clamp01(lt / 1.45);

      sets.povPhone.visible = true;
      const flipped = lt >= 0.58; // Flips from $16.42 -> $1,000,000,000!
      const mat = sets.povScreenMesh.material as THREE.MeshStandardMaterial;
      mat.map = flipped ? sets.texPhoneBillion : sets.texPhoneBefore;
      mat.needsUpdate = true;

      const shake = flipped && lt < 0.85 ? Math.sin(lt * 60) * 0.018 : 0;
      sets.povPhone.position.set(0.0 + shake, 1.55, 0.0);
      sets.povPhone.rotation.set(-0.38, Math.sin(lt * 1.5) * 0.04, 0);

      camera.fov = 46;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(0.0, 2.38, lerp(1.52, 1.32, st));
      const phoneTarget = new THREE.Vector3(0.0, 1.55, 0.0);
      camera.position.copy(camPos);
      camera.lookAt(phoneTarget);
      dof = { enabled: true, focus: camPos.distanceTo(phoneTarget), aperture: 0.0026, maxblur: 0.012 };
    } else if (t < 4.10) {
      // ============================================================
      // SHOT 3 (2.85 - 4.10s): EXTREME CLOSE-UP ON HERO'S SHOCKED FACE (BOKEH FAIRY LIGHTS!)
      // ============================================================
      sets.bedroom.visible = true;
      scene.background = new THREE.Color("#b4a9cc");
      const lt = t - 2.85;
      const st = clamp01(lt / 1.25);

      hero.root.position.set(-0.65, 0.28, -0.75);
      hero.root.rotation.y = 0.05;
      hero.hips.position.y = 0.50;
      hero.leftShoulder.rotation.x = -0.85;
      hero.rightShoulder.rotation.x = -0.85;
      hero.head.rotation.x = lerp(0.18, -0.05, easeOutBack(st));
      hero.face.update({ expression: "shocked", eyebrowLift: 0.75, talk: lt > 0.2 ? 0.55 : 0 });

      camera.fov = 40;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(-0.62, 1.50, lerp(1.35, 0.95, easeOutCubic(st)));
      const faceTarget = new THREE.Vector3(-0.65, 1.48, -0.75);
      camera.position.copy(camPos);
      camera.lookAt(faceTarget);
      dof = { enabled: true, focus: camPos.distanceTo(faceTarget), aperture: 0.0032, maxblur: 0.014 };
    } else if (t < 5.75) {
      // ============================================================
      // SHOT 4 (4.10 - 5.75s): LOW-ANGLE HEROIC JUMP + "$1,000,000,000" HOLOGRAM
      // ============================================================
      sets.bedroom.visible = true;
      scene.background = new THREE.Color("#b4a9cc");
      const lt = t - 4.10;
      const st = clamp01(lt / 1.65);

      const jump = Math.sin(clamp01(lt / 0.9) * Math.PI) * 0.35;
      hero.root.position.set(-0.2, jump, -0.25);
      hero.root.rotation.y = 0.2;
      hero.leftShoulder.rotation.x = -2.6;
      hero.rightShoulder.rotation.x = -2.6;
      hero.leftShoulder.rotation.z = 0.35;
      hero.rightShoulder.rotation.z = -0.35;
      hero.face.update({ expression: "happy", talk: 0.8 });

      sets.bedBillionHolo.visible = true;
      const hp = easeOutBack(clamp01(lt / 0.4));
      sets.bedBillionHolo.scale.setScalar(Math.max(0.001, hp));
      sets.bedBillionHolo.position.set(-0.15, 2.55 + Math.sin(lt * 4) * 0.05, -0.55);

      camera.fov = 54;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(0.45, 0.25, st), 0.75, lerp(2.85, 2.55, st));
      camera.lookAt(-0.15, 1.65, -0.35);
    } else if (t < 7.50) {
      // ============================================================
      // SHOT 5 (5.75 - 7.50s): SIDE-PROFILE TRACKING SHOT ("QUIT YOUR JOB OVER TEXT")
      // ============================================================
      sets.bedroom.visible = true;
      scene.background = new THREE.Color("#b4a9cc");
      const lt = t - 5.75;
      const st = clamp01(lt / 1.75);

      const xRun = lerp(-0.6, 2.6, easeOutCubic(st));
      hero.root.position.set(xRun, 0, 0.35);
      hero.root.rotation.y = Math.PI / 2;
      applyRunCycle(hero, lt, 12.5, 0.75);
      hero.face.update({ expression: "happy", talk: 0.6 });

      sets.quitBubble.visible = true;
      const qp = easeOutBack(clamp01((lt - 0.15) / 0.35));
      sets.quitBubble.scale.setScalar(Math.max(0.001, qp));
      sets.quitBubble.position.set(xRun + 0.15, 2.18, 0.35);

      camera.fov = 50;
      camera.updateProjectionMatrix();
      camera.position.set(xRun - 0.2, 1.48, 3.35);
      camera.lookAt(xRun + 0.25, 1.32, 0.35);
    } else if (t < 9.65) {
      // ============================================================
      // SHOT 6 (7.50 - 9.65s): THIRD-PERSON GAME FOLLOW-CAM ON LIVELY STREET!
      // ============================================================
      sets.street.visible = true;
      scene.background = new THREE.Color("#b5d6f0");
      const lt = t - 7.50;
      const st = clamp01(lt / 2.15);

      // Animate all 4 neighbors celebrating on their lawns!
      sets.neighbors.forEach((nb, idx) => {
        resetPose(nb);
        const b = Math.abs(Math.sin(lt * 8.5 + idx * 1.4));
        nb.hips.position.y = 0.68 + b * 0.15;
        nb.leftShoulder.rotation.x = -2.5;
        nb.rightShoulder.rotation.x = -2.5;
        nb.face.update({ expression: "happy", talk: 0.7 });
      });
      sets.streetBadges.forEach((bg) => (bg.visible = false));

      // Hero sprints right along the sunlit sidewalk pumping fists!
      const hx = lerp(-3.6, -0.5, easeOutCubic(st));
      hero.root.position.set(hx, 0.08, 0.65);
      hero.root.rotation.y = Math.PI / 2;
      applyRunCycle(hero, lt, 11.5, 0.7);
      hero.leftShoulder.rotation.x = -2.1 + Math.sin(lt * 10) * 0.3;
      hero.rightShoulder.rotation.x = -2.1 - Math.sin(lt * 10) * 0.3;
      hero.face.update({ expression: "happy", talk: 0.7 });

      // Dynamic behind-the-shoulder 3rd-person follow cam!
      camera.fov = 54;
      camera.updateProjectionMatrix();
      camera.position.set(hx - 2.35, 1.75, 2.25);
      camera.lookAt(hx + 2.2, 1.35, -0.2);
    } else if (t < 11.40) {
      // ============================================================
      // SHOT 7 (9.65 - 11.40s): OVER-THE-SHOULDER — HERO BLURRED FOREGROUND, NEIGHBOR SHARP!
      // ============================================================
      sets.street.visible = true;
      scene.background = new THREE.Color("#b5d6f0");
      const lt = t - 9.65;
      const st = clamp01(lt / 1.75);

      // Hero standing on left foreground (softly blurred by DoF!) looking across at neighbor!
      hero.root.position.set(-0.35, 0.08, 0.65);
      hero.root.rotation.y = 1.15;

      // Sage-green neighbor RAZOR SHARP jumping & screaming under glowing $1B badge!
      sets.neighbors.forEach((nb, idx) => {
        resetPose(nb);
        nb.root.rotation.y = -0.8;
        const b = Math.abs(Math.sin(lt * 9.5 + idx));
        nb.hips.position.y = 0.68 + b * 0.18;
        nb.leftShoulder.rotation.x = -2.6;
        nb.rightShoulder.rotation.x = -2.6;
        nb.face.update({ expression: "happy", talk: 0.85 });
      });
      sets.streetBadges.forEach((bg, idx) => {
        bg.visible = idx === 0;
        bg.scale.setScalar(easeOutBack(clamp01(lt / 0.35)));
      });

      camera.fov = 44;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(lerp(-1.25, -1.05, st), 1.55, 1.55);
      const nbTarget = new THREE.Vector3(2.3, 1.45, -0.45);
      camera.position.copy(camPos);
      camera.lookAt(nbTarget);
      // Focus locked on distant neighbor -> foreground hero blurs cinematically!
      dof = { enabled: true, focus: camPos.distanceTo(nbTarget), aperture: 0.0024, maxblur: 0.012 };
    } else if (t < 12.60) {
      // ============================================================
      // SHOT 8 (11.40 - 12.60s): REVERSE CLOSE-UP ON HERO (HAPPY -> CONFUSED/WORRIED, BOKEH!)
      // ============================================================
      sets.street.visible = true;
      scene.background = new THREE.Color("#b5d6f0");
      const lt = t - 11.40;
      const st = clamp01(lt / 1.20);

      hero.root.position.set(-0.35, 0.08, 0.65);
      hero.root.rotation.y = 1.25;
      hero.head.rotation.z = lerp(0, -0.10, easeOutCubic(st));
      hero.face.update({
        expression: lt > 0.35 ? "worried" : "neutral",
        eyebrowLift: lt > 0.35 ? -0.35 : 0,
      });

      camera.fov = 40;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(lerp(1.45, 1.15, st), 1.52, 0.12);
      const heroHead = new THREE.Vector3(-0.35, 1.52, 0.65);
      camera.position.copy(camPos);
      camera.lookAt(heroHead);
      dof = { enabled: true, focus: camPos.distanceTo(heroHead), aperture: 0.0028, maxblur: 0.013 };
    } else if (t < 15.50) {
      // ============================================================
      // SHOT 9 (12.60 - 15.50s): RISING HIGH-ANGLE DRONE SHOT OVER WHOLE STREET (ALL SHARP!)
      // ============================================================
      sets.street.visible = true;
      scene.background = new THREE.Color("#b5d6f0");
      const lt = t - 12.60;
      const st = clamp01(lt / 2.90);

      hero.root.position.set(-0.85, 0.08, 0.65);
      hero.root.rotation.y = 0.25;
      hero.face.update({ expression: "shocked" });

      sets.neighbors.forEach((nb, idx) => {
        resetPose(nb);
        const b = Math.abs(Math.sin(lt * 9.0 + idx * 1.2));
        nb.hips.position.y = 0.68 + b * 0.16;
        nb.leftShoulder.rotation.x = -2.55;
        nb.rightShoulder.rotation.x = -2.55;
        nb.face.update({ expression: "happy", talk: 0.7 });
      });

      // Staggered pop-in of "$1B" badges over EVERY neighbor!
      sets.streetBadges.forEach((bg, idx) => {
        bg.visible = true;
        const bp = easeOutBack(clamp01((lt - idx * 0.25) / 0.35));
        bg.scale.setScalar(Math.max(0.001, bp * 1.25));
      });

      // Sweeping rising drone crane!
      camera.fov = 56;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-1.2, 0.5, st), lerp(2.6, 6.2, easeOutCubic(st)), lerp(5.2, 9.2, easeOutCubic(st)));
      camera.lookAt(0.0, 1.35, -1.2);
    } else if (t < 17.85) {
      // ============================================================
      // SHOT 10 (15.50 - 17.85s): THIRD-PERSON FOLLOW-CAM WALKING INTO BUSY BURGER DINER!
      // ============================================================
      sets.diner.visible = true;
      scene.background = new THREE.Color("#d9bca4");
      const lt = t - 15.50;
      const st = clamp01(lt / 2.35);

      const hz = lerp(3.4, 0.35, easeOutCubic(st));
      hero.root.position.set(-0.35, 0, hz);
      hero.root.rotation.y = Math.PI;
      applyRunCycle(hero, lt, 7.2, 0.42);
      hero.torso.rotation.x = 0.04;
      hero.face.update({ expression: "neutral" });

      // Swinging kitchen door cleanly forward inside doorway opening (zero wall flicker!)
      sets.kitchenDoor.rotation.y = 0.38 + Math.sin(lt * 3.5) * 0.22;

      // Dynamic 3rd-person follow cam tracking down the diner aisle past booths & warm pendant lamps!
      camera.fov = 54;
      camera.updateProjectionMatrix();
      camera.position.set(-0.85, 1.72, hz + 2.45);
      camera.lookAt(0.0, 1.48, -2.5);
    } else {
      // ============================================================
      // SHOT 11 (17.85 - 20.00s): DRAMATIC COUNTER PUSH-IN ON ABANDONED CASHIER CAP (DoF ON!)
      // ============================================================
      sets.diner.visible = true;
      scene.background = new THREE.Color("#d9bca4");
      const lt = t - 17.85;
      const st = clamp01(lt / 2.15);

      hero.root.position.set(-1.35, 0, -0.45);
      hero.root.rotation.y = 2.6;
      hero.face.update({ expression: "worried" });

      // Swinging empty kitchen door ajar cleanly inside doorway (only swings forward +Z -> zero wall clipping!)
      sets.kitchenDoor.rotation.y = 0.35 + Math.sin(lt * 2.8) * 0.22 * (1 - st * 0.4);

      camera.fov = 46;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(lerp(-0.28, 0.05, st), lerp(1.68, 1.52, st), lerp(0.85, 0.08, easeOutCubic(st)));
      const capTarget = new THREE.Vector3(0.32, 1.24, -1.68);
      camera.position.copy(camPos);
      camera.lookAt(capTarget);
      // Shallow DoF locked onto the abandoned red cashier cap!
      dof = { enabled: true, focus: camPos.distanceTo(capTarget), aperture: 0.0022, maxblur: 0.011 };
    }

    engine.render(scene, camera, dof);
  }, [frame, fps]);

  const tSec = frame / fps;
  const activeCue = EP1_CAPTIONS.find((c) => tSec >= c.startSec && tSec < c.endSec);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />

      {/* Same ElevenLabs voice-over + subtle dynamic music & SFX */}
      <Audio src={staticFile("ep1-billionaire-mix.wav")} />

      {/* Crisp viral captions in lower safe zone */}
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
