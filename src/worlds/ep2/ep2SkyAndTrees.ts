import * as THREE from "three";
import { porcelainMat } from "../../engine/heroMaterials";
import { clayMat, createStylizedMesh } from "../../engine/materials";

export type SkyPreset = "daylight" | "overcast" | "sunset" | "night";

export interface PixarSkyRig {
  group: THREE.Group;
  clouds: THREE.Group[];
  setSkyPreset: (preset: SkyPreset) => void;
  update: (t: number) => void;
}

/**
 * Custom Pixar-style 3D Gradient Sky Dome + Sculpted Puffy Clay Clouds.
 * Matches our matte 3D clay/Freestyle aesthetic so outdoor sets NEVER sit in an empty flat void!
 */
export function buildPixarSkyAndClouds(): PixarSkyRig {
  const group = new THREE.Group();

  const skyUniforms = {
    uTopColor: { value: new THREE.Color("#5b9be6") },
    uMidColor: { value: new THREE.Color("#9cc9f5") },
    uHorizonColor: { value: new THREE.Color("#e8f2fc") },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.22, 0.85, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(78, 32, 20), skyMat);
  group.add(dome);

  // Sculpted 3D Puffy Clay Clouds (multi-lobed organic clouds matching 3D style!)
  const cloudMat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.92,
    metalness: 0.0,
    emissive: "#dbeafe",
    emissiveIntensity: 0.14,
  });

  const makeCloud = (scale = 1.0): THREE.Group => {
    const cg = new THREE.Group();
    const puffs: Array<[number, number, number, number]> = [
      [-1.35, -0.15, 0.0, 0.82],
      [-0.55, 0.28, 0.15, 1.12],
      [0.35, 0.42, -0.05, 1.24],
      [1.22, 0.08, 0.10, 0.96],
      [1.92, -0.18, -0.05, 0.68],
      [-0.10, -0.22, 0.42, 0.78],
      [0.75, -0.20, -0.38, 0.82],
    ];
    for (const [px, py, pz, r] of puffs) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), cloudMat);
      m.position.set(px, py, pz);
      m.scale.set(1.1, 0.76, 0.88);
      cg.add(m);
    }
    cg.scale.setScalar(scale);
    return cg;
  };

  const cloudConfigs: Array<[number, number, number, number]> = [
    [-22, 14.5, -28, 1.55],
    [-6, 16.5, -34, 1.85],
    [11, 13.8, -26, 1.45],
    [25, 16.0, -32, 1.75],
    [-16, 12.2, -19, 1.10],
    [18, 12.8, -20, 1.15],
  ];
  const clouds: THREE.Group[] = [];
  for (const [cx, cy, cz, sc] of cloudConfigs) {
    const c = makeCloud(sc);
    c.position.set(cx, cy, cz);
    c.userData.baseX = cx;
    group.add(c);
    clouds.push(c);
  }

  const setSkyPreset = (preset: SkyPreset) => {
    if (preset === "daylight") {
      skyUniforms.uTopColor.value.set("#4a8ee2");
      skyUniforms.uMidColor.value.set("#8ec2f5");
      skyUniforms.uHorizonColor.value.set("#e7f2fc");
      cloudMat.color.set("#ffffff");
      cloudMat.emissive.set("#dbeafe");
      cloudMat.emissiveIntensity = 0.18;
      clouds.forEach((c) => (c.visible = true));
    } else if (preset === "overcast") {
      skyUniforms.uTopColor.value.set("#6b7c96");
      skyUniforms.uMidColor.value.set("#99a7bd");
      skyUniforms.uHorizonColor.value.set("#cfd8e6");
      cloudMat.color.set("#dde3ec");
      cloudMat.emissive.set("#94a3b8");
      cloudMat.emissiveIntensity = 0.08;
      clouds.forEach((c) => (c.visible = true));
    } else if (preset === "sunset") {
      skyUniforms.uTopColor.value.set("#4f4678");
      skyUniforms.uMidColor.value.set("#d47a6a");
      skyUniforms.uHorizonColor.value.set("#ffca8a");
      cloudMat.color.set("#ffe4cc");
      cloudMat.emissive.set("#f97316");
      cloudMat.emissiveIntensity = 0.22;
      clouds.forEach((c) => (c.visible = true));
    } else {
      skyUniforms.uTopColor.value.set("#0a0d1f");
      skyUniforms.uMidColor.value.set("#171c3a");
      skyUniforms.uHorizonColor.value.set("#28274d");
      cloudMat.color.set("#363b5e");
      cloudMat.emissive.set("#1e2342");
      cloudMat.emissiveIntensity = 0.06;
      clouds.forEach((c) => (c.visible = true));
    }
  };

  setSkyPreset("daylight");

  const update = (t: number) => {
    clouds.forEach((c, idx) => {
      const base = (c.userData.baseX as number) ?? 0;
      const speed = 0.28 + (idx % 3) * 0.08;
      c.position.x = ((base + t * speed + 38) % 76) - 38;
    });
  };

  return { group, clouds, setSkyPreset, update };
}

