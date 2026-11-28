'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Tunable framing, orientation, and portal-dive parameters for `/models/sniper.glb`.
 * Edit `baseRotationY` (in radians) if the bust needs a yaw offset to face the camera.
 */
export const SNIPER_SCENE_CONFIG = {
  modelPath: '/models/sniper.glb',
  dracoDecoderPath: '/draco/',
  // Default assumes the bust faces +Z. Try Math.PI, Math.PI / 2, or -Math.PI / 2 if rotated.
  baseRotationY: -0.18,
  baseRotationX: 0.03,
  // Bounding box of sniper.glb is ~0.77w x 0.87h x 1.00d centered near origin.
  scale: {
    desktop: 1.5,
    tablet: 1.32,
    mobile: 1.15,
  },
  // Desktop sits cleanly right-of-center for asymmetric balance with left editorial copy.
  initialOffsetX: {
    desktop: 0.46,
    tablet: 0.26,
    mobile: 0,
  },
  initialOffsetY: {
    desktop: -0.02,
    tablet: -0.02,
    mobile: 0.1,
  },
  camera: {
    startZ: 2.38,
    midZ: 1.28,
    diveZ: 0.14,
    startFov: 36,
    midFov: 44,
    diveFov: 72,
    lookAtY: 0.05,
    lookAtZ: 0.11, // Echoes reference-ui/advanced.team lookAtZ: 0.1094
    mouseEase: 0.025, // Echoes reference-ui/advanced.team mouseCameraPosition.ease
    mouseRangeX: 0.18, // Echoes reference-ui/advanced.team mouseCameraPosition.x = 0.175
    mouseRangeY: 0.09,
  },
  modelMotion: {
    mouseEase: 0.1, // Echoes reference-ui/advanced.team mouseRotation.ease
    mouseRotY: 0.24,
    mouseRotX: 0.11,
    breathAmp: 0.013,
    breathSpeed: 1.05,
    startDisappearAt: 0.8805, // Exact reference-ui/advanced.team startDisappearAt threshold
  },
} as const;

export interface SniperBustCanvasProps {
  scrollProgressRef: MutableRefObject<number>;
  isActiveRef: MutableRefObject<boolean>;
  reducedMotion: boolean;
  onLoadProgress?: (percent: number) => void;
  onReady?: () => void;
  onFallback?: () => void;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeInCubic(t: number): number {
  return t * t * t;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getViewportProfile(width: number): 'mobile' | 'tablet' | 'desktop' {
  if (width < 768) return 'mobile';
  if (width < 1100) return 'tablet';
  return 'desktop';
}

export default function SniperBustCanvas({
  scrollProgressRef,
  isActiveRef,
  reducedMotion,
  onLoadProgress,
  onReady,
  onFallback,
}: SniperBustCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const callbacksRef = useRef({ onLoadProgress, onReady, onFallback });

  useEffect(() => {
    callbacksRef.current = { onLoadProgress, onReady, onFallback };
  }, [onLoadProgress, onReady, onFallback]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      callbacksRef.current.onFallback?.();
      return;
    }

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const maxDpr = width < 768 ? 1.5 : 2;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    canvas.style.opacity = '0';
    canvas.style.transition = 'opacity 650ms cubic-bezier(0.22, 1, 0.36, 1)';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      SNIPER_SCENE_CONFIG.camera.startFov,
      width / height,
      0.03,
      30
    );
    camera.position.set(0, 0.04, SNIPER_SCENE_CONFIG.camera.startZ);

    // Subtle studio reflections so matte-obsidian metallic/roughness WebP maps separate cleanly
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // High-contrast moody studio lighting tuned for matte-obsidian sniper sculpture
    // 1. Strong cool cyan / ice-blue back-right rim light to carve helmet & rifle silhouette
    const rimCyan = new THREE.DirectionalLight(0x7dd3fc, 3.8);
    rimCyan.position.set(1.85, 1.35, -2.15);
    scene.add(rimCyan);

    // 2. Symmetrical cool ice-blue back-left counter-rim
    const rimLeft = new THREE.DirectionalLight(0xbae6fd, 2.05);
    rimLeft.position.set(-1.95, 0.85, -1.65);
    scene.add(rimLeft);

    // 3. Soft front-left key directional light for facial/visor & surface roughness contrast
    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 2.35);
    keyLight.position.set(-1.35, 1.55, 2.35);
    scene.add(keyLight);

