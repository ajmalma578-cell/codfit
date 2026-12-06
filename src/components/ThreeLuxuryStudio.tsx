import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, RotateCcw, Layers, Eye } from 'lucide-react';

export type StudioModelMode = 'sunglasses' | 'watch' | 'sculpture';
export type StudioFinishMode = 'titanium' | 'obsidian' | 'platinum';
export type CameraPresetMode = 'editorial' | 'profile' | 'macro';

interface ThreeLuxuryStudioProps {
  initialModel?: StudioModelMode;
  compact?: boolean;
  onSelectProductByModel?: (mode: StudioModelMode) => void;
}

// Module-scope pre-allocated vectors to guarantee zero GC in render loop
const _camTargetPos = new THREE.Vector3(0, 0.4, 5.2);
const _orbitTargetPos = new THREE.Vector3(0, 0, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createWatchDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Matte noir dial base
  ctx.fillStyle = '#090909';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle radial sunray rings
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let r = 40; r < 240; r += 16) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Minute track & hour indices
  ctx.save();
  ctx.translate(256, 256);
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    if (i % 5 === 0) {
      ctx.fillStyle = '#E8E8E8';
      ctx.fillRect(-3, -228, 6, 24);
    } else {
      ctx.fillStyle = 'rgba(189,189,189,0.45)';
      ctx.fillRect(-1, -228, 2, 10);
    }
    ctx.restore();
  }
  ctx.restore();

  // Brand typography on dial
  ctx.fillStyle = '#F5F5F3';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CODFIT', 256, 155);
  ctx.fillStyle = '#BDBDBD';
  ctx.font = '400 11px monospace';
  ctx.fillText('CHRONOGRAPHE MONOLITHE', 256, 174);
  ctx.fillText('@CODFIT._ EDITION', 256, 368);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export const ThreeLuxuryStudio: React.FC<ThreeLuxuryStudioProps> = ({
  initialModel = 'sunglasses',
  compact = false,
  onSelectProductByModel,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [activeModel, setActiveModel] = useState<StudioModelMode>(initialModel);
  const [activeFinish, setActiveFinish] = useState<StudioFinishMode>('titanium');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetMode>('editorial');
  const [explodedAmount, setExplodedAmount] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglReady, setWebglReady] = useState<boolean>(true);

  // Sync prop change
  useEffect(() => {
    setActiveModel(initialModel);
  }, [initialModel]);

  // Mutable ref bridge for the Three.js loop without re-initializing WebGLRenderer
  const stateRef = useRef({
    modelMode: initialModel,
    finishMode: 'titanium' as StudioFinishMode,
    cameraPreset: 'editorial' as CameraPresetMode,
    targetExplode: 0,
    currentExplode: 0,
    userInteracting: false,
    cameraTransitionActive: false,
    pointerX: 0,
    pointerY: 0,
  });

  useEffect(() => {
    stateRef.current.modelMode = activeModel;
  }, [activeModel]);

  useEffect(() => {
    stateRef.current.finishMode = activeFinish;
  }, [activeFinish]);

  useEffect(() => {
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.cameraTransitionActive = true;
  }, [cameraPreset]);

  useEffect(() => {
    stateRef.current.targetExplode = explodedAmount;
  }, [explodedAmount]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070707);
    scene.fog = new THREE.FogExp2(0x070707, 0.065);

    // Mandatory studio environment map via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 5.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.62;

    const onControlStart = () => {
      stateRef.current.userInteracting = true;
      stateRef.current.cameraTransitionActive = false;
    };
    const onControlEnd = () => {
      stateRef.current.userInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // 3-Point Balanced Studio Lighting Rig + Hemisphere warm/cool contrast
    const hemiLight = new THREE.HemisphereLight(0xf5f5f3, 0x141418, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff8f0, 2.2);
    keyLight.position.set(4, 6, 4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      const d = 3.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcfd8e8, 0.95);
    fillLight.position.set(-4.5, 2.5, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.45);
    rimLight.position.set(0, 4, -5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const areaLight = new THREE.RectAreaLight(0xffffff, 3.2, 3.5, 1.5);
      areaLight.position.set(0, 3.2, 2.4);
      areaLight.lookAt(0, 0, 0);
      scene.add(areaLight);
    }

    // Contact Shadow Grounding Pedestal
    const pedestalGeo = new THREE.CylinderGeometry(2.6, 2.8, 0.25, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x0c0c0c,
      roughness: 0.75,
      metalness: 0.2,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -1.35;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    // Subtle metallic trim ring on pedestal (offset by >= 0.02 on Y to prevent coplanar Z-fighting)
    const ringGeo = new THREE.RingGeometry(2.35, 2.42, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x555555,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = -1.205;
    scene.add(ringMesh);

    // Soft radial contact shadow plane directly beneath the object
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d')!;
    const grad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0,0,0,0.75)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;
    const contactShadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    contactShadowPlane.rotation.x = -Math.PI / 2;
    contactShadowPlane.position.y = -1.19;
    scene.add(contactShadowPlane);

    // Shared PBR Materials that adapt to Finish Mode
    const primaryMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8d8d8,
      metalness: 0.94,
      roughness: 0.18,
      anisotropy: 0.75,
      clearcoat: 0.4,
    });

    const secondaryAcetateMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0b0b,
      metalness: 0.12,
      roughness: 0.45,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
    });

    const accentSilverMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5f5f3,
      metalness: 0.98,
      roughness: 0.1,
    });

    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x121214,
      metalness: 0.15,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.65,
      transparent: true,
      opacity: isSoftwareGl ? 0.78 : 0.92,
      ior: 1.55,
      thickness: 0.4,
      clearcoat: 1.0,
      depthWrite: false,
    });

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const watchDialTex = createWatchDialTexture(maxAnisotropy);
    const watchDialMat = new THREE.MeshStandardMaterial({
      map: watchDialTex,
      roughness: 0.35,
      metalness: 0.3,
    });

    // Root stage group
    const rootStage = new THREE.Group();
    scene.add(rootStage);

    // =========================================================================
    // 1. COMPOSITE 10-PART SUNGLASSES GROUP ("Vance Aero-I Titanium Aviator")
    // =========================================================================
    const sunglassesGroup = new THREE.Group();
    rootStage.add(sunglassesGroup);

    const leftRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 20, 48), secondaryAcetateMat);
    leftRim.position.set(-0.85, 0.05, 0);
    leftRim.scale.set(1.08, 0.88, 1);

    const rightRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 20, 48), secondaryAcetateMat);
    rightRim.position.set(0.85, 0.05, 0);
    rightRim.scale.set(1.08, 0.88, 1);

    const leftLens = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.04, 40), lensGlassMat);
    leftLens.rotation.x = Math.PI / 2;
    leftLens.position.set(-0.85, 0.05, 0.02);
    leftLens.scale.set(1.08, 1, 0.88);
    leftLens.renderOrder = 2;

    const rightLens = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.04, 40), lensGlassMat);
    rightLens.rotation.x = Math.PI / 2;
    rightLens.position.set(0.85, 0.05, 0.02);
    rightLens.scale.set(1.08, 1, 0.88);
    rightLens.renderOrder = 2;

    const upperBrowBar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.85, 16), primaryMetalMat);
    upperBrowBar.rotation.z = Math.PI / 2;
    upperBrowBar.position.set(0, 0.56, 0.04);

    const lowerBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.42, 16), primaryMetalMat);
    lowerBridge.rotation.z = Math.PI / 2;
    lowerBridge.position.set(0, 0.2, 0.05);

    const leftHinge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.14), accentSilverMat);
    leftHinge.position.set(-1.62, 0.22, -0.05);

    const rightHinge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.14), accentSilverMat);
    rightHinge.position.set(1.62, 0.22, -0.05);

    const leftTemple = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.07, 1.95), primaryMetalMat);
    leftTemple.position.set(-1.64, 0.22, -1.02);

    const rightTemple = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.07, 1.95), primaryMetalMat);
    rightTemple.position.set(1.64, 0.22, -1.02);

    sunglassesGroup.add(
      leftRim,
      rightRim,
      leftLens,
      rightLens,
      upperBrowBar,
      lowerBridge,
      leftHinge,
      rightHinge,
      leftTemple,
      rightTemple
    );

    // =========================================================================
    // 2. COMPOSITE 10-PART HOROLOGY WATCH GROUP ("Chronographe Monolithe 41mm")
    // =========================================================================
    const watchGroup = new THREE.Group();
    watchGroup.visible = false;
    rootStage.add(watchGroup);

    const watchCase = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.34, 64), primaryMetalMat);
    watchCase.rotation.x = Math.PI / 2;

    const watchBezel = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.085, 24, 64), accentSilverMat);
    watchBezel.position.z = 0.17;

    const watchDial = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.04, 64), watchDialMat);
    watchDial.rotation.x = Math.PI / 2;
    watchDial.position.z = 0.15;

    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.025), accentSilverMat);
    hourHand.position.set(-0.14, 0.18, 0.21);
    hourHand.rotation.z = 0.65;

    const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.84, 0.025), accentSilverMat);
    minuteHand.position.set(0.24, 0.22, 0.23);
    minuteHand.rotation.z = -0.82;

    const secondHand = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.95, 0.02), primaryMetalMat);
    secondHand.position.set(0, 0, 0.25);

    const watchCrystal = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.06, 48), lensGlassMat);
    watchCrystal.rotation.x = Math.PI / 2;
    watchCrystal.position.z = 0.28;
    watchCrystal.renderOrder = 3;

    const watchCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 24), accentSilverMat);
    watchCrown.rotation.z = Math.PI / 2;
    watchCrown.position.set(1.28, 0, 0);

    const topStrap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.15, 0.18), secondaryAcetateMat);
    topStrap.position.set(0, 1.45, -0.04);

    const bottomStrap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.15, 0.18), secondaryAcetateMat);
    bottomStrap.position.set(0, -1.45, -0.04);

    watchGroup.add(
      watchCase,
      watchBezel,
      watchDial,
      hourHand,
      minuteHand,
      secondHand,
      watchCrystal,
      watchCrown,
      topStrap,
      bottomStrap
    );

    // =========================================================================
    // 3. COMPOSITE 7-PART ARCHITECTURAL MONOLITH SCULPTURE GROUP
    // =========================================================================
    const sculptureGroup = new THREE.Group();
    sculptureGroup.visible = false;
    rootStage.add(sculptureGroup);

    const coreMonolith = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 0.42), secondaryAcetateMat);
    const outerOrbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 24, 72), primaryMetalMat);
    outerOrbitRing.rotation.y = Math.PI / 5;
    const innerGyroRing = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.04, 24, 64), accentSilverMat);
    innerGyroRing.rotation.x = Math.PI / 3;

    const leftBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 0.24), primaryMetalMat);
    leftBlade.position.set(-0.85, 0.1, 0.25);

    const rightBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 0.24), primaryMetalMat);
    rightBlade.position.set(0.85, -0.1, -0.25);

    const topCrownSphere = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), accentSilverMat);
    topCrownSphere.position.set(0, 1.25, 0);

    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.18, 32), primaryMetalMat);
    basePlinth.position.set(0, -1.08, 0);

    sculptureGroup.add(
      coreMonolith,
      outerOrbitRing,
      innerGyroRing,
      leftBlade,
      rightBlade,
      topCrownSphere,
      basePlinth
    );

    // Cast shadows on all child meshes
    rootStage.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = !isSoftwareGl;
        obj.receiveShadow = !isSoftwareGl;
      }
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer tracking for subtle depth response
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      stateRef.current.pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      stateRef.current.pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    const onContextRestored = () => {
      setWebglReady(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Software WebGL fenceSync frame pacer
    let frameId = 0;
    let isDisposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const clock = new THREE.Clock();

    function tick() {
      if (isDisposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      // Toggle visible model group
      sunglassesGroup.visible = st.modelMode === 'sunglasses';
      watchGroup.visible = st.modelMode === 'watch';
      sculptureGroup.visible = st.modelMode === 'sculpture';

      // Update PBR finish colors smoothly
      if (st.finishMode === 'titanium') {
        primaryMetalMat.color.setHex(0xd4d4d8);
        primaryMetalMat.roughness = 0.2;
        secondaryAcetateMat.color.setHex(0x09090b);
      } else if (st.finishMode === 'obsidian') {
        primaryMetalMat.color.setHex(0x18181b);
        primaryMetalMat.roughness = 0.28;
        secondaryAcetateMat.color.setHex(0x050505);
      } else {
        primaryMetalMat.color.setHex(0xf5f5f3);
        primaryMetalMat.roughness = 0.1;
        secondaryAcetateMat.color.setHex(0x222225);
      }

      // Smooth exponential damping for exploded-view separation
      st.currentExplode = THREE.MathUtils.damp(st.currentExplode, st.targetExplode, 6, delta);
      const ex = st.currentExplode;

      // Apply exploded offsets to sunglasses
      leftLens.position.z = 0.02 + ex * 0.65;
      rightLens.position.z = 0.02 + ex * 0.65;
      upperBrowBar.position.y = 0.56 + ex * 0.35;
      leftTemple.position.z = -1.02 - ex * 0.55;
      rightTemple.position.z = -1.02 - ex * 0.55;

      // Apply exploded offsets & live second hand to watch
      watchCrystal.position.z = 0.28 + ex * 0.85;
      watchBezel.position.z = 0.17 + ex * 0.45;
      hourHand.position.z = 0.21 + ex * 0.25;
      minuteHand.position.z = 0.23 + ex * 0.32;
      secondHand.position.z = 0.25 + ex * 0.38;
      secondHand.rotation.z = -elapsed * 0.8;

      // Apply exploded offsets & gyroscopic motion to sculpture
      outerOrbitRing.rotation.z = elapsed * 0.25;
      innerGyroRing.rotation.y = -elapsed * 0.38;
      leftBlade.position.x = -0.85 - ex * 0.6;
      rightBlade.position.x = 0.85 + ex * 0.6;
      topCrownSphere.position.y = 1.25 + Math.sin(elapsed * 1.5) * 0.06 + ex * 0.45;

      // Subtle floating rotation on root stage
      if (!st.userInteracting) {
        rootStage.rotation.y += delta * 0.28;
        const targetTiltX = st.pointerY * 0.12;
        rootStage.rotation.x = THREE.MathUtils.damp(rootStage.rotation.x, targetTiltX, 4, delta);
      }

      // Smooth camera preset transitions
      if (st.cameraTransitionActive && !st.userInteracting) {
        if (st.cameraPreset === 'editorial') {
          _camTargetPos.set(0, 0.35, 5.1);
        } else if (st.cameraPreset === 'profile') {
          _camTargetPos.set(3.8, 0.55, 3.4);
        } else {
          _camTargetPos.set(0.3, 0.18, 2.85);
        }
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 5, delta);
        controls.target.lerp(_orbitTargetPos, 0.1);
        if (camera.position.distanceTo(_camTargetPos) < 0.03) {
          st.cameraTransitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      watchDialTex.dispose();
      shadowTex.dispose();
      envTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className={`relative w-full ${
        compact ? 'h-[440px]' : 'h-[620px] lg:h-[680px]'
      } bg-[#070707] border border-white/10 overflow-hidden select-none`}
    >
      {/* Top-Left Minimal Spec Header (100% unobstructed center viewport) */}
      <div className="absolute top-5 left-6 z-10 pointer-events-none">
        <div className="text-[11px] tracking-[0.28em] uppercase text-[#BDBDBD]">
          MAISON VANCE · 3D ATELIER OBJECT STUDIO
        </div>
        <h3 className="font-serif-luxury text-2xl md:text-3xl text-white mt-1 tracking-wide">
          {activeModel === 'sunglasses' && 'Vance Aero-I Sabae Titanium Aviator'}
          {activeModel === 'watch' && 'Chronographe Monolithe 41mm Calibre MV-04'}
          {activeModel === 'sculpture' && 'Noir Brutalism Architectural Monolith'}
        </h3>
        <p className="text-xs text-[#BDBDBD] mt-0.5">
          Drag to orbit 360° · Scroll to inspect macro bevels
        </p>
      </div>

      {/* Top-Right Direct Acquisition Link */}
      {onSelectProductByModel && (
        <div className="absolute top-5 right-6 z-10">
          <button
            type="button"
            onClick={() => onSelectProductByModel(activeModel)}
            className="px-4 py-2 text-xs tracking-[0.2em] uppercase bg-white text-[#050505] font-medium hover:bg-[#E8E8E8] transition-colors whitespace-nowrap shrink-0"
          >
            Inspect Piece Details
          </button>
        </div>
      )}

      {/* Isolated WebGL Mount Container */}
      <div ref={canvasMountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Graceful Fallback if WebGL Context is Unavailable */}
      {!webglReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0B0B] p-8 text-center">
          <p className="font-serif-luxury text-2xl text-white mb-2">
            3D Studio Viewport Paused
          </p>
          <p className="text-xs text-[#BDBDBD] max-w-md">
            Interactive PBR inspection is running in static fallback mode on this display adapter.
          </p>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Side-Panel Clutter, No Backdrop-Filter Over WebGL) */}
      <div
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 w-[94vw] max-w-[920px] transition-transform duration-300"
        style={{
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 34px))'
            : 'translate(-50%, 0)',
        }}
      >
        {/* Collapse / Expand Zen Mode Toggle Tab */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0B0B0B] border border-b-0 border-white/15 text-[11px] tracking-[0.2em] uppercase text-[#E8E8E8] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Show Studio Controls
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Hide Controls (Zen Mode)
              </>
            )}
          </button>
        </div>

        {/* Dock Body */}
        <div className="bg-[#0B0B0B] border border-white/15 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* 1. Subject Switcher */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#BDBDBD] mr-1 whitespace-nowrap">
              Object:
            </span>
            {(['sunglasses', 'watch', 'sculpture'] as StudioModelMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setActiveModel(mode)}
                className={`px-3 py-1.5 text-xs uppercase tracking-[0.15em] transition-colors whitespace-nowrap shrink-0 ${
                  activeModel === mode
                    ? 'bg-white text-[#050505] font-semibold'
                    : 'bg-[#181818] text-[#BDBDBD] hover:text-white'
                }`}
              >
                {mode === 'sunglasses' ? 'Aviator 3D' : mode === 'watch' ? 'Chronograph 3D' : 'Monolith 3D'}
              </button>
            ))}
          </div>

          {/* 2. Material Finish Switcher */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#BDBDBD] mr-1 whitespace-nowrap">
              Finish:
            </span>
            {(
              [
                { id: 'titanium', label: 'Brushed Titanium' },
                { id: 'obsidian', label: 'Obsidian DLC' },
                { id: 'platinum', label: '950 Platinum' },
              ] as { id: StudioFinishMode; label: string }[]
            ).map((fin) => (
              <button
                key={fin.id}
                type="button"
                onClick={() => setActiveFinish(fin.id)}
                className={`px-2.5 py-1.5 text-xs tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  activeFinish === fin.id
                    ? 'border border-white text-white bg-[#181818]'
                    : 'border border-white/10 text-[#BDBDBD] hover:text-white'
                }`}
              >
                {fin.label}
              </button>
            ))}
          </div>

          {/* 3. Exploded Atelier Assembly Slider */}
          <div className="flex items-center gap-2.5">
            <Layers className="w-3.5 h-3.5 text-[#BDBDBD] shrink-0" />
            <label
              htmlFor="exploded-view-slider"
              className="text-[11px] uppercase tracking-[0.15em] text-[#BDBDBD] whitespace-nowrap"
            >
              Exploded View
            </label>
            <input
              id="exploded-view-slider"
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={explodedAmount}
              onChange={(e) => setExplodedAmount(parseFloat(e.target.value))}
              className="w-24 accent-white cursor-pointer"
            />
          </div>

          {/* 4. Camera Angle Presets */}
          <div className="flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#BDBDBD] shrink-0" />
            {(['editorial', 'profile', 'macro'] as CameraPresetMode[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCameraPreset(preset)}
                className={`px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 ${
                  cameraPreset === preset
                    ? 'text-white underline underline-offset-4'
                    : 'text-[#BDBDBD] hover:text-white'
                }`}
              >
                {preset}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setExplodedAmount(0);
                setCameraPreset('editorial');
              }}
              title="Reset studio view"
              className="p-1.5 text-[#BDBDBD] hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