/**
 * Organic Multi-Canopy Stylized Pixar Tree (NO single lollipop sphere!):
 * - Tapered bark trunk splitting into 3 angled branches
 * - 9 layered foliage clusters in 3 rich shades of sunlit/mid/deep green
 * - Concrete sidewalk planter ring & dark soil bed at base
 */
export function buildStylizedTree(opts?: { scale?: number; planter?: boolean }): THREE.Group {
  const tree = new THREE.Group();
  const sc = opts?.scale ?? 1.0;

  // Optional urban sidewalk planter curb & soil
  if (opts?.planter ?? true) {
    const curb = createStylizedMesh(
      new THREE.BoxGeometry(1.18, 0.16, 1.18),
      clayMat("#9ea5b3", { roughness: 0.85 }),
      { outline: 0.004 }
    );
    curb.position.y = 0.08;
    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.12, 0.96),
      clayMat("#543d2c", { roughness: 0.95 })
    );
    soil.position.y = 0.11;
    tree.add(curb, soil);
  }

  const barkMat = clayMat("#6e4c36", { roughness: 0.88 });
  // Main slightly tapered trunk
  const trunk = createStylizedMesh(
    new THREE.CylinderGeometry(0.13, 0.21, 1.65, 12),
    barkMat,
    { outline: 0.005 }
  );
  trunk.position.y = 0.88;
  tree.add(trunk);

  // Three angled organic branches emerging from upper trunk!
  const branches: Array<[number, number, number, number, number]> = [
    [-0.22, 1.72, 0.08, 0.42, 0.15],
    [0.24, 1.78, -0.06, -0.44, -0.14],
    [0.02, 1.85, 0.18, 0.06, 0.36],
  ];
  for (const [bx, by, bz, rz, rx] of branches) {
    const br = createStylizedMesh(
      new THREE.CylinderGeometry(0.06, 0.10, 0.72, 10),
      barkMat,
      { outline: 0.004 }
    );
    br.position.set(bx, by, bz);
    br.rotation.set(rx, 0, rz);
    tree.add(br);
  }

  // 9 layered asymmetrical foliage clusters in 3 rich Pixar green tones!
  const leafLight = porcelainMat("#6eb85e", { roughness: 0.78 });
  const leafMid = porcelainMat("#4f994a", { roughness: 0.82 });
  const leafDeep = porcelainMat("#3a7a3e", { roughness: 0.86 });

  const clusters: Array<[number, number, number, number, THREE.Material]> = [
    [0.0, 2.55, 0.0, 0.74, leafMid],
    [-0.58, 2.22, 0.22, 0.56, leafDeep],
    [0.62, 2.28, -0.12, 0.58, leafMid],
    [0.12, 2.98, -0.08, 0.54, leafLight],
    [-0.42, 2.68, -0.28, 0.50, leafLight],
    [0.45, 2.70, 0.28, 0.52, leafLight],
    [-0.12, 2.18, 0.52, 0.48, leafMid],
    [0.18, 2.15, -0.50, 0.48, leafDeep],
    [-0.26, 2.86, 0.24, 0.42, leafLight],
  ];

  for (const [lx, ly, lz, r, mat] of clusters) {
    const puff = createStylizedMesh(new THREE.SphereGeometry(r, 16, 12), mat, { outline: 0.005 });
    puff.position.set(lx, ly, lz);
    puff.scale.set(1.08, 0.90, 1.04);
    tree.add(puff);
  }

  tree.scale.setScalar(sc);
  return tree;
}
