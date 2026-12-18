import * as THREE from "three";

/**
 * Shared Procedural Canvas Textures for Nexalph Studio — Episode 2 Movie Sets.
 * Every surface gets warm matte Pixar/Blender-style tactile detail with zero external downloads.
 */

function makeRand(seedInit: number) {
  let s = seedInit;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createHardwoodTexture(
  base = "#b88256",
  grain = "#9a6840",
  seam = "#6e4729"
): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  const rand = makeRand(204);
  const plankH = 64;
  for (let row = 0; row < size / plankH; row++) {
    const y = row * plankH;
    // Slight per-plank warm tone shift
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,235,205,0.06)" : "rgba(60,30,10,0.06)";
    ctx.fillRect(0, y, size, plankH);

    // Fine wood grain lines
    ctx.fillStyle = grain;
    for (let i = 0; i < 12; i++) {
      ctx.globalAlpha = 0.08 + rand() * 0.14;
      ctx.fillRect(0, y + rand() * plankH, size, 1.5 + rand() * 3.5);
    }
    ctx.globalAlpha = 1;

    // Horizontal plank seam
    ctx.fillStyle = seam;
    ctx.fillRect(0, y, size, 2);

    // Vertical staggered joint
    const jx = ((row * 193 + 80) % (size - 80)) + 40;
    ctx.fillRect(jx, y, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBrickTexture(
  base = "#b56958",
  mortar = "#dfd6cc"
): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, size, size);

  const rand = makeRand(812);
  const bh = 32;
  const bw = 64;
  for (let r = 0; r < size / bh; r++) {
    const offset = (r % 2) * (bw / 2);
    for (let col = -1; col <= size / bw; col++) {
      const x = col * bw + offset;
      const y = r * bh;
      ctx.fillStyle = base;
      ctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.09)";
      ctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRoadTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#393d4a";
  ctx.fillRect(0, 0, w, h);

  const rand = makeRand(991);
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.08)";
    ctx.fillRect(rand() * w, rand() * h, 3, 3);
  }

  // Double dashed yellow center lines
  ctx.fillStyle = "#eab308";
  for (let x = 16; x < w; x += 96) {
    ctx.fillRect(x, h * 0.5 - 8, 56, 16);
  }
  // Crisp white curb edge lines
  ctx.fillStyle = "rgba(240,244,250,0.65)";
  ctx.fillRect(0, 18, w, 8);
  ctx.fillRect(0, h - 26, w, 8);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWallCalendarTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#fbf7ee";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#d94848";
  ctx.fillRect(0, 0, w, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 54px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("OCTOBER", w / 2, 84);

  // Calendar grid
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 3;
  const gx = 28;
  const gy = 160;
  const cw = (w - 56) / 7;
  const ch = 84;
  let day = 1;
  for (let r = 0; r < 5; r++) {
    for (let col = 0; col < 7; col++) {
      const x = gx + col * cw;
      const y = gy + r * ch;
      ctx.strokeRect(x, y, cw, ch);
      if (day <= 31) {
        ctx.fillStyle = "#334155";
        ctx.font = "bold 22px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(String(day), x + 8, y + 26);

        // Bright red hand-drawn birthday circles!
        if (day === 7 || day === 19 || day === 26) {
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.ellipse(x + cw / 2, y + ch / 2 + 4, cw * 0.42, ch * 0.36, -0.1, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#dc2626";
          ctx.font = "bold 13px 'Segoe UI', Arial, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(day === 7 ? "B-DAY!" : day === 19 ? "MOM!" : "RENT!", x + cw / 2, y + ch - 12);
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 3;
        }
        day++;
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTvStaticTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 288;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;

  const rand = makeRand(555);
  for (let y = 0; y < h; y += 6) {
    for (let x = 0; x < w; x += 6) {
      const v = Math.floor(35 + rand() * 145);
      ctx.fillStyle = `rgb(${v},${v + 6},${v + 18})`;
      ctx.fillRect(x, y, 6, 6);
    }
  }
  ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
  ctx.beginPath();
  ctx.roundRect(110, 96, 292, 96, 16);
  ctx.fill();
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("NO SIGNAL", w / 2, 158);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignTexture(
  title: string,
  subtitle: string,
  opts?: { bg?: string; fg?: string; accent?: string; border?: string }
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = opts?.bg ?? "#ffffff";
  ctx.fillRect(0, 0, w, h);

  if (opts?.border) {
    ctx.strokeStyle = opts.border;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
  }

  ctx.fillStyle = opts?.fg ?? "#1e293b";
  ctx.font = "900 58px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, w / 2, subtitle ? 114 : 148);

  if (subtitle) {
    ctx.fillStyle = opts?.accent ?? "#ef4444";
    ctx.font = "bold 36px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(subtitle, w / 2, 186);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
