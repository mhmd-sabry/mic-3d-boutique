import * as THREE from 'three';

const ROOM_W = 6.4;
const ROOM_D = 6.4;
const ROOM_H = 3.4;

const WALL_YAW = {
  right: -Math.PI * 0.48,
  back: 0,
  left: Math.PI * 0.48
};

/**
 * Converts normalized wall UV coordinates (u: 0 left -> 1 right, v: 0 bottom -> 1 top)
 * to exact 3D world position + inward normal inside the U-shaped boutique.
 */
export function wallUVToWorld(wall, u = 0.5, v = 0.5) {
  const cu = THREE.MathUtils.clamp(u, 0.04, 0.96);
  const cv = THREE.MathUtils.clamp(v, 0.06, 0.94);

  if (wall === 'right') {
    // rotation.y = -PI/2 -> local +X points toward +Z (back wall is left u=0, entrance is right u=1)
    return {
      pos: new THREE.Vector3(ROOM_W / 2, cv * ROOM_H, (cu - 0.5) * ROOM_D),
      normal: new THREE.Vector3(-1, 0, 0)
    };
  }
  if (wall === 'left') {
    // rotation.y = +PI/2 -> local +X points toward -Z (entrance is left u=0, back wall is right u=1)
    return {
      pos: new THREE.Vector3(-ROOM_W / 2, cv * ROOM_H, (0.5 - cu) * ROOM_D),
      normal: new THREE.Vector3(1, 0, 0)
    };
  }
  // Back wall (z = -ROOM_D / 2, rotation.y = 0)
  return {
    pos: new THREE.Vector3((cu - 0.5) * ROOM_W, cv * ROOM_H, -ROOM_D / 2),
    normal: new THREE.Vector3(0, 0, 1)
  };
}

function createMarbleFloorTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Warm cream boutique marble base
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#ebe6df');
  grad.addColorStop(0.5, '#f2eee8');
  grad.addColorStop(1, '#e4dfd7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle marble veins
  ctx.strokeStyle = 'rgba(165, 155, 142, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (Math.random() - 0.3) * 90;
      y += (Math.random() - 0.3) * 90;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Tile grout lines (2x2 large marble slabs)
  ctx.strokeStyle = 'rgba(120, 112, 102, 0.24)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, size - 3, size - 3);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export class BoutiqueScene {
  constructor(canvas, reels = [], callbacks = {}) {
    this.canvas = canvas;
    this.reels = reels;
    this.callbacks = callbacks;

    this.theme = 'emerald';
    this.entered = false;
    this.zoomMode = false;
    this.activeReelIndex = 0;
    this.activeWall = 'back';

    // Smooth camera state
    this.targetYaw = 0;
    this.currentYaw = 0;
    this.targetPitch = 0.0;
    this.currentPitch = 0.0;
    this.currentCamPos = new THREE.Vector3(0, 1.62, 3.0);
    this.targetCamPos = new THREE.Vector3(0, 1.62, 3.0);
    this.currentLookAt = new THREE.Vector3(0, 1.68, -3.2);
    this.targetLookAt = new THREE.Vector3(0, 1.68, -3.2);
    this.currentFov = 58;
    this.targetFov = 58;

    this.isDragging = false;
    this.dragMoved = false;
    this.dragLast = { x: 0, y: 0 };
    this.hasInteracted = false;

    this.projectedVec = new THREE.Vector3();
    this.clock = new THREE.Clock();
    this.rafId = null;

    this._initThree();
    this._buildRoom();
    this._bindEvents();
    this._animate();
  }

  _initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#072219');
    this.scene.fog = new THREE.Fog('#072219', 8.5, 16.5);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const isPortrait = w / Math.max(1, h) < 0.85;
    this.baseFov = isPortrait ? 74 : 56;
    this.currentFov = this.baseFov;
    this.targetFov = this.baseFov;

    this.camera = new THREE.PerspectiveCamera(this.baseFov, w / Math.max(1, h), 0.1, 40);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    this.renderer.setSize(w, h, false);
    this.maxAniso = this.renderer.capabilities.getMaxAnisotropy?.() || 4;
  }

  _loadWallTexture(url) {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.maxAniso);
    return tex;
  }

  _buildRoom() {
    // Balanced warm interior lighting
    const ambient = new THREE.AmbientLight(0xfffaf2, 0.92);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xfff6e8, 0x303632, 0.52);
    this.scene.add(hemi);

    const mainSpot = new THREE.PointLight(0xffeed6, 3.2, 11, 1.3);
    mainSpot.position.set(0, 2.75, 0.2);
    this.scene.add(mainSpot);

    // Subtle iconic Mic pink neon edge glow near entrance-left
    const pinkGlow = new THREE.PointLight(0xfa1a92, 1.8, 5.2, 1.7);
    pinkGlow.position.set(-2.55, 1.5, 2.35);
    this.scene.add(pinkGlow);
    this.pinkGlow = pinkGlow;

    const wallMatProps = {
      roughness: 0.88,
      metalness: 0.02
    };

    // Back Wall (Sunglasses, Arched Mirror, Men's Wallets, Watches, Clutches)
    const backGeo = new THREE.PlaneGeometry(ROOM_W, ROOM_H);
    const backMat = new THREE.MeshBasicMaterial({
      map: this._loadWallTexture('./media/store/wall-back.jpg')
    });
    const backWall = new THREE.Mesh(backGeo, backMat);
    backWall.position.set(0, ROOM_H / 2, -ROOM_D / 2);
    this.scene.add(backWall);

    // Right Wall (Gold Necklaces, Watches Tray, Stanley Mugs, Mic Sign)
    const sideGeo = new THREE.PlaneGeometry(ROOM_D, ROOM_H);
    const rightMat = new THREE.MeshBasicMaterial({
      map: this._loadWallTexture('./media/store/wall-right.jpg')
    });
    const rightWall = new THREE.Mesh(sideGeo, rightMat);
    rightWall.position.set(ROOM_W / 2, ROOM_H / 2, 0);
    rightWall.rotation.y = -Math.PI / 2;
    this.scene.add(rightWall);

    // Left Wall (Caps & Beanies, Hair Bows, Scrunchies, Charms, White Bins)
    const leftMat = new THREE.MeshBasicMaterial({
      map: this._loadWallTexture('./media/store/wall-left.jpg')
    });
    const leftWall = new THREE.Mesh(sideGeo, leftMat);
    leftWall.position.set(-ROOM_W / 2, ROOM_H / 2, 0);
    leftWall.rotation.y = Math.PI / 2;
    this.scene.add(leftWall);

    // Warm cream marble tiled floor
    const floorTex = createMarbleFloorTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.34,
      metalness: 0.08,
      ...wallMatProps
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0);
    this.scene.add(floor);

    // Warm boutique plaster ceiling
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM_W, ROOM_D),
      new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.92 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, ROOM_H, 0);
    this.scene.add(ceiling);

    // Brushed gold vertical corner trim strips connecting the U-shaped walls
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xc8a468,
      metalness: 0.78,
      roughness: 0.32
    });
    const trimGeo = new THREE.BoxGeometry(0.06, ROOM_H, 0.06);
    const leftCorner = new THREE.Mesh(trimGeo, goldMat);
    leftCorner.position.set(-ROOM_W / 2 + 0.02, ROOM_H / 2, -ROOM_D / 2 + 0.02);
    const rightCorner = new THREE.Mesh(trimGeo, goldMat);
    rightCorner.position.set(ROOM_W / 2 - 0.02, ROOM_H / 2, -ROOM_D / 2 + 0.02);
    this.scene.add(leftCorner, rightCorner);

    // Glowing pink neon vertical bar near front-left entrance (signature Mic vibe)
    const neonBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 2.2, 0.035),
      new THREE.MeshBasicMaterial({ color: 0xfa1a92 })
    );
    neonBar.position.set(-ROOM_W / 2 + 0.04, 1.35, ROOM_D / 2 - 0.15);
    this.scene.add(neonBar);

    // Iconic black ceiling track rail & two warm copper dome pendant lamps
    const trackMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.5, metalness: 0.6 });
    const railBack = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.045, 0.045), trackMat);
    railBack.position.set(0, ROOM_H - 0.12, -1.6);
    this.scene.add(railBack);

    const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 3.8), trackMat);
    railLeft.position.set(-2.2, ROOM_H - 0.12, 0.1);
    this.scene.add(railLeft);

    const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 3.8), trackMat);
    railRight.position.set(2.2, ROOM_H - 0.12, 0.1);
    this.scene.add(railRight);

    const copperOuter = new THREE.MeshStandardMaterial({ color: 0x201c1a, roughness: 0.45, metalness: 0.65, side: THREE.DoubleSide });
    const copperInner = new THREE.MeshStandardMaterial({
      color: 0xc27747,
      emissive: 0x5c2f14,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.78,
      side: THREE.DoubleSide
    });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff1d6 });

    const createPendant = (x, y, z) => {
      const g = new THREE.Group();
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, ROOM_H - y, 8), trackMat);
      cord.position.y = (ROOM_H - y) / 2;
      g.add(cord);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), copperOuter);
      dome.scale.y = 0.72;
      g.add(dome);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.305, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), copperInner);
      inner.scale.y = 0.72;
      g.add(inner);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), bulbMat);
      bulb.position.y = -0.02;
      g.add(bulb);
      g.position.set(x, y, z);
      this.scene.add(g);
    };
    createPendant(-0.65, 2.75, -0.85);
    createPendant(0.65, 2.82, 0.65);

    // Subtle low warm-oak center boutique island for natural 3D depth/parallax
    const islandGroup = new THREE.Group();
    const oakMat = new THREE.MeshStandardMaterial({ color: 0x9b7752, roughness: 0.78, metalness: 0.05 });
    const islandBase = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.58, 1.35), oakMat);
    islandBase.position.y = 0.29;
    islandGroup.add(islandBase);

    const islandTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.06, 1.45),
      new THREE.MeshStandardMaterial({ color: 0xdfd5c7, roughness: 0.42, metalness: 0.1 })
    );
    islandTop.position.y = 0.61;
    islandGroup.add(islandTop);

    const trimRing = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.025, 1.47), goldMat);
    trimRing.position.y = 0.58;
    islandGroup.add(trimRing);

    islandGroup.position.set(-0.25, 0, -0.65);
    this.scene.add(islandGroup);

    // Glowing 3D focus ring that hugs whichever shelf item is zoomed into
    this.focusRingGroup = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.014, 16, 48),
      new THREE.MeshBasicMaterial({ color: 0xfa1a92, transparent: true, opacity: 0.92 })
    );
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.008, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    );
    this.focusRingGroup.add(outerRing, innerRing);
    this.focusRingGroup.visible = false;
    this.scene.add(this.focusRingGroup);
  }

  _bindEvents() {
    this._onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isPortrait = w / Math.max(1, h) < 0.85;
      this.baseFov = isPortrait ? 74 : 56;
      if (!this.zoomMode) this.targetFov = this.baseFov;
      this.camera.aspect = w / Math.max(1, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', this._onResize);

    this._onPointerDown = (e) => {
      if (this.callbacks.isModalOpen?.() || this.zoomMode) return;
      if (e.target !== this.canvas) return;
      this.isDragging = true;
      this.dragMoved = false;
      this.dragLast.x = e.clientX;
      this.dragLast.y = e.clientY;
    };
    this.canvas.addEventListener('pointerdown', this._onPointerDown);

    this._onPointerMove = (e) => {
      if (!this.isDragging || this.zoomMode || this.callbacks.isModalOpen?.()) return;
      const dx = e.clientX - this.dragLast.x;
      const dy = e.clientY - this.dragLast.y;
      if (Math.hypot(dx, dy) > 3) {
        this.dragMoved = true;
        if (!this.hasInteracted) {
          this.hasInteracted = true;
          this.callbacks.onFirstInteract?.();
        }
      }
      this.dragLast.x = e.clientX;
      this.dragLast.y = e.clientY;

      const sens = window.innerWidth < 640 ? 0.0046 : 0.0034;
      this.targetYaw = THREE.MathUtils.clamp(this.targetYaw + dx * sens, -Math.PI * 0.58, Math.PI * 0.58);
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch - dy * sens * 0.45, -0.22, 0.22);
      this._syncActiveWallFromYaw();
    };
    window.addEventListener('pointermove', this._onPointerMove);

    this._onPointerUp = () => {
      this.isDragging = false;
    };
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);

    this._onWheel = (e) => {
      if (this.callbacks.isModalOpen?.() || this.zoomMode) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY * 0.55;
      this.targetYaw = THREE.MathUtils.clamp(this.targetYaw - delta * 0.0022, -Math.PI * 0.58, Math.PI * 0.58);
      if (!this.hasInteracted) {
        this.hasInteracted = true;
        this.callbacks.onFirstInteract?.();
      }
      this._syncActiveWallFromYaw();
    };
    this.canvas.addEventListener('wheel', this._onWheel, { passive: true });
  }

  _syncActiveWallFromYaw() {
    let nextWall = 'back';
    if (this.targetYaw < -0.52) nextWall = 'right';
    else if (this.targetYaw > 0.52) nextWall = 'left';

    if (nextWall !== this.activeWall) {
      this.activeWall = nextWall;
      this.callbacks.onWallChange?.(nextWall);
    }
  }

  enterStore() {
    this.entered = true;
    this.zoomMode = false;
    this.focusRingGroup.visible = false;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.activeWall = 'back';
    this.callbacks.onWallChange?.('back');
    this.callbacks.onZoomChange?.(false, this.activeReelIndex);
  }

  focusWall(wallKey) {
    if (!(wallKey in WALL_YAW)) return;
    this.zoomMode = false;
    this.focusRingGroup.visible = false;
    this.targetYaw = WALL_YAW[wallKey];
    this.targetPitch = 0;
    this.activeWall = wallKey;
    this.targetFov = this.baseFov;
    this.callbacks.onWallChange?.(wallKey);
    this.callbacks.onZoomChange?.(false, this.activeReelIndex);
  }

  zoomToProduct(reelIndex) {
    const safeIdx = Math.max(0, Math.min(reelIndex, this.reels.length - 1));
    const reel = this.reels[safeIdx];
    if (!reel) return;

    this.activeReelIndex = safeIdx;
    this.zoomMode = true;
    this.activeWall = reel.wall || 'back';

    const { pos, normal } = wallUVToWorld(reel.wall || 'back', reel.wallU ?? 0.5, reel.wallV ?? 0.5);
    const isPortrait = window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
    const zoomDist = isPortrait ? 1.85 : 1.6;

    // Pull camera straight toward the product on the real wall shelf
    this.targetCamPos.copy(pos).addScaledVector(normal, zoomDist);
    this.targetCamPos.y = THREE.MathUtils.clamp(pos.y - 0.14, 0.85, 2.6);
    this.targetLookAt.copy(pos);
    this.targetLookAt.y = Math.max(0.55, pos.y - 0.12);
    this.targetFov = Math.max(36, this.baseFov - 14);

    // Orient glowing 3D focus ring flush against the wall
    this.focusRingGroup.position.copy(pos).addScaledVector(normal, 0.035);
    this.focusRingGroup.lookAt(pos.clone().add(normal));
    this.focusRingGroup.visible = true;

    this.callbacks.onWallChange?.(this.activeWall);
    this.callbacks.onZoomChange?.(true, safeIdx);
  }

  exitZoom() {
    if (!this.zoomMode) return;
    this.zoomMode = false;
    this.focusRingGroup.visible = false;
    this.targetFov = this.baseFov;
    this.targetYaw = WALL_YAW[this.activeWall] ?? 0;
    this.targetPitch = 0;
    this.callbacks.onZoomChange?.(false, this.activeReelIndex);
  }

  stepProduct(delta) {
    if (!this.reels.length) return;
    const next = (this.activeReelIndex + delta + this.reels.length) % this.reels.length;
    this.zoomToProduct(next);
  }

  setTheme(themeName) {
    this.theme = themeName;
    const bgHex = themeName === 'bronze' ? '#14110e' : '#072219';
    this.scene.background.set(bgHex);
    this.scene.fog.color.set(bgHex);
    if (this.pinkGlow) {
      this.pinkGlow.color.set(themeName === 'bronze' ? '#e59d65' : '#fa1a92');
    }
  }

  reloadReels(newReels, focusIdx = 0) {
    this.reels = newReels;
    this.activeReelIndex = Math.max(0, Math.min(focusIdx, newReels.length - 1));
    if (this.zoomMode && this.reels[this.activeReelIndex]) {
      this.zoomToProduct(this.activeReelIndex);
    }
  }

  // Compatibility alias for UI / Admin calls
  jumpToReel(idx) {
    this.zoomToProduct(idx);
  }

  _updateCamera(dt) {
    const damp = 1 - Math.exp(-5.4 * dt);

    if (!this.zoomMode) {
      this.currentYaw = THREE.MathUtils.lerp(this.currentYaw, this.targetYaw, damp);
      this.currentPitch = THREE.MathUtils.lerp(this.currentPitch, this.targetPitch, damp);

      // Adaptive camera offset keeps comfortable viewing distance from every wall in the U-room
      const isPortrait = window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
      const camZ = this.entered ? (isPortrait ? 2.85 : 1.75) : 3.05;
      const camX = -0.45 * Math.sin(this.currentYaw);
      const camY = 1.66;
      this.targetCamPos.set(camX, camY, camZ);

      const lookDist = 4.6;
      this.targetLookAt.set(
        camX - Math.sin(this.currentYaw) * Math.cos(this.currentPitch) * lookDist,
        camY + Math.sin(this.currentPitch) * lookDist + 0.02,
        camZ - Math.cos(this.currentYaw) * Math.cos(this.currentPitch) * lookDist
      );
      this.targetFov = this.baseFov;
    }

    this.currentCamPos.lerp(this.targetCamPos, damp);
    this.currentLookAt.lerp(this.targetLookAt, damp);
    this.currentFov = THREE.MathUtils.lerp(this.currentFov, this.targetFov, damp);

    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }

  _projectPins() {
    if (!this.callbacks.onPinsProject) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);

    const projected = this.reels.map((reel, idx) => {
      const { pos, normal } = wallUVToWorld(reel.wall || 'back', reel.wallU ?? 0.5, reel.wallV ?? 0.5);
      // Offset slightly inward from wall so pins float naturally in front of shelves
      const worldPt = pos.clone().addScaledVector(normal, 0.08);
      const toPt = worldPt.clone().sub(this.camera.position).normalize();
      const inFront = toPt.dot(camDir) > 0.15;

      this.projectedVec.copy(worldPt).project(this.camera);
      const rawX = (this.projectedVec.x * 0.5 + 0.5) * w;
      const y = (-this.projectedVec.y * 0.5 + 0.5) * h;
      const onScreen =
        inFront &&
        this.projectedVec.z >= -1 &&
        this.projectedVec.z <= 1 &&
        rawX >= 20 &&
        rawX <= w - 20 &&
        y >= 68 &&
        y <= h - 108;
      const x = THREE.MathUtils.clamp(rawX, 58, w - 58);

      return { idx, id: reel.id, x, y, visible: onScreen, wall: reel.wall || 'back' };
    });

    this.callbacks.onPinsProject(projected);
  }

  _animate() {
    this.rafId = requestAnimationFrame(() => this._animate());
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    this._updateCamera(dt);

    if (this.focusRingGroup.visible) {
      const pulse = 1 + Math.sin(elapsed * 3.8) * 0.08;
      this.focusRingGroup.scale.setScalar(pulse);
    }

    this.renderer.render(this.scene, this.camera);
    this._projectPins();
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('wheel', this._onWheel);
    this.renderer?.dispose();
  }
}
