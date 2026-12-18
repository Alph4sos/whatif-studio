import * as THREE from "three";

export type FaceExpression = "neutral" | "smug" | "worried" | "shocked" | "glare" | "happy";

export interface FaceState {
  expression: FaceExpression;
  blink?: number;       // 0 = open, 1 = closed
  talk?: number;        // 0 = closed, 1 = open speaking
  eyebrowLift?: number; // -1..+1
  lookX?: number;       // -1..+1
  lookY?: number;       // -1..+1
}

export interface FaceRig {
  texture: THREE.CanvasTexture;
  update: (state: FaceState) => void;
}

/**
 * Dynamic 2D animated face rig drawn onto a CanvasTexture mapped cleanly
 * onto the front of a smooth 3D sphere head (matches reference6.mp4!).
 */
export function createFaceRig(opts: {
  skinColor: string;
  mustacheColor?: string;
  blush?: boolean;
}): FaceRig {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const update = (state: FaceState) => {
    const blink = Math.max(0, Math.min(1, state.blink ?? 0));
    const talk = Math.max(0, Math.min(1, state.talk ?? 0));
    const browLift = state.eyebrowLift ?? 0;
    const lookX = (state.lookX ?? 0) * 14;
    const lookY = (state.lookY ?? 0) * 10;

    // Fill entire sphere UV with skin color
    ctx.fillStyle = opts.skinColor;
    ctx.fillRect(0, 0, width, height);

    // On Three.js SphereGeometry rotated y = -Math.PI/2, the front (+Z) sits at u = 0.5 (x = 512), v = 0.5 (y = 256)
    const cx = width * 0.5 + lookX;
    const cy = height * 0.5 + lookY;

    // Soft warm cheek blush if enabled
    if (opts.blush) {
      ctx.fillStyle = "rgba(235, 130, 115, 0.22)";
      ctx.beginPath();
      ctx.ellipse(cx - 72, cy + 28, 22, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 72, cy + 28, 22, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const eyeSpacing = 54;
    const eyeY = cy - 4;
    const ink = "#221d26";

    // --- EYES ---
    const drawEye = (side: -1 | 1) => {
      const ex = cx + side * eyeSpacing;
      const openFactor = 1 - blink;

      ctx.save();
      ctx.translate(ex, eyeY);

      if (openFactor < 0.15) {
        // Closed blink curve
        ctx.strokeStyle = ink;
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 2, 15, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else if (state.expression === "smug" || state.expression === "glare") {
        // Half-lidded expressive eye (iconic reference6 look!)
        const rx = 18;
        const ry = 16 * openFactor;
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cut top eyelid flat with skin color
        ctx.fillStyle = opts.skinColor;
        const lidCut = state.expression === "glare" ? -3 : -1;
        ctx.fillRect(-rx - 4, -ry - 6, (rx + 4) * 2, ry + lidCut + 6);

        // Crisp eyelid line
        ctx.strokeStyle = ink;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-rx - 2, lidCut);
        ctx.lineTo(rx + 2, lidCut + (state.expression === "glare" ? -side * 3 : 0));
        ctx.stroke();
      } else {
        // Rounded expressive oval eye
        const rx = state.expression === "shocked" ? 18 : 13;
        const ry = (state.expression === "shocked" ? 22 : 16) * openFactor;
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tiny bright catchlight dot
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-4, -5 * openFactor, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    drawEye(-1);
    drawEye(1);

    // --- EYEBROWS ---
    const drawBrow = (side: -1 | 1) => {
      const bx = cx + side * eyeSpacing;
      let by = eyeY - 36 - browLift * 14;
      let tilt = 0;

      if (state.expression === "smug") {
        // One raised eyebrow, one relaxed!
        if (side === -1) {
          by -= 12;
          tilt = -0.18;
        } else {
          by += 4;
          tilt = 0.08;
        }
      } else if (state.expression === "glare") {
        by += 10;
        tilt = -side * 0.25;
      } else if (state.expression === "worried") {
        by -= 4;
        tilt = side * 0.26;
      } else if (state.expression === "shocked") {
        by -= 16;
      }

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      ctx.strokeStyle = "#4b434f";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-18, 2);
      ctx.quadraticCurveTo(0, -5, 18, 2);
      ctx.stroke();
      ctx.restore();
    };
    drawBrow(-1);
    drawBrow(1);

    // --- MUSTACHE (optional for teacher) ---
    if (opts.mustacheColor) {
      ctx.fillStyle = opts.mustacheColor;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 32, 26, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // --- MOUTH ---
    const my = cy + (opts.mustacheColor ? 52 : 46);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";

    if (talk > 0.12) {
      // Expressive speaking mouth with cute pink tongue & tiny white upper teeth (matches reference6!)
      const mw = 15 + talk * 11;
      const mh = 7 + talk * 13;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, my, mw, mh, 0, 0, Math.PI * 2);
      ctx.clip();

      // Dark mouth interior
      ctx.fillStyle = "#5c2732";
      ctx.fillRect(cx - mw - 2, my - mh - 2, (mw + 2) * 2, (mh + 2) * 2);

      // Cute pink tongue at bottom
      ctx.fillStyle = "#e68592";
      ctx.beginPath();
      ctx.ellipse(cx, my + mh * 0.65, mw * 0.78, mh * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny white upper teeth strip
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - mw * 0.7, my - mh, mw * 1.4, mh * 0.42);
      ctx.restore();

      // Crisp mouth outline
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(cx, my, mw, mh, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (state.expression === "smug" || state.expression === "happy") {
      ctx.beginPath();
      ctx.arc(cx + 4, my - 8, 18, 0.15 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    } else if (state.expression === "glare" || state.expression === "worried") {
      ctx.beginPath();
      ctx.arc(cx, my + 14, 16, 1.2 * Math.PI, 1.8 * Math.PI);
      ctx.stroke();
    } else if (state.expression === "shocked") {
      ctx.beginPath();
      ctx.ellipse(cx, my, 11, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - 14, my);
      ctx.quadraticCurveTo(cx, my + 4, cx + 14, my);
      ctx.stroke();
    }

    texture.needsUpdate = true;
  };

  update({ expression: "neutral" });
  return { texture, update };
}
