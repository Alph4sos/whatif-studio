import * as THREE from "three";

export type HeroExpression =
  | "smug"
  | "neutral"
  | "happy"
  | "thinking"
  | "shocked"
  | "panicked"
  | "worried"
  | "exhausted"
  | "relieved"
  | "glare";

export type HeroEyeStyle = "sclera" | "ink";

export interface HeroFaceState {
  expression: HeroExpression;
  eyeStyle?: HeroEyeStyle;
  blink?: number;       // 0 = open, 1 = closed
  talk?: number;        // 0 = closed, 1 = wide speaking
  eyebrowLift?: number; // -1..+1
  lookX?: number;       // -1..+1
  lookY?: number;       // -1..+1
  blush?: boolean;
  time?: number;        // subtle micro-animation (e.g. sweat drop)
}

export interface HeroFaceRig {
  texture: THREE.CanvasTexture;
  update: (state: HeroFaceState) => void;
  dispose: () => void;
}

/**
 * Ultra-HD (2048x1024) 2D Animated Face Rig for Nexalph Studio Master Mascot.
 *
 * Crafted to match nexalph-logo.png (white sclera, expressive half-lids,
 * glossy pupils with catchlights, asymmetrical cocked eyebrow + forehead crease)
 * while also offering classic reference6.mp4 minimalist ink eyes on demand.
 */
