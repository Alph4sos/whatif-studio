import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { buildWhatIfCharacter, WhatIfCharacterRig } from "../engine/character";
import { DoFConfig, WhatIfRenderer } from "../engine/dofRenderer";
import { buildClassroomWorld, ClassroomWorld } from "../worlds/classroom";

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
  c.hips.position.set(0, 0.68, 0);
  c.torso.rotation.set(0, 0, 0);
  c.head.rotation.set(0, 0, 0);
  c.leftShoulder.rotation.set(0, 0, 0.1);
  c.leftElbow.rotation.set(0, 0, 0);
  c.rightShoulder.rotation.set(0, 0, -0.1);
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
  world: ClassroomWorld;
  student: WhatIfCharacterRig;
  teacher: WhatIfCharacterRig;
}

export const ClassroomWhatIfDemo: React.FC = () => {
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
    engine.attachEnvironment(scene, 0.22); // lower IBL so shadows stay rich & cinematic!

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);

    // Moody warm-vs-cool-plum cinematic classroom lighting (matches reference6 r_01-r_04!)
    const hemi = new THREE.HemisphereLight(0xf7e6d4, 0x46385e, 0.44);
    scene.add(hemi);

    const sunKey = new THREE.DirectionalLight(0xffeed6, 1.38);
    sunKey.position.set(6.5, 5.2, 1.8);
    sunKey.castShadow = true;
    sunKey.shadow.mapSize.set(2048, 2048);
    sunKey.shadow.camera.near = 1;
    sunKey.shadow.camera.far = 22;
    sunKey.shadow.camera.left = -7;
    sunKey.shadow.camera.right = 7;
    sunKey.shadow.camera.top = 7;
    sunKey.shadow.camera.bottom = -7;
    sunKey.shadow.bias = -0.0005;
    scene.add(sunKey);

    // Subtle warm golden rim light from the front-left
    const warmFill = new THREE.PointLight(0xffd29e, 5.5, 13, 1.8);
    warmFill.position.set(-2.6, 2.7, 1.2);
    scene.add(warmFill);

    const world = buildClassroomWorld();
    scene.add(world.root);

    // Hero Protagonist: White sphere head + Orange zip-up hoodie!
    const student = buildWhatIfCharacter({
      skinColor: "#f3f1f5",
      outfitStyle: "hoodie",
      outfitColor: "#e66e45",
      pantsColor: "#635f6e",
      hairStyle: "none",
      blush: false,
    });
    scene.add(student.root);

    // Teacher: Warm peach sphere head + round glasses + mustache + brown blazer + red bowtie!
    const teacher = buildWhatIfCharacter({
      skinColor: "#e8c4a6",
      outfitStyle: "teacher",
      outfitColor: "#8c5c3e",
      pantsColor: "#4d464f",
      hairStyle: "teacher_sides",
      hairColor: "#b8b4bf",
      glasses: true,
      mustacheColor: "#b8b4bf",
      blush: true,
    });
    scene.add(teacher.root);

    handlesRef.current = { engine, scene, camera, world, student, teacher };

    return () => {
      engine.dispose();
      handlesRef.current = null;
    };
  }, [width, height]);

  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;

    const { engine, scene, camera, world, student, teacher } = h;
    resetPose(student);
    resetPose(teacher);

    // Hide bus smoke by default
    for (const puff of world.busSmokePuffs) {
      puff.scale.setScalar(0.001);
    }

    let dof: DoFConfig = { enabled: false, focus: 5.0, aperture: 0 };

    if (frame < 84) {
      // ============================================================
      // SHOT 1 (0.0s - 2.8s): Wide Classroom Establishing (ALL SHARP!)
      // ============================================================
      const t = frame / 84;
      camera.fov = 42;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-1.2, -0.85, t), lerp(2.05, 1.98, t), lerp(4.1, 3.65, t));
      camera.lookAt(0.2, 1.35, -3.0);
      dof = { enabled: false, focus: 5.0, aperture: 0 };

      // Student slips in through purple door (frames 0..70)
      const walkP = easeOutCubic(frame / 68);
      student.root.position.set(lerp(2.35, 1.55, walkP), 0, lerp(-3.75, -2.35, walkP));
      student.root.rotation.y = lerp(-0.2, -0.55, walkP);
      const stride = Math.sin(frame * 0.28) * (1 - clamp01((frame - 58) / 10));
      student.leftHip.rotation.x = stride * 0.45;
      student.rightHip.rotation.x = -stride * 0.45;
      student.leftShoulder.rotation.x = -stride * 0.35;
      student.rightShoulder.rotation.x = stride * 0.35;
      student.hips.position.y = 0.68 + Math.abs(stride) * 0.03;
      student.face.update({ expression: "worried", lookX: -0.4 });

      // Teacher stands by whiteboard, turns head toward late student at frame 32
      teacher.root.position.set(-2.35, 0, -2.95);
      teacher.root.rotation.y = lerp(-2.7, 0.55, easeOutCubic((frame - 28) / 22));
      teacher.face.update({ expression: frame > 45 ? "glare" : "neutral" });
    } else if (frame < 168) {
      // ============================================================
      // SHOT 2 (2.8s - 5.6s): Close-Up on Student (CREAMY BACKGROUND BOKEH!)
      // ============================================================
      const localF = frame - 84; // 0..83
      const t = localF / 84;

      student.root.position.set(1.25, 0, -1.65);
      student.root.rotation.y = Math.PI - 0.35; // face camera toward -Z while classmates blur behind!

      // Subtle shrug & talking animation ("Sorry, my bus broke down.")
      const shrug = Math.sin(clamp01(localF / 24) * Math.PI);
      student.leftShoulder.rotation.x = -0.45 * shrug - 0.15;
      student.rightShoulder.rotation.x = -0.45 * shrug - 0.15;
      student.leftShoulder.rotation.z = 0.35 * shrug + 0.12;
      student.rightShoulder.rotation.z = -0.35 * shrug - 0.12;
      student.leftElbow.rotation.x = -0.6 * shrug;
      student.rightElbow.rotation.x = -0.6 * shrug;
      student.head.rotation.z = Math.sin(localF * 0.08) * 0.07;
      student.head.rotation.y = lerp(-0.1, 0.12, t);

      // Blink at frame 38..43, animated talking mouth during 10..62, smug smirk after!
      const blink = localF >= 38 && localF <= 43 ? Math.sin(((localF - 38) / 5) * Math.PI) : 0;
      const talk = localF >= 10 && localF <= 64 ? Math.abs(Math.sin(localF * 0.58)) * 0.85 : 0;
      student.face.update({
        expression: localF > 46 ? "smug" : "neutral",
        blink,
        talk,
        eyebrowLift: localF > 50 ? 0.35 : 0,
      });

      teacher.root.position.set(-2.35, 0, -2.95);
      teacher.root.rotation.y = 0.65;

      // Camera medium close-up framing student's face + orange hoodie with blurred classmates & corkboard behind!
      camera.fov = 35;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(lerp(0.65, 0.78, t), lerp(1.48, 1.52, t), lerp(-3.75, -3.45, t));
      const headPos = new THREE.Vector3(1.25, 1.48, -1.65);
      camera.position.copy(camPos);
      camera.lookAt(headPos);

      // TRUE CINEMATIC DEPTH OF FIELD locked right on the student's head!
      dof = {
        enabled: true,
        focus: camPos.distanceTo(headPos),
        aperture: 0.0028,
        maxblur: 0.013,
      };
    } else if (frame < 234) {
      // ============================================================
      // SHOT 3 (5.6s - 7.8s): Over-the-Shoulder Out Window — Blurred Foreground, Sharp Bus!
      // ============================================================
      const localF = frame - 168; // 0..65
      const t = localF / 66;

      // Student stands in left foreground facing out the window (softly blurred by DoF like r_03!)
      student.root.position.set(1.45, 0, -1.35);
      student.root.rotation.y = 1.38;

      // Yellow school bus rolls forward, coughs/shudders at frames 20..48, screeches to stop!
      const driveP = easeOutCubic(clamp01(localF / 44));
      const shudder = localF >= 20 && localF <= 48 ? Math.sin(localF * 2.4) * 0.08 * (1 - (localF - 20) / 30) : 0;
      world.schoolBus.position.set(8.2, Math.abs(shudder) * 0.6, lerp(-2.8, -0.55, driveP));
      world.schoolBus.rotation.z = shudder * 0.45;
      world.schoolBus.rotation.x = shudder * 0.25;

      // Rising white cartoon smoke puffs out of the stalled bus hood!
      if (localF >= 22) {
        const sp = clamp01((localF - 22) / 38);
        world.busSmokePuffs.forEach((puff, i) => {
          const p = clamp01((sp - i * 0.08) / 0.65);
          if (p > 0) {
            puff.scale.setScalar(Math.sin(p * Math.PI) * 1.25 + p * 0.45);
            puff.position.set(-0.15 + Math.sin(i * 2.1) * 0.22, 1.65 + p * 1.65, 1.55 + Math.cos(i * 1.7) * 0.25);
          }
        });
      }

      // Over-the-shoulder window shot: foreground student head on left blurs softly, bus & window stay sharp!
      camera.fov = 38;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(lerp(0.32, 0.55, t), 1.62, lerp(-1.05, -0.95, t));
      const busTarget = new THREE.Vector3(8.0, 1.52, -0.62);
      camera.position.copy(camPos);
      camera.lookAt(busTarget);
      dof = {
        enabled: true,
        focus: camPos.distanceTo(busTarget),
        aperture: 0.0018,
        maxblur: 0.011,
      };
    } else {
      // ============================================================
      // SHOT 4 (7.8s - 10.0s): Over-the-Shoulder Reverse on Teacher (Foreground Blurred, Teacher Sharp!)
      // ============================================================
      const localF = frame - 234; // 0..65
      const t = localF / 66;

      // Student's white sphere head & orange shoulder frame the FAR-LEFT foreground (blurred like r_04!)
      student.root.position.set(-1.38, 0, -1.55);
      student.root.rotation.y = -2.35;

      teacher.root.position.set(-2.05, 0, -2.85);
      teacher.root.rotation.y = 0.65;
      teacher.head.rotation.x = lerp(0.0, 0.12, easeOutCubic(t));

      // Teacher extends right hand asking for homework!
      const reachP = easeOutCubic(clamp01((localF - 14) / 24));
      teacher.rightShoulder.rotation.x = lerp(0, -1.15, reachP);
      teacher.rightElbow.rotation.x = lerp(0, -0.25, reachP);
      const talk = localF >= 12 && localF <= 54 ? Math.abs(Math.sin(localF * 0.52)) * 0.75 : 0;
      teacher.face.update({
        expression: "glare",
        talk,
        eyebrowLift: -0.22,
      });

      // Reverse over-the-shoulder push-in: student blurred cleanly on left third, teacher + whiteboard crisp on right!
      camera.fov = 36;
      camera.updateProjectionMatrix();
      const camPos = new THREE.Vector3(lerp(-0.48, -0.64, t), lerp(1.58, 1.56, t), lerp(-0.88, -1.08, t));
      const teacherTarget = new THREE.Vector3(-2.12, 1.48, -2.85);
      camera.position.copy(camPos);
      camera.lookAt(teacherTarget);

      dof = {
        enabled: true,
        focus: camPos.distanceTo(teacherTarget),
        aperture: 0.0024,
        maxblur: 0.012,
      };
    }

    engine.render(scene, camera, dof);
  }, [frame, fps]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />

      {/* Shared narration + subtle music + bus sputter SFX */}
      <Audio src={staticFile("whatif-audio.wav")} />

      {/* Subtle cinematic 2.35:1 widescreen letterbox bars matching reference6.mp4 */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 42, background: "#000", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 42, background: "#000", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
