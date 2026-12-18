import * as THREE from "three";

/**
 * Soft matte 3D clay/porcelain PBR material matching reference6.mp4's warm
 * tactile 3D look (NOT flat 2D, NOT shiny plastic).
 */
export function clayMat(
  color: THREE.ColorRepresentation,
  opts?: {
    roughness?: number;
    metalness?: number;
    map?: THREE.Texture;
    emissive?: THREE.ColorRepresentation;
    emissiveIntensity?: number;
    transparent?: boolean;
    opacity?: number;
    side?: THREE.Side;
  }
): THREE.MeshStandardMaterial {
  const params: THREE.MeshStandardMaterialParameters = {
    color,
    roughness: opts?.roughness ?? 0.72,
    metalness: opts?.metalness ?? 0.02,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1,
    side: opts?.side ?? THREE.FrontSide,
  };
  if (opts?.map) params.map = opts.map;
  if (opts?.emissive) {
    params.emissive = new THREE.Color(opts.emissive);
    params.emissiveIntensity = opts?.emissiveIntensity ?? 1.0;
  }
  return new THREE.MeshStandardMaterial(params);
}

/**
 * Ultra-fine, soft dark-plum silhouette outline (~1px feel, matching reference6.mp4's
 * delicate 3D clay rims without looking like heavy comic ink).
 */
export function makeSubtleOutlineMat(thickness = 0.0045, color = 0x2c2236): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uOutlineWidth = { value: thickness };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uOutlineWidth;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normalize(normal) * uOutlineWidth;");
  };
  mat.customProgramCacheKey = () => `whatif-outline-${thickness.toFixed(4)}-${color}`;
  return mat;
}

export function createStylizedMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  opts?: {
    outline?: number;
    castShadow?: boolean;
    receiveShadow?: boolean;
  }
): THREE.Group {
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = opts?.castShadow ?? true;
  mesh.receiveShadow = opts?.receiveShadow ?? true;
  g.add(mesh);

  const outline = opts?.outline ?? 0;
  if (outline > 0) {
    const hull = new THREE.Mesh(geometry, makeSubtleOutlineMat(outline));
    hull.castShadow = false;
    hull.receiveShadow = false;
    g.add(hull);
  }
  return g;
}

/**
 * Procedural classroom whiteboard texture (red curve graph, green right triangle, "Nov 7")
 * directly inspired by reference6.mp4!
 */
export function createWhiteboardTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#f4f3f6";
  ctx.fillRect(0, 0, w, h);

  // Date top-right
  ctx.fillStyle = "#8a8594";
  ctx.font = "28px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Nov 7", 790, 56);

  // Coordinate axes (left side)
  ctx.strokeStyle = "#8f8a99";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(95, 100);
  ctx.lineTo(95, 420);
  ctx.lineTo(540, 420);
  ctx.stroke();

  // Red growth curve + data dots
  ctx.strokeStyle = "#d9534f";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(105, 408);
  ctx.quadraticCurveTo(210, 185, 510, 145);
  ctx.stroke();

  const dots: Array<[number, number]> = [
    [155, 310], [235, 225], [340, 175], [470, 150],
  ];
  ctx.fillStyle = "#d9534f";
  for (const [dx, dy] of dots) {
    ctx.beginPath();
    ctx.arc(dx, dy, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Green right triangle (right side)
  ctx.strokeStyle = "#5cb85c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(645, 395);
  ctx.lineTo(645, 195);
  ctx.lineTo(865, 395);
  ctx.closePath();
  ctx.stroke();

  // Right angle marker
  ctx.strokeRect(645, 370, 25, 25);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Warm blonde/honey classroom wood grain texture for desks, chairs & floorboards.
 */
export function createWarmWoodTexture(baseHex = "#d8a373", grainHex = "#c28b5b"): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  let seed = 771;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  ctx.fillStyle = grainHex;
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.08 + rand() * 0.14;
    ctx.fillRect(0, rand() * size, size, 2 + rand() * 7);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Warm cork bulletin board texture with pinned pastel sticky notes.
 */
export function createCorkboardTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#c98b55";
  ctx.fillRect(0, 0, w, h);

  // Subtle cork speckle
  let seed = 303;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(150,90,42,0.18)" : "rgba(235,180,120,0.15)";
    ctx.fillRect(rand() * w, rand() * h, 5, 5);
  }

  // Pinned notes
  const notes: Array<[number, number, number, number, string]> = [
    [90, 90, 120, 150, "#f5f2e6"],
    [250, 120, 105, 110, "#fff0a6"],
    [410, 75, 140, 175, "#e6f2ff"],
    [600, 130, 115, 135, "#ffe4e1"],
    [760, 85, 130, 155, "#f5f2e6"],
    [280, 270, 125, 120, "#e8f8e8"],
  ];
  for (const [x, y, nw, nh, col] of notes) {
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(x + 5, y + 6, nw, nh);
    ctx.fillStyle = col;
    ctx.fillRect(x, y, nw, nh);
    ctx.fillStyle = "#d9534f";
    ctx.beginPath();
    ctx.arc(x + nw / 2, y + 14, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