export function createHeroFaceRig(skinColor = "#f1eee8"): HeroFaceRig {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const update = (state: HeroFaceState) => {
    const blink = Math.max(0, Math.min(1, state.blink ?? 0));
    const talk = Math.max(0, Math.min(1, state.talk ?? 0));
    const browLift = state.eyebrowLift ?? 0;
    const eyeStyle: HeroEyeStyle = state.eyeStyle ?? "sclera";
    const lookX = (state.lookX ?? 0) * 26;
    const lookY = (state.lookY ?? 0) * 18;
    const time = state.time ?? 0;

    // 1. Base matte warm-porcelain skin tone
    ctx.fillStyle = skinColor;
    ctx.fillRect(0, 0, width, height);

    // Three.js SphereGeometry rotated y = -Math.PI/2 puts +Z front at u=0.5, v=0.5
    const cx = width * 0.5 + lookX * 0.55;
    const cy = height * 0.5 + 14 + lookY * 0.45;
    const ink = "#221d26";
    const browInk = "#2e2733";
    const eyeSpacing = 122;
    const eyeY = cy - 18;

    // 2. Soft optional cheek blush
    if (state.blush || state.expression === "happy" || state.expression === "relieved") {
      const alpha = state.expression === "relieved" ? 0.24 : 0.16;
      const drawBlush = (bx: number) => {
        const grad = ctx.createRadialGradient(bx, cy + 72, 6, bx, cy + 72, 62);
        grad.addColorStop(0, `rgba(238, 126, 114, ${alpha})`);
        grad.addColorStop(1, "rgba(238, 126, 114, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(bx, cy + 72, 62, 34, 0, 0, Math.PI * 2);
        ctx.fill();
      };
      drawBlush(cx - 175);
      drawBlush(cx + 175);
    }

    // 3. Under-eye tired shadows for exhausted expression
    if (state.expression === "exhausted") {
      ctx.strokeStyle = "rgba(92, 82, 115, 0.36)";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + side * eyeSpacing, eyeY + 18, 52, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
      }
    }

    // 4. EYES
    const drawEye = (side: -1 | 1) => {
      const ex = cx + side * eyeSpacing;
      const openFactor = 1 - blink;

      ctx.save();
      ctx.translate(ex, eyeY);

      // Closed happy arcs (relieved) or blinking
      if (state.expression === "relieved") {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 13;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 14, 42, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (openFactor < 0.16) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 12;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, -4, 42, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (eyeStyle === "sclera") {
        // NEXALPH LOGO STYLE: expressive sculpted white sclera + dark pupil + dual catchlights + eyelids!
        let rx = 50;
        let ry = 46 * openFactor;
        let lidDrop = 0; // 0 = wide open, 0.5 = half-lidded smug/exhausted
        let lidTilt = 0;
        let pupilScale = 1.0;

        if (state.expression === "smug") {
          ry = 44 * openFactor;
          lidDrop = side === -1 ? 0.44 : 0.36;
          lidTilt = side === -1 ? -0.05 : 0.04;
        } else if (state.expression === "thinking") {
          ry = 46 * openFactor;
          lidDrop = side === -1 ? 0.34 : 0.10;
        } else if (state.expression === "exhausted") {
          ry = 40 * openFactor;
          lidDrop = 0.58;
        } else if (state.expression === "glare") {
          ry = 42 * openFactor;
          lidDrop = 0.48;
          lidTilt = -side * 0.18;
        } else if (state.expression === "shocked") {
          rx = 56;
          ry = 62 * openFactor;
          pupilScale = 0.56;
        } else if (state.expression === "panicked") {
          rx = 58;
          ry = 64 * openFactor;
          pupilScale = 0.46;
        } else if (state.expression === "worried") {
          rx = 48;
          ry = 50 * openFactor;
          lidDrop = 0.12;
          lidTilt = side * 0.16;
        } else if (state.expression === "happy") {
          rx = 48;
          ry = 50 * openFactor;
        }

        // Subtle recessed socket shade behind sclera (adds Blender 3D depth!)
        ctx.fillStyle = "rgba(85, 72, 95, 0.10)";
        ctx.beginPath();
        ctx.ellipse(0, 6, rx + 7, ry + 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Clip to eye oval
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.clip();

        // Soft warm-white sclera with gentle top shading gradient
        const scGrad = ctx.createLinearGradient(0, -ry, 0, ry);
        scGrad.addColorStop(0, "#e9e7ec");
        scGrad.addColorStop(0.45, "#ffffff");
        scGrad.addColorStop(1, "#f7f5f2");
        ctx.fillStyle = scGrad;
        ctx.fillRect(-rx - 6, -ry - 6, (rx + 6) * 2, (ry + 6) * 2);

        // Pupil offset (tracks lookX/lookY + expression cues)
        let px = lookX * 0.65;
        let py = lookY * 0.55;
        if (state.expression === "smug" && Math.abs(lookX) < 1) {
          px = 8;
          py = 4;
        } else if (state.expression === "thinking" && Math.abs(lookX) < 1) {
          px = 14;
          py = -14;
        } else if (state.expression === "panicked") {
          px += Math.sin(time * 28) * 3.5;
          py += Math.cos(time * 22) * 2.5;
        }

        const pr = 25 * pupilScale;
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(px, py, pr, pr * 1.04, 0, 0, Math.PI * 2);
        ctx.fill();

        // Primary crisp white catchlight + secondary soft pinpoint
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px - pr * 0.34, py - pr * 0.34, Math.max(4.5, pr * 0.30), 0, Math.PI * 2);
        ctx.fill();
        if (pupilScale > 0.7) {
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          ctx.beginPath();
          ctx.arc(px + pr * 0.28, py + pr * 0.28, Math.max(2.5, pr * 0.13), 0, Math.PI * 2);
          ctx.fill();
        }

        // Upper eyelid skin cut (when half-lidded)
        if (lidDrop > 0.02) {
          const lidY = -ry + lidDrop * (ry * 2);
          ctx.save();
          ctx.rotate(lidTilt);
          ctx.fillStyle = skinColor;
          ctx.fillRect(-rx - 20, -ry - 40, (rx + 20) * 2, lidY + ry + 40);
          // Soft shadow right under eyelid
          const lidShadow = ctx.createLinearGradient(0, lidY, 0, lidY + 18);
          lidShadow.addColorStop(0, "rgba(34, 29, 38, 0.24)");
          lidShadow.addColorStop(1, "rgba(34, 29, 38, 0)");
          ctx.fillStyle = lidShadow;
          ctx.fillRect(-rx - 10, lidY, (rx + 10) * 2, 18);
          ctx.restore();
        }

        ctx.restore(); // end eye clip

        // Crisp lower rim outline (delicate)
        ctx.strokeStyle = "rgba(34, 29, 38, 0.42)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0.08 * Math.PI, 0.92 * Math.PI);
        ctx.stroke();

        // Bold sculpted upper eyelid line (iconic nexalph-logo look!)
        ctx.strokeStyle = ink;
        ctx.lineCap = "round";
        if (lidDrop > 0.05) {
          const lidY = -ry + lidDrop * (ry * 2);
          ctx.save();
          ctx.rotate(lidTilt);
          ctx.lineWidth = 10.5;
          ctx.beginPath();
          ctx.moveTo(-rx - 6, lidY + 2);
          ctx.quadraticCurveTo(0, lidY - 6, rx + 6, lidY + 2);
          ctx.stroke();

          // Subtle upper eyelid crease fold above open eye (just like nexalph-logo right eye!)
          if (state.expression === "smug" && side === 1) {
            ctx.strokeStyle = "rgba(70, 58, 78, 0.35)";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, -8, rx * 0.85, 1.18 * Math.PI, 1.82 * Math.PI);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          ctx.lineWidth = 9.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 1.04 * Math.PI, 1.96 * Math.PI);
          ctx.stroke();
        }
      } else {
        // REFERENCE6 MINIMALIST INK STYLE
        if (state.expression === "smug" || state.expression === "glare" || state.expression === "exhausted") {
          const rx = 38;
          const ry = 34 * openFactor;
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.ellipse(0, 4, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();

          const lidCut = state.expression === "exhausted" ? 8 : state.expression === "glare" ? -2 : 0;
          ctx.fillStyle = skinColor;
          ctx.fillRect(-rx - 8, -ry - 14, (rx + 8) * 2, ry + lidCut + 14);

          ctx.strokeStyle = ink;
          ctx.lineWidth = 10;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-rx - 5, lidCut);
          ctx.lineTo(rx + 5, lidCut + (state.expression === "glare" ? -side * 7 : 0));
          ctx.stroke();
        } else {
          const rx = state.expression === "shocked" || state.expression === "panicked" ? 38 : 28;
          const ry = (state.expression === "shocked" || state.expression === "panicked" ? 46 : 36) * openFactor;
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(-8, -10 * openFactor, 7.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };
    drawEye(-1);
    drawEye(1);

    // 5. EYEBROWS (tapered expressive strokes!)
    const drawBrow = (side: -1 | 1) => {
      const bx = cx + side * eyeSpacing;
      let by = eyeY - 82 - browLift * 28;
      let tilt = 0;
      let arch = -12;

      if (state.expression === "smug") {
        // Signature nexalph-logo asymmetrical eyebrows!
        if (side === -1) {
          by += 4;
          tilt = -0.14;
          arch = 6; // subtle skeptical downward pinch on left brow
        } else {
          by -= 22;
          tilt = 0.16;
          arch = -22; // sleek high arched right brow
        }
      } else if (state.expression === "thinking") {
        if (side === -1) {
          by += 6;
          tilt = -0.12;
          arch = 2;
        } else {
          by -= 28;
          tilt = 0.18;
          arch = -24;
        }
      } else if (state.expression === "glare") {
        by += 18;
        tilt = -side * 0.28;
        arch = 4;
      } else if (state.expression === "worried") {
        by -= 10;
        tilt = side * 0.30;
        arch = -8;
      } else if (state.expression === "shocked") {
        by -= 36;
        arch = -22;
      } else if (state.expression === "panicked") {
        by -= 32;
        tilt = side * 0.26;
        arch = -18;
      } else if (state.expression === "exhausted") {
        by += 14;
        tilt = side * 0.08;
        arch = 2;
      } else if (state.expression === "relieved" || state.expression === "happy") {
        by -= 14;
        arch = -16;
      }

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      ctx.strokeStyle = browInk;
      ctx.lineWidth = 15;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-46, 4);
      ctx.quadraticCurveTo(0, arch, 46, 4);
      ctx.stroke();
      ctx.restore();
    };
    drawBrow(-1);
    drawBrow(1);

    // Cute tiny forehead tension curve between brows on smug / thinking (exact nexalph-logo detail!)
    if (state.expression === "smug" || state.expression === "thinking") {
      ctx.strokeStyle = "rgba(46, 39, 51, 0.55)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 26, eyeY - 98);
      ctx.quadraticCurveTo(cx - 14, eyeY - 82, cx - 22, eyeY - 68);
      ctx.stroke();
    }

    // Animated blue comic sweat drop on temple when panicked!
    if (state.expression === "panicked") {
      const dropY = eyeY - 68 + ((time * 26) % 28);
      const dropX = cx + 215;
      ctx.save();
      ctx.fillStyle = "#6cc8ff";
      ctx.strokeStyle = "#1c4a75";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(dropX, dropY - 24);
      ctx.quadraticCurveTo(dropX + 20, dropY + 8, dropX, dropY + 24);
      ctx.quadraticCurveTo(dropX - 20, dropY + 8, dropX, dropY - 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Drop shine
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(dropX - 5, dropY + 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. MOUTH
    const my = cy + 104;
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = 12;
    ctx.lineCap = "round";

    if (talk > 0.12) {
      // Expressive speaking mouth with dark cavity, pink tongue, and crisp upper teeth!
      const mw = 34 + talk * 26;
      const mh = 16 + talk * 30;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, my, mw, mh, 0, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = "#54212d";
      ctx.fillRect(cx - mw - 4, my - mh - 4, (mw + 4) * 2, (mh + 4) * 2);

      // Pink tongue
      ctx.fillStyle = "#eb7e8e";
      ctx.beginPath();
      ctx.ellipse(cx, my + mh * 0.65, mw * 0.80, mh * 0.64, 0, 0, Math.PI * 2);
      ctx.fill();

      // White upper teeth
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - mw * 0.72, my - mh, mw * 1.44, mh * 0.42);
      ctx.restore();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(cx, my, mw, mh, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (state.expression === "smug") {
      // Signature asymmetrical confident smirk with tiny cheek dimple hook (exact nexalph-logo!)
      ctx.beginPath();
      ctx.moveTo(cx - 46, my + 8);
      ctx.quadraticCurveTo(cx + 16, my + 16, cx + 62, my - 18);
      ctx.stroke();
      // Cute cheek dimple tick
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(cx + 52, my - 26);
      ctx.quadraticCurveTo(cx + 68, my - 18, cx + 64, my - 6);
      ctx.stroke();
    } else if (state.expression === "happy") {
      // Cheerful open D-smile!
      const mw = 54;
      const mh = 34;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - mw, my - 10);
      ctx.quadraticCurveTo(cx, my - 4, cx + mw, my - 10);
      ctx.quadraticCurveTo(cx + mw * 0.8, my + mh, cx, my + mh);
      ctx.quadraticCurveTo(cx - mw * 0.8, my + mh, cx - mw, my - 10);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "#54212d";
      ctx.fillRect(cx - mw - 6, my - 20, mw * 2 + 12, mh + 32);
      ctx.fillStyle = "#eb7e8e";
      ctx.beginPath();
      ctx.ellipse(cx, my + mh * 0.75, mw * 0.65, mh * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - mw * 0.8, my - 12, mw * 1.6, 14);
      ctx.restore();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.moveTo(cx - mw, my - 10);
      ctx.quadraticCurveTo(cx, my - 4, cx + mw, my - 10);
      ctx.quadraticCurveTo(cx + mw * 0.8, my + mh, cx, my + mh);
      ctx.quadraticCurveTo(cx - mw * 0.8, my + mh, cx - mw, my - 10);
      ctx.closePath();
      ctx.stroke();
    } else if (state.expression === "relieved") {
      ctx.beginPath();
      ctx.moveTo(cx - 42, my - 2);
      ctx.quadraticCurveTo(cx, my + 24, cx + 42, my - 2);
      ctx.stroke();
    } else if (state.expression === "thinking") {
      // Subtle wavy hmm mouth shifted slightly right
      ctx.beginPath();
      ctx.moveTo(cx - 26, my + 6);
      ctx.quadraticCurveTo(cx, my - 4, cx + 32, my + 4);
      ctx.stroke();
    } else if (state.expression === "exhausted") {
      // Deadpan flat line
      ctx.beginPath();
      ctx.moveTo(cx - 38, my + 8);
      ctx.lineTo(cx + 38, my + 6);
      ctx.stroke();
    } else if (state.expression === "worried" || state.expression === "glare") {
      ctx.beginPath();
      ctx.arc(cx, my + 34, 38, 1.2 * Math.PI, 1.8 * Math.PI);
      ctx.stroke();
    } else if (state.expression === "shocked") {
      // Open shocked O-mouth with dark interior
      ctx.save();
      ctx.fillStyle = "#4d1f2a";
      ctx.beginPath();
      ctx.ellipse(cx, my + 8, 26, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.restore();
    } else if (state.expression === "panicked") {
      // Wavy frantic open panic mouth
      ctx.save();
      ctx.fillStyle = "#4d1f2a";
      ctx.beginPath();
      ctx.ellipse(cx, my + 12, 46, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 10;
      ctx.stroke();
      // Upper teeth flash
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 28, my - 16, 56, 11);
      ctx.restore();
    } else {
      // Friendly warm neutral smile
      ctx.beginPath();
      ctx.moveTo(cx - 34, my + 2);
      ctx.quadraticCurveTo(cx, my + 16, cx + 34, my + 2);
      ctx.stroke();
    }

    texture.needsUpdate = true;
  };

  update({ expression: "smug", eyeStyle: "sclera" });

  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  };
}
