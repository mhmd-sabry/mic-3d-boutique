import * as THREE from 'three';

const BEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const BEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uSecondary;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // Soft upward volumetric mist cone — strongest at floor, dissolves seamlessly upward
    float verticalFade = pow(1.0 - vUv.y, 1.9) * smoothstep(0.0, 0.12, vUv.y);
    float edgeSoft = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.45);
    float pulse = 0.88 + 0.12 * sin(uTime * 1.1);
    vec3 col = mix(uSecondary, uAccent, 0.42);
    float alpha = verticalFade * edgeSoft * 0.16 * pulse;
    gl_FragColor = vec4(col, alpha);
  }
`;

const RING_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const RING_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float rim = 0.45 + 0.55 * pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 1.5);
    gl_FragColor = vec4(uColor * (0.9 + rim * 0.6), uOpacity);
  }
`;

/**
 * Architectural Kinetic Halo Stage at the base of the DSABRY 3D Rotunda.
 * Replaces obstructing silhouettes with unobstructed luxury hardware-reveal lighting:
 * - Concentric precision orbital light filaments
 * - Volumetric upward light shaft
 * - Subtle rotating kinetic motion responding to scroll velocity
 */
export function createHaloStage() {
  const root = new THREE.Group();

  const accentColor = new THREE.Color('#FA1A92');
  const secondaryColor = new THREE.Color('#4F724D');

  // 1. Subtle volumetric light beam rising gently from the rotunda floor
  const beamGeo = new THREE.CylinderGeometry(3.4, 1.35, 11.5, 48, 1, true);
  const beamMat = new THREE.ShaderMaterial({
    vertexShader: BEAM_VERTEX_SHADER,
    fragmentShader: BEAM_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uAccent: { value: accentColor.clone() },
      uSecondary: { value: secondaryColor.clone() },
      uTime: { value: 0 }
    }
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.y = 5.75;
  root.add(beamMesh);

  // 2. Precision orbital kinetic rings hovering just above the reflective floor
  const outerRingGeo = new THREE.TorusGeometry(2.65, 0.014, 12, 96);
  outerRingGeo.rotateX(Math.PI / 2);
  const outerRingMat = new THREE.ShaderMaterial({
    vertexShader: RING_VERTEX_SHADER,
    fragmentShader: RING_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: secondaryColor.clone() },
      uOpacity: { value: 0.48 }
    }
  });
  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRing.position.y = 0.08;
  root.add(outerRing);

  const midRingGeo = new THREE.TorusGeometry(1.92, 0.012, 12, 84);
  midRingGeo.rotateX(Math.PI / 2);
  const midRingMat = outerRingMat.clone();
  midRingMat.uniforms.uColor.value = accentColor.clone();
  midRingMat.uniforms.uOpacity.value = 0.62;
  const midRing = new THREE.Mesh(midRingGeo, midRingMat);
  midRing.position.y = 0.16;
  root.add(midRing);

  const innerRingGeo = new THREE.TorusGeometry(1.22, 0.01, 12, 72);
  innerRingGeo.rotateX(Math.PI / 2);
  const innerRingMat = outerRingMat.clone();
  innerRingMat.uniforms.uColor.value = new THREE.Color('#ffffff');
  innerRingMat.uniforms.uOpacity.value = 0.28;
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.position.y = 0.05;
  root.add(innerRing);

  return {
    root,
    setColors(accent, secondary) {
      beamMat.uniforms.uAccent.value.copy(accent);
      beamMat.uniforms.uSecondary.value.copy(secondary);
      outerRingMat.uniforms.uColor.value.copy(secondary);
      midRingMat.uniforms.uColor.value.copy(accent);
    },
    update(time, dt, velocity = 0) {
      beamMat.uniforms.uTime.value = time;
      const boost = 1 + Math.min(Math.abs(velocity) * 5, 4);
      outerRing.rotation.y += dt * 0.14 * boost;
      midRing.rotation.y -= dt * 0.22 * boost;
      midRing.rotation.z = Math.sin(time * 0.5) * 0.035;
      innerRing.rotation.y += dt * 0.3 * boost;
    },
    dispose() {
      beamGeo.dispose();
      beamMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      midRingGeo.dispose();
      midRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
    }
  };
}
