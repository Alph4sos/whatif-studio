import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { buildWhatIfCharacter, WhatIfCharacterRig } from "../engine/character";
import { DoFConfig, WhatIfRenderer } from "../engine/dofRenderer";
import { EP1_CAPTIONS } from "../projects/ep1-billionaire/captions";
import { BillionaireSets, buildBillionaireSets } from "../worlds/billionaireSets";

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
  sets: BillionaireSets;
  hero: WhatIfCharacterRig;
  neighbor: WhatIfCharacterRig;
  owner: WhatIfCharacterRig;
}

export const Ep1BillionaireShort: React.FC = () => {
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
    engine.attachEnvironment(scene, 0.24);

    // Comfortable 55-deg vertical FOV so 9:16 NEVER feels too zoomed-in!
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 60);

    const hemi = new THREE.HemisphereLight(0xf7e8d6, 0x45385c, 0.50);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffeed6, 1.38);
    sun.position.set(5.5, 6.5, 4.0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 22;
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -7;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const sets = buildBillionaireSets();
    scene.add(
      sets.bedroom,
      sets.street,
      sets.burgerShop,
      sets.showroom,
      sets.supermarket,
      sets.blackoutRoom,
      sets.barterStreet
    );

    // Protagonist: Nexalph Studio signature ROYAL BLUE hoodie + white sphere-head!
    const hero = buildWhatIfCharacter({
      skinColor: "#f3f1f5",
      outfitStyle: "hoodie",
      outfitColor: "#2e74e6",
      pantsColor: "#484d5e",
      hairStyle: "none",
      blush: false,
    });
    scene.add(hero.root);

    // Neighbor: Friendly sage-green sweater character (contrasts cleanly with blue hero!)
    const neighbor = buildWhatIfCharacter({
      skinColor: "#e8c4a6",
      outfitStyle: "student",
      outfitColor: "#5ca37d",
      pantsColor: "#484d5e",
      hairStyle: "bun",
      hairColor: "#4b3e38",
      blush: true,
    });
    scene.add(neighbor.root);

    // Burger Shop Owner: Smug smiling apron/blazer character with mustache
    const owner = buildWhatIfCharacter({
      skinColor: "#e8c4a6",
      outfitStyle: "teacher",
      outfitColor: "#b84539",
      pantsColor: "#3c3d47",
      hairStyle: "teacher_sides",
      hairColor: "#8c8794",
      mustacheColor: "#6e6875",
      glasses: true,
      blush: true,
    });
    scene.add(owner.root);

    handlesRef.current = { engine, scene, camera, hemi, sun, sets, hero, neighbor, owner };
    return () => {
      engine.dispose();
      handlesRef.current = null;
    };
  }, [width, height]);

  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;

    const t = frame / fps;
    const { engine, scene, camera, hemi, sun, sets, hero, neighbor, owner } = h;

    // Hide all sets first; show only active scene
    sets.bedroom.visible = false;
    sets.street.visible = false;
    sets.burgerShop.visible = false;
    sets.showroom.visible = false;
    sets.supermarket.visible = false;
    sets.blackoutRoom.visible = false;
    sets.barterStreet.visible = false;

    resetPose(hero);
    resetPose(neighbor);
    resetPose(owner);
    neighbor.root.visible = false;
    owner.root.visible = false;

    // Default warm daylight
    hemi.intensity = 0.50;
    sun.intensity = 1.38;
    sun.color.set("#ffeed6");
    let dof: DoFConfig = { enabled: false, focus: 5.0, aperture: 0 };

    if (t < 5.80) {
      // ============================================================
      // SCENE 1 (0.00 - 5.80s): Morning Bedroom + "$1,000,000,000" Phone
      // Balanced medium-wide framing: bed, lamp, window, hero & glowing phone all clear!
      // ============================================================
      sets.bedroom.visible = true;
      scene.background = new THREE.Color("#b4a9cc");
      const st = clamp01(t / 5.80);

      // Hero sitting on edge of bed looking shocked at floating bank phone!
      hero.root.position.set(-0.65, 0.25, -0.75);
      hero.root.rotation.y = 0.35;
      hero.hips.position.y = 0.52;
      hero.leftHip.rotation.x = -1.25;
      hero.rightHip.rotation.x = -1.25;
      hero.leftKnee.rotation.x = 1.25;
      hero.rightKnee.rotation.x = 1.25;
      hero.rightShoulder.rotation.x = -0.85;
      hero.rightElbow.rotation.x = -0.55;
      hero.leftShoulder.rotation.x = t > 2.1 ? -1.1 : -0.35;
      hero.head.rotation.x = t > 2.1 ? -0.18 : 0.08;
      hero.face.update({
        expression: t > 2.1 ? "shocked" : "neutral",
        eyebrowLift: t > 2.1 ? 0.6 : 0,
        talk: t > 3.1 && t < 5.5 ? Math.abs(Math.sin(t * 14)) * 0.4 : 0,
      });

      // Glowing Bank Phone pops in smoothly at t = 1.0s!
      const popP = easeOutBack(clamp01((t - 0.9) / 0.55));
      sets.phoneProp.scale.setScalar(Math.max(0.001, popP));
      sets.phoneProp.position.set(0.45, 2.55 + Math.sin(t * 2.5) * 0.05, -0.45);
      sets.phoneProp.rotation.y = -0.18 + Math.sin(t * 1.4) * 0.06;

      // Medium-wide camera (shows full bedroom, bed, nightstand, window, hero & phone!)
      camera.position.set(lerp(0.15, 0.05, st), lerp(1.95, 1.88, st), lerp(4.65, 4.25, st));
      camera.lookAt(-0.05, 1.52, -1.1);
    } else if (t < 15.65) {
      // ============================================================
      // SCENE 2 (5.80 - 15.65s): Suburban Street Celebration + Neighbor "$1B"
      // ============================================================
      sets.street.visible = true;
      scene.background = new THREE.Color("#b8d7f0");
      const lt = t - 5.80; // 0..9.85s
      const st = clamp01(lt / 9.85);

      // Hero runs out cheering, pumps both fists, then freezes when neighbor cheers too!
      hero.root.position.set(-0.95, 0.08, 0.15);
      hero.root.rotation.y = lt > 4.0 ? 0.65 : 0.15;
      if (lt < 4.0) {
        const bounce = Math.abs(Math.sin(lt * 8.5));
        hero.hips.position.y = 0.68 + bounce * 0.14;
        hero.leftShoulder.rotation.x = -2.4 + Math.sin(lt * 9) * 0.25;
        hero.rightShoulder.rotation.x = -2.4 - Math.sin(lt * 9) * 0.25;
        hero.face.update({ expression: "happy", talk: 0.7 });
      } else {
        hero.leftShoulder.rotation.x = -0.35;
        hero.rightShoulder.rotation.x = -0.35;
        hero.face.update({ expression: lt > 6.6 ? "shocked" : "worried", lookX: 0.45 });
      }

      // Neighbor runs out at lt >= 3.2s cheering wildly!
      neighbor.root.visible = true;
      const nbIn = easeOutCubic(clamp01((lt - 2.6) / 1.4));
      neighbor.root.position.set(lerp(3.2, 1.05, nbIn), 0.08, -0.15);
      neighbor.root.rotation.y = -0.45;
      const nbBounce = Math.abs(Math.sin(lt * 9.2));
      neighbor.hips.position.y = 0.68 + nbBounce * 0.12;
      neighbor.leftShoulder.rotation.x = -2.5;
      neighbor.rightShoulder.rotation.x = -2.5;
      neighbor.face.update({ expression: "happy", talk: 0.65 });

      // Floating "$1B" badges pop above BOTH characters!
      const bA = easeOutBack(clamp01((lt - 0.5) / 0.45));
      const bB = easeOutBack(clamp01((lt - 4.2) / 0.45));
      sets.billionBadgeA.scale.setScalar(Math.max(0.001, bA));
      sets.billionBadgeA.position.y = 2.48 + Math.sin(lt * 3) * 0.05;
      sets.billionBadgeB.scale.setScalar(Math.max(0.001, bB));
      sets.billionBadgeB.position.y = 2.48 + Math.cos(lt * 3) * 0.05;

      // Wide balanced street view (houses, trees, sidewalk, BOTH characters & badges!)
      camera.position.set(lerp(-0.2, 0.05, st), 1.95, lerp(5.4, 5.8, st));
      camera.lookAt(0.05, 1.42, -0.5);
    } else if (t < 28.05) {
      // ============================================================
      // SCENE 3 (15.65 - 28.05s): Burger Shop + "$450,000" Glowing Menu
      // ============================================================
      sets.burgerShop.visible = true;
      scene.background = new THREE.Color("#d9b9a3");
      const lt = t - 15.65; // 0..12.4s
      const st = clamp01(lt / 12.4);

      // Hero walks up to counter on left, stares up in shock at $450,000 menu!
      const walkIn = easeOutCubic(clamp01(lt / 1.8));
      hero.root.position.set(lerp(-2.2, -0.85, walkIn), 0, 0.45);
      hero.root.rotation.y = 2.65;
      hero.head.rotation.x = lt > 7.5 ? -0.32 : 0;
      hero.face.update({ expression: lt > 8.2 ? "shocked" : "neutral" });

      // Smiling owner behind counter points proudly up at the glowing $450,000 menu!
      owner.root.visible = true;
      const ownIn = easeOutCubic(clamp01((lt - 4.8) / 1.0));
      owner.root.position.set(lerp(2.6, 0.75, ownIn), 0, -2.05);
      owner.root.rotation.y = -0.35;
      const pointP = easeOutCubic(clamp01((lt - 6.2) / 0.8));
      owner.rightShoulder.rotation.x = lerp(0, -2.4, pointP);
      owner.rightShoulder.rotation.z = lerp(-0.1, -0.35, pointP);
      owner.face.update({ expression: "smug", talk: lt > 5.8 && lt < 10.5 ? Math.abs(Math.sin(lt * 12)) * 0.6 : 0 });

      // Balanced framing: full counter, cash register, hero, owner & giant $450,000 menu!
      camera.position.set(lerp(0.25, 0.0, st), lerp(1.95, 2.05, st), lerp(4.85, 4.45, st));
      camera.lookAt(0.0, 1.72, -1.6);
    } else if (t < 40.05) {
      // ============================================================
      // SCENE 4 (28.05 - 40.05s): Luxury Red Sports Car + "SOLD OUT" Stamp
      // ============================================================
      sets.showroom.visible = true;
      scene.background = new THREE.Color("#2b2d3b");
      const lt = t - 28.05; // 0..12.0s
      const st = clamp01(lt / 12.0);

      // Sports car slowly spins on glowing showroom turntable
      sets.sportsCar.rotation.y = lt * 0.45;

      // Hero stands in front-left excited, then slumps when giant SOLD OUT stamps down!
      hero.root.position.set(-1.05, 0, 1.15);
      hero.root.rotation.y = 2.4;
      const stamped = lt >= 3.6;
      hero.torso.rotation.x = stamped ? 0.14 : 0;
      hero.leftShoulder.rotation.x = stamped ? -0.2 : -1.2;
      hero.rightShoulder.rotation.x = stamped ? -0.2 : -1.2;
      hero.face.update({ expression: stamped ? "worried" : "happy" });

      // Giant red "SOLD OUT" banner slams down at lt = 3.6s!
      const stampP = easeOutBack(clamp01((lt - 3.55) / 0.35));
      sets.soldOutBanner.scale.setScalar(Math.max(0.001, stampP));
      sets.soldOutBanner.rotation.z = -0.07;

      const shake = lt >= 3.55 && lt <= 3.95 ? Math.sin(lt * 55) * 0.08 : 0;
      camera.position.set(0.15 + shake, 1.95 + shake * 0.5, lerp(5.35, 4.95, st));
      camera.lookAt(0.0, 1.48, -1.0);
    } else if (t < 52.05) {
      // ============================================================
      // SCENE 5 (40.05 - 52.05s): Empty Supermarket + "$10,000,000" Milk
      // ============================================================
      sets.supermarket.visible = true;
      scene.background = new THREE.Color("#c7d0db");
      const lt = t - 40.05; // 0..12.0s
      const st = clamp01(lt / 12.0);

      // Hero pushes empty cart down aisle, stops staring at lone $10,000,000 milk!
      const pushP = easeOutCubic(clamp01(lt / 4.2));
      const zPos = lerp(1.1, -0.35, pushP);
      hero.root.position.set(-0.65, 0, zPos + 0.85);
      hero.root.rotation.y = Math.PI;
      hero.leftShoulder.rotation.x = -0.85;
      hero.rightShoulder.rotation.x = -0.85;
      sets.shoppingCart.position.set(-0.65, 0, zPos);

      // Dramatic camera push slightly closer when "$10,000,000" is announced (lt > 8s), still well-framed!
      camera.position.set(lerp(0.65, 0.35, st), 1.92, lerp(4.65, 3.65, st));
      camera.lookAt(-0.1, 1.65, -2.5);
    } else if (t < 60.75) {
      // ============================================================
      // SCENE 6 (52.05 - 60.75s): Blackout Flicker + Mountain of Cash
      // ============================================================
      sets.blackoutRoom.visible = true;
      scene.background = new THREE.Color("#181a28");
      const lt = t - 52.05; // 0..8.7s
      const st = clamp01(lt / 8.7);

      // Dramatic light flicker at lt = 0..1.8s, then dark moonlit blackout!
      let lampOn = 0;
      if (lt < 0.45) lampOn = 1;
      else if (lt < 0.7) lampOn = 0.1;
      else if (lt < 1.05) lampOn = 0.85;
      else if (lt < 1.25) lampOn = 0;
      else if (lt < 1.5) lampOn = 0.5;
      else lampOn = 0;

      sets.blackoutLamp.intensity = lampOn * 14;
      hemi.intensity = lerp(0.18, 0.48, lampOn);
      sun.intensity = lerp(0.32, 1.1, lampOn);
      sun.color.set(lampOn > 0.2 ? "#ffeed6" : "#6c8ec4");

      // Hero sitting defeated on top of giant mountain of cash!
      hero.root.position.set(0.0, 0.72, -1.05);
      hero.root.rotation.y = 0.12;
      hero.hips.position.y = 0.35;
      hero.torso.rotation.x = 0.22;
      hero.head.rotation.x = 0.18;
      hero.leftHip.rotation.x = -1.5;
      hero.rightHip.rotation.x = -1.5;
      hero.leftKnee.rotation.x = 1.65;
      hero.rightKnee.rotation.x = 1.65;
      hero.leftShoulder.rotation.x = -0.85;
      hero.rightShoulder.rotation.x = -0.85;
      hero.face.update({ expression: "worried" });

      camera.position.set(0.0, 1.95, lerp(4.65, 4.15, st));
      camera.lookAt(0.0, 1.25, -1.05);
      dof = { enabled: true, focus: 3.3, aperture: 0.0018, maxblur: 0.01 };
    } else {
      // ============================================================
      // SCENE 7 (60.75 - 75.0s): Day 3 Sunrise Barter + Closing Hook
      // ============================================================
      sets.barterStreet.visible = true;
      scene.background = new THREE.Color("#f0c89c"); // warm golden sunrise!
      sun.color.set("#ffdfa8");
      sun.intensity = 1.45;
      const lt = t - 60.75; // 0..14.25s
      const st = clamp01(lt / 14.25);

      // Hero & Neighbor trading bread for a glowing flashlight on the sidewalk!
      hero.root.position.set(-0.78, 0.08, 0.15);
      hero.root.rotation.y = lt > 10.2 ? 0.1 : 1.25;
      hero.rightShoulder.rotation.x = -0.85;
      hero.face.update({
        expression: lt > 10.2 ? "smug" : "happy",
        talk: lt > 10.8 ? Math.abs(Math.sin(lt * 12)) * 0.65 : 0,
      });

      neighbor.root.visible = true;
      neighbor.root.position.set(0.82, 0.08, 0.15);
      neighbor.root.rotation.y = -1.25;
      neighbor.leftShoulder.rotation.x = -0.85;
      neighbor.face.update({ expression: "happy" });

      // Animated barter swap: bread moves left->right, flashlight moves right->left!
      const swapP = easeOutCubic(clamp01((lt - 2.5) / 2.2));
      sets.breadProp.position.set(lerp(-0.22, 0.28, swapP), 1.18 + Math.sin(swapP * Math.PI) * 0.18, 0.22);
      sets.flashlightProp.position.set(lerp(0.28, -0.22, swapP), 0.96 - Math.sin(swapP * Math.PI) * 0.12, 0.25);

      // Wide balanced closing framing (shows BARTER ONLY sign, scattered cash, both characters & trade!)
      camera.position.set(0.0, 1.92, lerp(5.25, 4.55, st));
      camera.lookAt(0.0, 1.48, -0.35);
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

      {/* ElevenLabs voice-over mixed with subtle storytelling music & SFX */}
      <Audio src={staticFile("ep1-billionaire-mix.wav")} />

      {/* Clean viral captions positioned cleanly in lower safe zone */}
      {activeCue && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "74%",
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            padding: "0 36px",
          }}
        >
          <span
            style={{
              fontFamily: "'Arial Black', 'Segoe UI', Impact, sans-serif",
              fontWeight: 900,
              fontSize: activeCue.emphasis ? 46 : 40,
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
