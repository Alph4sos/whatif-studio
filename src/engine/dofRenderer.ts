import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

export interface DoFConfig {
  enabled: boolean;
  /** Distance from camera to sharp focal plane (world units) */
  focus: number;
  /** Larger = stronger background/foreground blur (typical close-up: 0.0024 - 0.0036) */
  aperture: number;
  /** Maximum blur radius cap (typical: 0.011 - 0.016) */
  maxblur?: number;
}

/**
 * Custom sRGB Cinematic Color-Grade & Filmic Vignette Pass:
 * Gives the exact warm-vs-cool-plum mood, subtle contrast curve, and soft dark corner
 * vignette seen in reference6.mp4 so whites stay creamy and never look overly bright.
 */
const CinematicGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignetteStrength: { value: 0.34 },
    uContrast: { value: 0.16 },
    uWarmth: { value: 0.035 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uVignetteStrength;
    uniform float uContrast;
    uniform float uWarmth;
    varying vec2 vUv;

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;

      // Gentle filmic S-curve + slight richness darkening so whites aren't harsh
      col = pow(max(col, vec3(0.0)), vec3(1.06));
      vec3 scurve = col * col * (3.0 - 2.0 * col);
      col = mix(col, scurve, uContrast);

      // Subtle split-tone: warm golden midtones/highlights, cool plum-violet shadows
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 shadowTint = vec3(0.035, 0.012, 0.055) * (1.0 - lum) * (1.0 - lum);
      vec3 highlightTint = vec3(uWarmth, uWarmth * 0.52, -uWarmth * 0.35) * lum;
      col = col + highlightTint - shadowTint * 0.45 + vec3(0.012, 0.004, 0.022) * (1.0 - lum);

      // Soft cinematic corner vignette ("tiny dark cinematic effect")
      vec2 centered = (vUv - 0.5) * vec2(1.18, 1.0);
      float dist = length(centered);
      float vig = 1.0 - smoothstep(0.38, 0.96, dist) * uVignetteStrength;
      col *= vig;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), tex.a);
    }
  `,
};

/**
 * Reusable Cinematic Renderer for What-If Studio (v2):
 * - Unified EffectComposer pipeline on EVERY shot (wide & close-up share identical grade!):
 *     RenderPass -> BokehPass (dynamic per-shot DoF) -> UnrealBloomPass (soft fairy-light glow)
 *     -> OutputPass (ACES Filmic tone mapping) -> CinematicGradePass (split-tone + filmic vignette)
 */
export class WhatIfRenderer {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly envRT: THREE.WebGLRenderTarget;
  private width: number;
  private height: number;
  private composer: EffectComposer | null = null;
  private renderPass: RenderPass | null = null;
  private bokehPass: BokehPass | null = null;
  private bloomPass: UnrealBloomPass | null = null;

  constructor(canvas: HTMLCanvasElement, width: number, height: number) {
    this.width = width;
    this.height = height;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.88; // richer, darker cinematic exposure (never blown-out white)
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
  }

  public attachEnvironment(scene: THREE.Scene, intensity = 0.24) {
    scene.environment = this.envRT.texture;
    scene.environmentIntensity = intensity;
  }

  private ensureComposer(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    if (this.composer && this.renderPass && this.bokehPass) {
      this.renderPass.scene = scene;
      this.renderPass.camera = camera;
      this.bokehPass.scene = scene;
      this.bokehPass.camera = camera;
      return;
    }

    const composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(scene, camera);
    const bokehPass = new BokehPass(scene, camera, {
      focus: 2.5,
      aperture: 0.0,
      maxblur: 0.013,
    });

    // Subtle dreamy bloom ONLY on true emissive lights (never blows out matte porcelain skin!)
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      0.16, // delicate cinema halation
      0.48, // radius
      0.98  // high threshold so sunlit/lit surfaces stay crisp
    );

    const outputPass = new OutputPass();
    const gradePass = new ShaderPass(CinematicGradeShader);

    composer.addPass(renderPass);
    composer.addPass(bokehPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);
    composer.addPass(gradePass);

    this.composer = composer;
    this.renderPass = renderPass;
    this.bokehPass = bokehPass;
    this.bloomPass = bloomPass;
  }

  public setExposure(exposure: number) {
    this.renderer.toneMappingExposure = exposure;
  }

  public resize(width: number, height: number, pixelRatio = 1) {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(w, h, false);
    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.setSize(w, h);
    }
  }

  public render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, dof?: DoFConfig) {
    this.ensureComposer(scene, camera);
    const useDof = Boolean(dof && dof.enabled && dof.aperture > 0);
    this.bokehPass!.enabled = useDof;
    if (useDof && dof) {
      const uniforms = this.bokehPass!.uniforms as Record<string, THREE.IUniform>;
      uniforms["focus"].value = dof.focus;
      uniforms["aperture"].value = dof.aperture;
      uniforms["maxblur"].value = dof.maxblur ?? 0.013;
    }
    this.composer!.render();
  }

  public dispose() {
    this.composer?.dispose();
    this.envRT.dispose();
    this.renderer.dispose();
  }
}
