import * as THREE from "three";

/**
 * Procedural PBR Micro-Textures & Stylized Blender-Clay Materials
 * for Nexalph Studio Master Character (v2).
 *
 * Combines the warm tactile porcelain/fleece finish of nexalph-logo.png
 * with the delicate dark-plum Freestyle outline of reference6.mp4.
 */

let cachedFleeceBump: THREE.CanvasTexture | null = null;
let cachedClayBump: THREE.CanvasTexture | null = null;
let cachedZipperTex: THREE.CanvasTexture | null = null;

function makeSeededRand(seedInit: number) {
  let seed = seedInit;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Soft woven cotton-fleece bump map (512x512) so the royal-blue hoodie looks
 * like real sculpted fabric/clay under cinema lighting instead of flat plastic.
 */
export function getFleeceBumpTexture(): THREE.CanvasTexture {
  if (cachedFleeceBump) return cachedFleeceBump;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  const rand = makeSeededRand(4021);
  // Subtle diagonal twill weave
  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 3) {
      const weave = ((x + y) % 6 === 0) ? 14 : -8;
      const noise = (rand() - 0.5) * 28;
      const v = Math.max(0, Math.min(255, Math.round(128 + weave + noise)));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 3, 3);
    }
  }
  // Soft larger organic fabric fold mottle
  for (let i = 0; i < 120; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 10 + rand() * 26;
    const bright = rand() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.035)";
    ctx.fillStyle = bright;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  cachedFleeceBump = tex;
  return tex;
}

/**
 * Ultra-fine porcelain/matte clay speckle bump map (512x512) matching
 * the delicate studio clay finish on the Nexalph sphere head.
 */
export function getPorcelainBumpTexture(): THREE.CanvasTexture {
  if (cachedClayBump) return cachedClayBump;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  const rand = makeSeededRand(9187);
  for (let i = 0; i < 6000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.round(112 + rand() * 32);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  cachedClayBump = tex;
  return tex;
}

/**
 * Crisp interlocking white/silver hoodie zipper track texture (128x512).
 */
export function getZipperTexture(): THREE.CanvasTexture {
  if (cachedZipperTex) return cachedZipperTex;
  const w = 128;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // White woven zipper tape
  ctx.fillStyle = "#f1f3f8";
  ctx.fillRect(0, 0, w, h);

  // Subtle side stitching shadows
  ctx.fillStyle = "rgba(35, 50, 80, 0.14)";
  ctx.fillRect(0, 0, 12, h);
  ctx.fillRect(w - 12, 0, 12, h);

  // Center seam shadow
  ctx.fillStyle = "#b7c0d0";
  ctx.fillRect(w * 0.44, 0, w * 0.12, h);

  // Interlocking zipper teeth
  const toothCount = 34;
  const step = h / toothCount;
  for (let i = 0; i < toothCount; i++) {
    const y = i * step;
    // Left tooth
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(w * 0.25, y + 2, w * 0.28, step * 0.48);
    ctx.fillStyle = "#cad2e0";
    ctx.fillRect(w * 0.25, y + 2 + step * 0.42, w * 0.28, step * 0.14);

    // Right staggered tooth
    ctx.fillStyle = "#f7f9fc";
    ctx.fillRect(w * 0.47, y + step * 0.5 + 2, w * 0.28, step * 0.48);
    ctx.fillStyle = "#c0c9d9";
    ctx.fillRect(w * 0.47, y + step * 0.5 + 2 + step * 0.42, w * 0.28, step * 0.14);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedZipperTex = tex;
  return tex;
}

/**
 * Tactile cloth/fleece MeshPhysicalMaterial with subtle velvet sheen & micro-bump.
 */
export function fleeceMat(color: THREE.ColorRepresentation): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.84,
    metalness: 0.0,
    sheen: 0.35,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color("#9bc2ff"),
    bumpMap: getFleeceBumpTexture(),
    bumpScale: 0.0055,
  });
}

/**
 * Warm matte porcelain/clay material with soft subsurface-like sheen.
 */
export function porcelainMat(
  color: THREE.ColorRepresentation,
  opts?: { map?: THREE.Texture; roughness?: number }
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    map: opts?.map,
    roughness: opts?.roughness ?? 0.56,
    metalness: 0.01,
    sheen: 0.18,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color("#fff5eb"),
    bumpMap: getPorcelainBumpTexture(),
    bumpScale: 0.0018,
  });
}

/**
 * Brushed metal for gold drawstring aglets, grommets, and zipper slider pull.
 */
export function metalDetailMat(
  color: THREE.ColorRepresentation,
  roughness = 0.26
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.82,
  });
}

/**
 * Dynamic controllable Freestyle/inverted-hull outline material.
 * Exposes `uOutlineWidth` on `userData.uniforms` so the Hero Lab can dial
 * outlines live from 0.0 (Pure Blender) -> 1.0 (Freestyle) -> 2.0 (2.5D Comic)!
 */
export function createDynamicOutlineMat(
  baseThickness = 0.0042,
  color = 0x1e1726
): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
  });
  const uniforms = {
    uOutlineWidth: { value: baseThickness },
  };
  mat.userData.baseThickness = baseThickness;
  mat.userData.uniforms = uniforms;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uOutlineWidth = uniforms.uOutlineWidth;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uOutlineWidth;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntransformed += normalize(normal) * uOutlineWidth;"
      );
  };
  mat.customProgramCacheKey = () => `nexalph-dyn-outline-${color}`;
  return mat;
}

/**
 * Helper to create a shadow-casting mesh with an optional controllable outline hull.
 * Registers any outline mesh into `outlineRegistry` so we can toggle/scale globally.
 */
export function makeOutlinedPart(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  outlineRegistry: THREE.Mesh[],
  opts?: {
    outline?: number;
    outlineColor?: number;
    castShadow?: boolean;
    receiveShadow?: boolean;
  }
): THREE.Group {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = opts?.castShadow ?? true;
  mesh.receiveShadow = opts?.receiveShadow ?? true;
  group.add(mesh);

  const outline = opts?.outline ?? 0;
  if (outline > 0) {
    const outMat = createDynamicOutlineMat(outline, opts?.outlineColor ?? 0x1e1726);
    const hull = new THREE.Mesh(geometry, outMat);
    hull.castShadow = false;
    hull.receiveShadow = false;
    group.add(hull);
    outlineRegistry.push(hull);
  }
  return group;
}
