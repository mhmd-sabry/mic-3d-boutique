import * as THREE from 'three';
import {
  WALL_VERTEX_SHADER,
  WALL_FRAGMENT_SHADER,
  STAGE_VERTEX_SHADER,
  STAGE_FRAGMENT_SHADER,
  HALO_AURA_VERTEX_SHADER,
  HALO_AURA_FRAGMENT_SHADER,
  FLOOR_VERTEX_SHADER,
  FLOOR_FRAGMENT_SHADER,
  DUST_VERTEX_SHADER,
  DUST_FRAGMENT_SHADER
} from './shaders.js';
import { createHaloStage } from './pedestal.js';

const THEME_PRESETS = {
  emerald: {
    bg: '#043528',        // Deep forest emerald (#065540 family)
    fog: '#043528',
    floorBase: '#054433',
    ring: '#4F724D',      // Olive architectural lines & ledges
    frameBase: '#4F724D',
    accent: '#FA1A92',    // Electric Hot Pink focal accent
    ledge: '#074534'
  },
  bronze: {
    bg: '#090807',
    fog: '#090807',
    floorBase: '#0C0A09',
    ring: '#C8925A',
    frameBase: '#6A513A',
    accent: null,
    ledge: '#1B1612'
  }
};

function createCurvedReelGeometry(radius, height, arcAngle, segX = 12, segY = 6) {
  const geo = new THREE.PlaneGeometry(1, 1, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i);
    const v = pos.getY(i);
    const theta = u * arcAngle;

    const x = Math.sin(theta) * radius;
    const z = (Math.cos(theta) - 1.0) * radius;
    const y = v * height;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createMorphStageGeometry(width, height, curveRadius, segX = 24, segY = 12) {
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;
  const curved = new Float32Array(pos.count * 3);
  const arcAngle = width / curveRadius;

  for (let i = 0; i < pos.count; i++) {
    const xFlat = pos.getX(i);
    const yFlat = pos.getY(i);
    const u = xFlat / width;
    const theta = u * arcAngle;

    curved[i * 3] = Math.sin(theta) * curveRadius;
    curved[i * 3 + 1] = yFlat;
    curved[i * 3 + 2] = (1.0 - Math.cos(theta)) * curveRadius;
  }

  geo.setAttribute('aCurvedPos', new THREE.BufferAttribute(curved, 3));
  return geo;
}

export class GyreCommerceScene {
  constructor(canvas, reels, callbacks = {}) {
    this.canvas = canvas;
    this.reels = reels;
    this.callbacks = callbacks;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.themeName = 'emerald';
    const initialPreset = THEME_PRESETS[this.themeName];

    // Butter-smooth critically damped spring scroll: p ∈ [0, 1]
    this.targetProgress = 0;
    this.progress = 0;
    this.velocity = 0;

    // Interactive horizontal drag-to-spin inertia for the 3D rotunda
    this.dragSpinVel = 0;
    this.isDraggingWell = false;
    this.lastDragX = 0;
    this.lastTapTime = 0;

    // Cinema-gimbal smoothed camera vectors
    this.camPosCurrent = new THREE.Vector3(0, 16.2, 4.5);
    this.camPosTarget = new THREE.Vector3(0, 16.2, 4.5);
    this.camLookCurrent = new THREE.Vector3(0, -2.5, 0);
    this.camLookTarget = new THREE.Vector3(0, -2.5, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);

    // Active reel & stage transition state
    this.activeReelIndex = 0;
    this.prevReelIndex = 0;
    this.stageTransition = 1;
    this.reelPlaying = true;
    this.reelElapsed = 0;

    // Exact-tile Peel-off state
    this.peeledMode = false;
    this.peelAmount = 0;
    this.peelOriginPos = new THREE.Vector3(0, 0, 0);
    this.peelOriginQuat = new THREE.Quaternion();
    this.peelOriginScale = 0.62;
    this.hoveredMesh = null;
    this.pointerMoved = false;
    this.lastRaycastTime = 0;

    // Pointer state
    this.pointer = new THREE.Vector2(99, 99);
    this.pointerNdc = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.isPointerDown = false;
    this.pointerDownPos = { x: 0, y: 0 };

    // Live theme color interpolation
    this.currentBg = new THREE.Color(initialPreset.bg);
    this.targetBg = new THREE.Color(initialPreset.bg);
    this.currentFloorBase = new THREE.Color(initialPreset.floorBase);
    this.targetFloorBase = new THREE.Color(initialPreset.floorBase);
    this.currentRing = new THREE.Color(initialPreset.ring);
    this.targetRing = new THREE.Color(initialPreset.ring);
    this.currentFrame = new THREE.Color(initialPreset.frameBase);
    this.targetFrame = new THREE.Color(initialPreset.frameBase);
    this.currentAccent = new THREE.Color(initialPreset.accent || reels[0].accentHex);
    this.targetAccent = new THREE.Color(initialPreset.accent || reels[0].accentHex);

    this.wallMeshes = [];
    this.rings = [];
    this.ledgeMaterials = [];
    this.textures = [];
    this.videos = [];
    this.clock = new THREE.Clock();
    this.animFrameId = null;
    this.disposed = false;

    this._initRenderer();
    this._loadMediaTextures();
    this._buildWell();
    this._buildFloorAndDust();
    this._buildHaloStage();
    this._buildHeroMonolith();
    this._bindEvents();
    this._resize();
    this._animate();
  }

  _initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = this.currentBg.clone();

    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.copy(this.camPosCurrent);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _loadMediaTextures() {
    const loader = new THREE.TextureLoader();

    this.reels.forEach((reel, idx) => {
      if (reel.video) {
        const video = document.createElement('video');
        video.src = reel.video;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.crossOrigin = 'anonymous';
        video.play().catch(() => {});
        const tex = new THREE.VideoTexture(video);
        tex.colorSpace = THREE.SRGBColorSpace;
        this.textures[idx] = tex;
        this.videos.push(video);
      } else {
        const tex = loader.load(reel.image);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
        this.textures[idx] = tex;
      }
    });
  }

  _buildWell() {
    this.wellGroup = new THREE.Group();
    this.scene.add(this.wellGroup);

    const RING_COUNT = 7;
    const TILES_PER_RING = 9;
    const TOP_Y = 12.6;
    const RING_STEP_Y = 4.05;

    for (let r = 0; r < RING_COUNT; r++) {
      const ringGroup = new THREE.Group();
      const yPos = TOP_Y - r * RING_STEP_Y;
      const radius = 8.4 * Math.pow(0.905, r);
      const tileWidth = ((2 * Math.PI * radius) / TILES_PER_RING) * 0.78;
      const tileHeight = Math.min(3.42, tileWidth * 1.52);
      const arcAngle = tileWidth / radius;

      const geo = createCurvedReelGeometry(radius, tileHeight, arcAngle, 12, 6);
      const ringOffset = r * 0.39;

      // Architectural brushed hairline rail crowning each tier of the rotunda!
      const railGeo = new THREE.TorusGeometry(radius + 0.06, 0.018, 8, 72);
      railGeo.rotateX(Math.PI / 2);
      const railMat = new THREE.MeshBasicMaterial({
        color: this.currentRing.clone(),
        transparent: true,
        opacity: 0.22
      });
      const railMesh = new THREE.Mesh(railGeo, railMat);
      railMesh.position.y = -tileHeight * 0.54;
      ringGroup.add(railMesh);
      this.ledgeMaterials.push(railMat);

      for (let t = 0; t < TILES_PER_RING; t++) {
        const reelIdx = (r * 2 + t) % this.reels.length;
        const angle = (t / TILES_PER_RING) * Math.PI * 2 + ringOffset;

        const mat = new THREE.ShaderMaterial({
          vertexShader: WALL_VERTEX_SHADER,
          fragmentShader: WALL_FRAGMENT_SHADER,
          transparent: true,
          side: THREE.FrontSide,
          uniforms: {
            uTexture: { value: this.textures[reelIdx] },
            uTime: { value: 0 },
            uPhase: { value: r * 1.7 + t * 0.9 },
            uVelocity: { value: 0 },
            uHover: { value: 0 },
            uDim: { value: 0 },
            uFloorGlow: { value: 1.0 },
            uAccent: { value: this.currentAccent.clone() },
            uFogColor: { value: this.currentBg.clone() },
            uFrameBase: { value: this.currentFrame.clone() }
          }
        });

        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
        mesh.rotation.y = angle + Math.PI;
        mesh.userData = {
          reelIndex: reelIdx,
          ringIndex: r
        };

        ringGroup.add(mesh);
        this.wallMeshes.push(mesh);
      }

      ringGroup.position.y = yPos;
      ringGroup.userData = {
        baseSpeed: (0.062 + r * 0.022) * (this.reducedMotion ? 0.25 : 1.0),
        ringIndex: r
      };

      this.wellGroup.add(ringGroup);
      this.rings.push(ringGroup);
    }
  }

  _buildFloorAndDust() {
    const floorGeo = new THREE.CircleGeometry(11.8, 64);
    floorGeo.rotateX(-Math.PI / 2);
    this.floorMat = new THREE.ShaderMaterial({
      vertexShader: FLOOR_VERTEX_SHADER,
      fragmentShader: FLOOR_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uFloorBase: { value: this.currentFloorBase.clone() },
        uRingColor: { value: this.currentRing.clone() },
        uAccent: { value: this.currentAccent.clone() }
      }
    });
    this.floorMesh = new THREE.Mesh(floorGeo, this.floorMat);
    this.floorMesh.position.y = -17.8;
    this.scene.add(this.floorMesh);

    const count = 120;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.0 + Math.random() * 5.8;
      positions[i * 3] = Math.cos(ang) * rad;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 2] = Math.sin(ang) * rad;
      scales[i] = 0.65 + Math.random() * 1.6;
      speeds[i] = 0.16 + Math.random() * 0.42;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dustGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    dustGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    this.dustMat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERTEX_SHADER,
      fragmentShader: DUST_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAccent: { value: this.currentAccent.clone() },
        uSecondary: { value: this.currentRing.clone() }
      }
    });

    this.dustPoints = new THREE.Points(dustGeo, this.dustMat);
    this.scene.add(this.dustPoints);
  }

  _buildHaloStage() {
    this.haloStage = createHaloStage();
    this.haloStage.root.position.set(0, -17.78, -0.4);
    this.scene.add(this.haloStage.root);
  }

  _buildHeroMonolith() {
    // Floating Apple Spatial Monolith Group: 9:16 crystal reel screen + soft halo backlight aura
    this.stageGroup = new THREE.Group();
    this.stageGroup.position.set(0, -15.05, -1.35);
    this.stageGroup.visible = false;
    this.scene.add(this.stageGroup);

    const stageGeo = createMorphStageGeometry(2.42, 4.30, 4.4, 24, 12);
    this.stageMat = new THREE.ShaderMaterial({
      vertexShader: STAGE_VERTEX_SHADER,
      fragmentShader: STAGE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTexPrev: { value: this.textures[0] },
        uTexCurr: { value: this.textures[0] },
        uTransition: { value: 1.0 },
        uUnroll: { value: 1.0 },
        uTime: { value: 0 },
        uOpacity: { value: 0.0 },
        uPlaying: { value: 1.0 },
        uTilt: { value: new THREE.Vector2(0, 0) },
        uAccent: { value: this.currentAccent.clone() },
        uFrameBase: { value: this.currentFrame.clone() }
      }
    });

    this.stageMesh = new THREE.Mesh(stageGeo, this.stageMat);
    this.stageGroup.add(this.stageMesh);

    // Volumetric glowing backlight halo behind the floating reel monolith
    const auraGeo = new THREE.PlaneGeometry(4.4, 6.2);
    this.auraMat = new THREE.ShaderMaterial({
      vertexShader: HALO_AURA_VERTEX_SHADER,
      fragmentShader: HALO_AURA_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uAccent: { value: this.currentAccent.clone() },
        uSecondary: { value: this.currentRing.clone() },
        uOpacity: { value: 0.0 },
        uTime: { value: 0 }
      }
    });
    const auraMesh = new THREE.Mesh(auraGeo, this.auraMat);
    auraMesh.position.z = -0.18;
    this.stageGroup.add(auraMesh);
  }

  setTheme(themeName) {
    const preset = THEME_PRESETS[themeName] || THEME_PRESETS.emerald;
    this.themeName = themeName;
    this.targetBg.set(preset.bg);
    this.targetFloorBase.set(preset.floorBase);
    this.targetRing.set(preset.ring);
    this.targetFrame.set(preset.frameBase);

    const activeAccent = preset.accent || this.reels[this.activeReelIndex].accentHex;
    this.targetAccent.set(activeAccent);
  }

  reloadReels(newReels, focusIndex = 0) {
    if (!newReels || newReels.length === 0) return;

    this.videos.forEach((v) => {
      try {
        v.pause();
        v.removeAttribute('src');
        v.load();
      } catch {}
    });
    this.videos = [];
    this.textures = [];

    this.reels = newReels;
    this._loadMediaTextures();

    const TILES_PER_RING = 9;
    this.wallMeshes.forEach((mesh, idx) => {
      const r = Math.floor(idx / TILES_PER_RING);
      const t = idx % TILES_PER_RING;
      const reelIdx = (r * 2 + t) % this.reels.length;
      mesh.userData.reelIndex = reelIdx;
      mesh.material.uniforms.uTexture.value = this.textures[reelIdx];
    });

    const clamped = Math.max(0, Math.min(focusIndex, this.reels.length - 1));
    this.activeReelIndex = clamped;
    this.prevReelIndex = clamped;
    this.stageMat.uniforms.uTexPrev.value = this.textures[clamped];
    this.stageMat.uniforms.uTexCurr.value = this.textures[clamped];
    this.stageTransition = 1.0;

    const preset = THEME_PRESETS[this.themeName];
    const activeAccent = preset.accent || this.reels[clamped].accentHex;
    this.targetAccent.set(activeAccent);
  }

  _bindEvents() {
    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);

    this._onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.pointerNdc.copy(this.pointer);
      this.pointerMoved = true;

      // Interactive horizontal Drag-to-Spin the 3D rotunda smoothly!
      if (this.isPointerDown && !this.peeledMode && this.progress < 0.43 && !this.callbacks.isModalOpen?.()) {
        const dx = e.clientX - this.lastDragX;
        this.lastDragX = e.clientX;
        if (Math.abs(e.clientX - this.pointerDownPos.x) > 8) {
          this.isDraggingWell = true;
          this.dragSpinVel += dx * 0.0022;
        }
      }
    };
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });

    this._onPointerDown = (e) => {
      if (e.target !== this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.isPointerDown = true;
      this.isDraggingWell = false;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.lastDragX = e.clientX;
    };
    window.addEventListener('pointerdown', this._onPointerDown, { passive: true });

    this._onPointerUp = (e) => {
      if (!this.isPointerDown) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const wasDragging = this.isDraggingWell;
      this.isPointerDown = false;
      this.isDraggingWell = false;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (!wasDragging && dist < 10 && e.target === this.canvas) {
        this._handleCanvasClick(e.clientX, e.clientY);
      }
    };
    window.addEventListener('pointerup', this._onPointerUp);

    this._onDblClick = (e) => {
      if (e.target !== this.canvas || this.callbacks.isModalOpen?.()) return;
      if (this.peeledMode || (this.progress >= 0.43 && this.progress < 0.86)) {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.stageGroup.updateMatrixWorld(true);
        this.raycaster.setFromCamera(this.pointer, this.camera);
        if (this.raycaster.intersectObject(this.stageMesh, false).length > 0) {
          this.callbacks.onDoubleTapLike?.(e.clientX, e.clientY);
        }
      }
    };
    this.canvas.addEventListener('dblclick', this._onDblClick);

    this._onWheel = (e) => {
      if (this.callbacks.isModalOpen?.()) return;
      if (this.peeledMode) return;
      e.preventDefault();
      const clampedDelta = THREE.MathUtils.clamp(e.deltaY, -110, 110);
      this.nudgeProgress(clampedDelta * 0.00046);
    };
    window.addEventListener('wheel', this._onWheel, { passive: false });

    let touchStartY = 0;
    let touchStartX = 0;
    this._onTouchStart = (e) => {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
        touchStartX = e.touches[0].clientX;
      }
    };
    this._onTouchMove = (e) => {
      if (this.callbacks.isModalOpen?.() || this.peeledMode || e.touches.length !== 1) return;
      const dy = touchStartY - e.touches[0].clientY;
      const dx = e.touches[0].clientX - touchStartX;
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;

      if (Math.abs(dx) > Math.abs(dy) && this.progress < 0.43) {
        this.dragSpinVel += dx * 0.003;
      } else {
        this.nudgeProgress(dy * 0.00115);
      }
    };
    window.addEventListener('touchstart', this._onTouchStart, { passive: true });
    window.addEventListener('touchmove', this._onTouchMove, { passive: true });
  }

  _handleCanvasClick(clientX, clientY) {
    if (this.callbacks.isModalOpen?.()) return;

    const now = performance.now();
    const isDoubleTap = now - this.lastTapTime < 320;
    this.lastTapTime = now;

    // In Peeled Mode or Act 2: double-tap the 3D Reel Monolith to Like ♥! Click outside peeled reel to close!
    if (this.peeledMode || (this.progress >= 0.43 && this.progress < 0.86)) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const stageHit = this.raycaster.intersectObject(this.stageMesh, false);
      if (stageHit.length > 0) {
        if (isDoubleTap) {
          this.callbacks.onDoubleTapLike?.(clientX, clientY);
        }
        return;
      }
      if (this.peeledMode) {
        this.closePeeledReel(true);
      }
      return;
    }

    if (this.progress < 0.43) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.wallMeshes, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        this.openPeeledReel(hitMesh.userData.reelIndex, hitMesh);
      }
    }
  }

  nudgeProgress(delta) {
    this.targetProgress = THREE.MathUtils.clamp(this.targetProgress + delta, 0, 1);
    if (this.reducedMotion) {
      this.progress = this.targetProgress;
    }
  }

  scrollToProgress(p) {
    this.closePeeledReel(false);
    this.targetProgress = THREE.MathUtils.clamp(p, 0, 1);
    if (this.reducedMotion) {
      this.progress = this.targetProgress;
    }
  }

  jumpToAct(actIndex) {
    if (actIndex === 0) this.scrollToProgress(0.0);
    if (actIndex === 1) this.scrollToProgress(0.47);
    if (actIndex === 2) this.scrollToProgress(0.95);
  }

  jumpToReel(reelIndex) {
    const idx = ((reelIndex % this.reels.length) + this.reels.length) % this.reels.length;
    this.closePeeledReel(false);
    const bandStart = 0.44;
    const bandSpan = 0.40;
    const step = bandSpan / this.reels.length;
    const targetP = bandStart + (idx + 0.5) * step;
    this.targetProgress = targetP;
    if (this.reducedMotion) this.progress = targetP;
    this.setActiveReel(idx, true);
  }

  openPeeledReel(reelIndex, sourceMesh = null) {
    if (sourceMesh) {
      sourceMesh.getWorldPosition(this.peelOriginPos);
      sourceMesh.getWorldQuaternion(this.peelOriginQuat);
    } else {
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      this.peelOriginPos.copy(this.camera.position).addScaledVector(forward, 8.5);
      this.peelOriginQuat.copy(this.camera.quaternion);
    }

    this.stageGroup.position.copy(this.peelOriginPos);
    this.stageGroup.quaternion.copy(this.peelOriginQuat);
    this.stageGroup.scale.setScalar(this.peelOriginScale);

    this.peeledMode = true;
    this.peelAmount = 0.001;
    this.setActiveReel(reelIndex, false);
    this.callbacks.onPeelChange?.(true, reelIndex);
  }

  closePeeledReel(notify = true) {
    if (!this.peeledMode) return;
    this.peeledMode = false;
    if (notify) {
      this.callbacks.onPeelChange?.(false, this.activeReelIndex);
    }
  }

  setActiveReel(index, triggerTransition = true) {
    const idx = ((index % this.reels.length) + this.reels.length) % this.reels.length;
    if (idx === this.activeReelIndex && this.stageTransition >= 0.99 && !this.peeledMode) return;

    this.prevReelIndex = this.activeReelIndex;
    this.activeReelIndex = idx;
    this.reelElapsed = 0;

    this.stageMat.uniforms.uTexPrev.value = this.textures[this.prevReelIndex];
    this.stageMat.uniforms.uTexCurr.value = this.textures[this.activeReelIndex];
    this.stageTransition = triggerTransition && !this.reducedMotion ? 0 : 1;

    const preset = THEME_PRESETS[this.themeName];
    const activeAccent = preset.accent || this.reels[idx].accentHex;
    this.targetAccent.set(activeAccent);

    this.callbacks.onReelChange?.(idx);
  }

  stepReel(direction) {
    const nextIdx = (this.activeReelIndex + direction + this.reels.length) % this.reels.length;
    if (this.peeledMode) {
      this.setActiveReel(nextIdx, true);
    } else {
      this.jumpToReel(nextIdx);
    }
  }

  setReelPlaying(playing) {
    this.reelPlaying = playing;
    this.stageMat.uniforms.uPlaying.value = playing ? 1.0 : 0.0;
    this.videos.forEach((v) => {
      if (playing) v.play().catch(() => {});
      else v.pause();
    });
  }

  _resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
  }

  _updateCamera(p, time, dt) {
    const isMobile = window.innerWidth < 960;
    const damp = 1 - Math.exp(-dt * 7.2);
    this.smoothPointer.lerp(this.pointerNdc, damp);

    const parallaxX = this.smoothPointer.x * (isMobile ? 0.10 : 0.26);
    const parallaxY = this.smoothPointer.y * (isMobile ? 0.05 : 0.15);

    let camX = 0;
    let camY = 16.5;
    let camZ = 4.2;
    let lookX = 0;
    let lookY = -2.0;
    let lookZ = 0;
    let baseFov = isMobile ? 53 : 45;

    if (p < 0.44) {
      const t = THREE.MathUtils.smoothstep(p, 0.0, 0.44);
      const spiralAngle = t * Math.PI * 1.35;
      const spiralRadius = THREE.MathUtils.lerp(2.2, 0.85, t);

      camX = Math.sin(spiralAngle) * spiralRadius + parallaxX * 0.55;
      camZ = Math.cos(spiralAngle) * spiralRadius + THREE.MathUtils.lerp(2.1, 3.9, t);
      camY = THREE.MathUtils.lerp(16.2, -14.8, t) + parallaxY * 0.32;

      lookX = parallaxX * 0.22;
      lookY = THREE.MathUtils.lerp(-2.5, -15.1, t);
      lookZ = THREE.MathUtils.lerp(0.0, -1.35, t);
      baseFov = (isMobile ? 53 : 45) + Math.min(Math.abs(this.velocity) * 10, 8);
    } else if (p < 0.86) {
      const t = (p - 0.44) / 0.42;
      const sway = Math.sin(t * Math.PI * 2) * 0.18;
      camX = sway + parallaxX * 0.28;
      // Unobstructed hero framing centered gracefully above the floor light pool!
      camY = (isMobile ? -15.65 : -14.95) + Math.sin(time * 0.4) * 0.04 + parallaxY * 0.14;
      camZ = isMobile ? 6.45 : 5.35;

      lookX = sway * 0.16;
      lookY = isMobile ? -15.82 : -15.05;
      lookZ = -1.35;
      baseFov = isMobile ? 51 : 44;
    } else {
      const t = THREE.MathUtils.smoothstep(p, 0.86, 1.0);
      const ascAngle = t * Math.PI * 0.85;
      camX = Math.sin(ascAngle) * 1.6 + parallaxX * 0.35;
      camY = THREE.MathUtils.lerp(-14.95, 13.5, t);
      camZ = THREE.MathUtils.lerp(5.35, 3.4, t);

      lookX = 0;
      lookY = THREE.MathUtils.lerp(-15.05, 2.5, t);
      lookZ = THREE.MathUtils.lerp(-1.35, 0.0, t);
      baseFov = isMobile ? 53 : 47;
    }

    this.camPosTarget.set(camX, camY, camZ);
    this.camLookTarget.set(lookX, lookY, lookZ);

    const camDamp = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 9.0);
    this.camPosCurrent.lerp(this.camPosTarget, camDamp);
    this.camLookCurrent.lerp(this.camLookTarget, camDamp);

    this.camera.position.copy(this.camPosCurrent);
    this.camera.lookAt(this.camLookCurrent);
    this.camera.fov += (baseFov - this.camera.fov) * (1 - Math.exp(-dt * 7.5));
    this.camera.updateProjectionMatrix();
  }

  _updateHover(time, dt) {
    let nextHovered = this.hoveredMesh;

    if (!this.peeledMode && !this.isDraggingWell && this.progress < 0.43 && !this.callbacks.isModalOpen?.()) {
      if (this.pointerMoved || time - this.lastRaycastTime > 0.05) {
        this.pointerMoved = false;
        this.lastRaycastTime = time;
        this.raycaster.setFromCamera(this.pointer, this.camera);
        const hits = this.raycaster.intersectObjects(this.wallMeshes, false);
        nextHovered = hits.length > 0 ? hits[0].object : null;
      }
    } else {
      nextHovered = null;
    }

    this.hoveredMesh = nextHovered;
    if (this.isDraggingWell) {
      this.canvas.style.cursor = 'grabbing';
    } else if (nextHovered) {
      this.canvas.style.cursor = 'pointer';
    } else {
      this.canvas.style.cursor = 'default';
    }

    const hoverDamp = 1 - Math.exp(-dt * 12);
    for (let i = 0; i < this.wallMeshes.length; i++) {
      const m = this.wallMeshes[i];
      const target = m === nextHovered ? 1.0 : 0.0;
      const cur = m.material.uniforms.uHover.value;
      if (Math.abs(target - cur) > 0.002) {
        m.material.uniforms.uHover.value = cur + (target - cur) * hoverDamp;
      }
    }
  }

  _animate() {
    if (this.disposed) return;
    this.animFrameId = requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.getElapsedTime();

    if (!this.reducedMotion) {
      const stiffness = 20;
      const damping = 9.0;
      const force = (this.targetProgress - this.progress) * stiffness;
      this.velocity += (force - this.velocity * damping) * dt;
      this.progress = THREE.MathUtils.clamp(this.progress + this.velocity * dt, 0, 1);
    } else {
      this.velocity = 0;
    }

    // Decay horizontal drag-to-spin momentum smoothly
    this.dragSpinVel *= Math.exp(-dt * 4.2);

    if (!this.peeledMode && this.progress >= 0.44 && this.progress < 0.86) {
      const bandT = (this.progress - 0.44) / 0.42;
      const idx = Math.min(this.reels.length - 1, Math.floor(bandT * this.reels.length));
      if (idx !== this.activeReelIndex) {
        this.setActiveReel(idx, true);
      }
    }

    // Smooth live color theme interpolation
    const colorDamp = 1 - Math.exp(-dt * 6.0);
    this.currentBg.lerp(this.targetBg, colorDamp);
    this.currentFloorBase.lerp(this.targetFloorBase, colorDamp);
    this.currentRing.lerp(this.targetRing, colorDamp);
    this.currentFrame.lerp(this.targetFrame, colorDamp);
    this.currentAccent.lerp(this.targetAccent, colorDamp);

    this.scene.background.copy(this.currentBg);
    this.floorMat.uniforms.uFloorBase.value.copy(this.currentFloorBase);
    this.floorMat.uniforms.uRingColor.value.copy(this.currentRing);
    this.floorMat.uniforms.uAccent.value.copy(this.currentAccent);
    this.dustMat.uniforms.uAccent.value.copy(this.currentAccent);
    this.dustMat.uniforms.uSecondary.value.copy(this.currentRing);
    this.stageMat.uniforms.uAccent.value.copy(this.currentAccent);
    this.stageMat.uniforms.uFrameBase.value.copy(this.currentFrame);
    this.auraMat.uniforms.uAccent.value.copy(this.currentAccent);
    this.auraMat.uniforms.uSecondary.value.copy(this.currentRing);
    this.haloStage.setColors(this.currentAccent, this.currentRing);

    for (let i = 0; i < this.ledgeMaterials.length; i++) {
      this.ledgeMaterials[i].color.copy(this.currentRing);
    }

    if (this.stageTransition < 1.0) {
      this.stageTransition = Math.min(1.0, this.stageTransition + dt * 2.1);
    }
    this.stageMat.uniforms.uTransition.value = this.stageTransition;
    this.stageMat.uniforms.uTime.value = time;
    this.stageMat.uniforms.uTilt.value.copy(this.smoothPointer);
    this.auraMat.uniforms.uTime.value = time;

    if (this.reelPlaying && (this.peeledMode || (this.progress >= 0.43 && this.progress < 0.86))) {
      const dur = this.reels[this.activeReelIndex].durationSec || 24;
      this.reelElapsed = (this.reelElapsed + dt) % dur;
      this.callbacks.onReelProgress?.(this.reelElapsed / dur);
    }

    const spinBrake = 1.0 - this.peelAmount * 0.78;
    const velBoost = this.velocity * 3.2;
    for (let r = 0; r < this.rings.length; r++) {
      const ring = this.rings[r];
      ring.rotation.y += (ring.userData.baseSpeed * spinBrake + velBoost * (0.36 + r * 0.1) + this.dragSpinVel) * dt;
    }

    this._updateCamera(this.progress, time, dt);
    this._updateHover(time, dt);

    const targetPeel = this.peeledMode ? 1.0 : 0.0;
    const peelDamp = 1 - Math.exp(-dt * 8.2);
    this.peelAmount += (targetPeel - this.peelAmount) * peelDamp;
    if (!this.peeledMode && this.peelAmount < 0.008) this.peelAmount = 0;

    const act2Visibility =
      THREE.MathUtils.smoothstep(this.progress, 0.39, 0.46) *
      (1.0 - THREE.MathUtils.smoothstep(this.progress, 0.84, 0.90));
    const stageAlpha = Math.max(act2Visibility, this.peelAmount);

    this.stageGroup.visible = stageAlpha > 0.01;
    this.stageMat.uniforms.uOpacity.value = stageAlpha;
    this.auraMat.uniforms.uOpacity.value = stageAlpha;

    const isMobile = window.innerWidth < 960;

    if (this.peelAmount > 0.008) {
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);
      const dist = isMobile ? 7.6 : 6.5;
      const verticalOffset = isMobile ? 0.65 : -0.05;

      const targetPos = this.camera.position
        .clone()
        .addScaledVector(forward, dist)
        .addScaledVector(up, verticalOffset);

      // Subtle Apple 3D hover tilt applied gently when fully unrolled
      const tiltEuler = new THREE.Euler(
        this.smoothPointer.y * -0.075 * this.peelAmount,
        this.smoothPointer.x * 0.105 * this.peelAmount,
        0,
        'YXZ'
      );
      const targetQuat = this.camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(tiltEuler));

      const ease = 1 - Math.pow(1 - this.peelAmount, 3);
      this.stageGroup.position.lerpVectors(this.peelOriginPos, targetPos, ease);
      this.stageGroup.quaternion.slerpQuaternions(this.peelOriginQuat, targetQuat, ease);
      const s = THREE.MathUtils.lerp(this.peelOriginScale, isMobile ? 0.92 : 1.0, ease);
      this.stageGroup.scale.setScalar(s);
      this.stageMat.uniforms.uUnroll.value = THREE.MathUtils.smoothstep(this.peelAmount, 0.06, 0.92);
    } else {
      // Unobstructed floating Hero Monolith hovering gracefully over the kinetic halo stage!
      const floatY = Math.sin(time * 1.05) * 0.075;
      this.stageGroup.position.set(0, -14.92 + floatY, -1.35);
      this.stageGroup.rotation.set(
        this.smoothPointer.y * -0.065,
        this.smoothPointer.x * 0.10,
        0
      );
      this.stageGroup.scale.setScalar(1.0);
      this.stageMat.uniforms.uUnroll.value = THREE.MathUtils.smoothstep(act2Visibility, 0.15, 0.85);
    }

    const wallDim = Math.max(act2Visibility * 0.80, this.peelAmount * 0.92);
    for (let i = 0; i < this.wallMeshes.length; i++) {
      const u = this.wallMeshes[i].material.uniforms;
      u.uTime.value = time;
      u.uVelocity.value = this.velocity;
      u.uDim.value = wallDim;
      u.uFogColor.value.copy(this.currentBg);
      u.uFrameBase.value.copy(this.currentFrame);
      u.uAccent.value.copy(this.currentAccent);
    }

    this.floorMat.uniforms.uTime.value = time;
    this.dustMat.uniforms.uTime.value = time;
    this.haloStage.update(time, dt, this.velocity);

    this.callbacks.onFrame?.({
      progress: this.progress,
      velocity: this.velocity,
      peeledMode: this.peeledMode
    });

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.animFrameId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('wheel', this._onWheel);
    window.removeEventListener('touchstart', this._onTouchStart);
    window.removeEventListener('touchmove', this._onTouchMove);
    this.haloStage.dispose();
    this.renderer.dispose();
  }
}