    // 4. Subtle cool front-right fill + hemisphere light so shadow pockets never crush flat
    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.92);
    fillLight.position.set(1.6, -0.3, 1.85);
    scene.add(fillLight);

    const hemiLight = new THREE.HemisphereLight(0xcbd5e1, 0x070a0d, 0.55);
    scene.add(hemiLight);

    // 5. Low atmospheric SniperMCP emerald under-bounce (ramps gently during portal-dive)
    const emeraldAccent = new THREE.PointLight(0x34d399, 0.65, 5.5, 1.8);
    emeraldAccent.position.set(0.42, -0.82, 0.88);
    scene.add(emeraldAccent);

    // Pivot group for clean centered transforms, mouse rotation, and portal-dive scale
    const bustPivot = new THREE.Group();
    scene.add(bustPivot);

    let profile = getViewportProfile(width);
    let modelLoaded = false;
    let firstFrameDispatched = false;
    let disposed = false;

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(SNIPER_SCENE_CONFIG.dracoDecoderPath);
    dracoLoader.preload();

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    gltfLoader.load(
      SNIPER_SCENE_CONFIG.modelPath,
      (gltf) => {
        if (disposed) return;

        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        root.position.sub(center);

        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const mat of materials) {
              if (mat && 'envMapIntensity' in mat) {
                (mat as THREE.MeshStandardMaterial).envMapIntensity = 0.95;
                mat.needsUpdate = true;
              }
            }
          }
        });

        bustPivot.add(root);
        modelLoaded = true;
        callbacksRef.current.onLoadProgress?.(100);
        scheduleRender();
      },
      (progressEvent) => {
        if (disposed) return;
        if (progressEvent.lengthComputable && progressEvent.total > 0) {
          const pct = Math.min(98, Math.round((progressEvent.loaded / progressEvent.total) * 100));
          callbacksRef.current.onLoadProgress?.(pct);
        }
      },
      () => {
        if (disposed) return;
        callbacksRef.current.onFallback?.();
      }
    );

    // Pointer tracking (normalized -1..1) with reference-ui damped easing
    const pointerTarget = { x: 0, y: 0 };
    const pointerCam = { x: 0, y: 0 };
    const pointerModel = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerTarget.x = Math.max(-1, Math.min(1, nx));
      pointerTarget.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    // ResizeObserver for crisp layout adaptation without window resize thrashing
    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(Math.floor(entry.contentRect.width), 1);
      const nextH = Math.max(Math.floor(entry.contentRect.height), 1);
      profile = getViewportProfile(nextW);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nextW < 768 ? 1.5 : 2));
      renderer.setSize(nextW, nextH, false);
    });
    resizeObserver.observe(container);

    // Pause render loop whenever offscreen, scrolled past hero, or tab hidden
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let rafId: number | null = null;
    const clock = new THREE.Clock();

    const shouldRender = () =>
      !disposed &&
      isTabVisible &&
      isInViewport &&
      isActiveRef.current &&
      scrollProgressRef.current <= 1.03;

    const lookAtVec = new THREE.Vector3();

    const renderFrame = () => {
      rafId = null;
      if (!shouldRender()) return;

      const elapsed = clock.getElapsedTime();
      const rawP = clamp01(scrollProgressRef.current);

      // Damped pointer smoothing (camera ease: 0.025, model ease: 0.1)
      pointerCam.x += (pointerTarget.x - pointerCam.x) * SNIPER_SCENE_CONFIG.camera.mouseEase;
      pointerCam.y += (pointerTarget.y - pointerCam.y) * SNIPER_SCENE_CONFIG.camera.mouseEase;
      pointerModel.x += (pointerTarget.x - pointerModel.x) * SNIPER_SCENE_CONFIG.modelMotion.mouseEase;
      pointerModel.y += (pointerTarget.y - pointerModel.y) * SNIPER_SCENE_CONFIG.modelMotion.mouseEase;

      // Attenuate mouse sway as camera locks into the portal-dive focal axis
      const parallaxWeight = reducedMotion ? 0 : 1 - smoothstep(0.35, 0.78, rawP);

      const baseScale = SNIPER_SCENE_CONFIG.scale[profile];
      const baseOffsetX = SNIPER_SCENE_CONFIG.initialOffsetX[profile];
      const baseOffsetY = SNIPER_SCENE_CONFIG.initialOffsetY[profile];

      // Phase weights across 0..1 scrubbed timeline
      const centerLockT = smoothstep(0.18, 0.62, rawP);
      const diveT = easeInCubic(smoothstep(0.58, 0.9, rawP));
      const disappearT = smoothstep(SNIPER_SCENE_CONFIG.modelMotion.startDisappearAt, 1.0, rawP);

      // Bust positioning, idle breathing, and subtle heroic turn
      const breathY = reducedMotion
        ? 0
        : Math.sin(elapsed * SNIPER_SCENE_CONFIG.modelMotion.breathSpeed) *
          SNIPER_SCENE_CONFIG.modelMotion.breathAmp *
          (1 - diveT * 0.8);

      bustPivot.position.x = lerp(baseOffsetX, 0, centerLockT);
      bustPivot.position.y = lerp(baseOffsetY, 0.02, centerLockT) + breathY;
      bustPivot.position.z = reducedMotion ? 0 : lerp(0, 0.12, diveT);

      const scaleBoost = reducedMotion ? 1 : lerp(1, 1.18, diveT);
      bustPivot.scale.setScalar(baseScale * scaleBoost);

      const targetYaw =
        SNIPER_SCENE_CONFIG.baseRotationY +
        lerp(0, 0.18, centerLockT) +
        pointerModel.x * SNIPER_SCENE_CONFIG.modelMotion.mouseRotY * parallaxWeight;
      const targetPitch =
        SNIPER_SCENE_CONFIG.baseRotationX +
        lerp(0, -0.04, centerLockT) +
        pointerModel.y * SNIPER_SCENE_CONFIG.modelMotion.mouseRotX * parallaxWeight;

      bustPivot.rotation.y = targetYaw;
      bustPivot.rotation.x = targetPitch;

      // Camera portal-dive along focal/scope axis + FOV warp
      let camZ: number;
      let camFov: number;
      if (reducedMotion) {
        camZ = lerp(SNIPER_SCENE_CONFIG.camera.startZ, 1.85, centerLockT);
        camFov = SNIPER_SCENE_CONFIG.camera.startFov;
      } else {
        const zPush = lerp(SNIPER_SCENE_CONFIG.camera.startZ, SNIPER_SCENE_CONFIG.camera.midZ, centerLockT);
        camZ = lerp(zPush, SNIPER_SCENE_CONFIG.camera.diveZ, diveT);
        const fovMid = lerp(SNIPER_SCENE_CONFIG.camera.startFov, SNIPER_SCENE_CONFIG.camera.midFov, centerLockT);
        camFov = lerp(fovMid, SNIPER_SCENE_CONFIG.camera.diveFov, diveT);
      }

      camera.position.x = pointerCam.x * SNIPER_SCENE_CONFIG.camera.mouseRangeX * parallaxWeight;
      camera.position.y =
        lerp(0.04, SNIPER_SCENE_CONFIG.camera.lookAtY, centerLockT) -
        pointerCam.y * SNIPER_SCENE_CONFIG.camera.mouseRangeY * parallaxWeight;
      camera.position.z = camZ;

      if (Math.abs(camera.fov - camFov) > 0.01) {
        camera.fov = camFov;
        camera.updateProjectionMatrix();
      }

      lookAtVec.set(
        lerp(baseOffsetX * 0.35, 0, centerLockT),
        SNIPER_SCENE_CONFIG.camera.lookAtY,
        SNIPER_SCENE_CONFIG.camera.lookAtZ
      );
      camera.lookAt(lookAtVec);

      // Subtle rim & emerald pulse during portal dive
      rimCyan.intensity = lerp(3.8, 5.1, diveT);
      emeraldAccent.intensity = lerp(0.65, 1.55, diveT);

      renderer.render(scene, camera);

      if (modelLoaded) {
        if (!firstFrameDispatched) {
          firstFrameDispatched = true;
          callbacksRef.current.onReady?.();
        }
        // After first frame reveal, let scroll startDisappearAt dissolve smoothly into #030303
        const targetOpacity = 1 - disappearT;
        canvas.style.opacity = targetOpacity.toFixed(3);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const scheduleRender = () => {
      if (rafId === null && shouldRender()) {
        clock.getDelta();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
        if (isInViewport) {
          scheduleRender();
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        scheduleRender();
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Listen for custom wake event emitted by HeroPortalDive ScrollTrigger onEnterBack
    const handleWake = () => scheduleRender();
    window.addEventListener('sniper-bust-wake', handleWake);

    scheduleRender();

    return () => {
      disposed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }

      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('sniper-bust-wake', handleWake);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      dracoLoader.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of materials) {
            if (!mat) continue;
            const stdMat = mat as THREE.MeshStandardMaterial;
            stdMat.map?.dispose();
            stdMat.normalMap?.dispose();
            stdMat.roughnessMap?.dispose();
            stdMat.metalnessMap?.dispose();
            stdMat.aoMap?.dispose();
            stdMat.emissiveMap?.dispose();
            mat.dispose();
          }
        }
      });

      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [isActiveRef, reducedMotion, scrollProgressRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
