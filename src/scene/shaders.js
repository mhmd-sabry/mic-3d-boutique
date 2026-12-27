export const WALL_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vec4 mvPos = viewMatrix * worldPos;
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const WALL_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uPhase;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uDim;
  uniform float uFloorGlow;
  uniform vec3 uAccent;
  uniform vec3 uFogColor;
  uniform vec3 uFrameBase;

  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vWorldPos;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float cornerDist = roundedBoxSDF(centered, vec2(0.492, 0.492), 0.068);
    float aa = max(fwidth(cornerDist), 0.0022);
    float alphaMask = 1.0 - smoothstep(-aa, aa, cornerDist);
    if (alphaMask < 0.01) discard;

    // Gentle living Ken Burns breathing inside each curved reel
    float breath = sin(uTime * 0.34 + uPhase) * 0.016;
    float panY = cos(uTime * 0.25 + uPhase * 1.2) * 0.009;
    float zoom = 1.04 + breath;
    vec2 sampleUv = (vUv - 0.5) / zoom + 0.5 + vec2(0.0, panY);

    float speed = clamp(abs(uVelocity), 0.0, 1.2);
    vec2 streakOffset = vec2(0.0, uVelocity * 0.015);
    vec3 col = texture2D(uTexture, clamp(sampleUv, 0.002, 0.998)).rgb;
    if (speed > 0.08) {
      vec3 s1 = texture2D(uTexture, clamp(sampleUv + streakOffset, 0.002, 0.998)).rgb;
      vec3 s2 = texture2D(uTexture, clamp(sampleUv - streakOffset, 0.002, 0.998)).rgb;
      col = mix(col, (col + s1 + s2) / 3.0, clamp(speed * 0.42, 0.0, 0.38));
    }

    // Subtle Apple crystal glass reflection sweep
    float sheenPos = fract(uTime * 0.055 + uPhase * 0.17) * 2.8 - 0.9;
    float sheen = smoothstep(0.24, 0.0, abs((vUv.x * 0.72 + vUv.y * 0.48) - sheenPos));
    col += vec3(1.0) * sheen * (0.04 + uHover * 0.10);

    // Architectural top/bottom recess ambient occlusion so tiles feel inset into the rotunda
    float topAO = smoothstep(1.0, 0.88, vUv.y);
    float botAO = smoothstep(0.0, 0.12, vUv.y);
    col *= (0.84 + 0.16 * topAO * botAO);

    // Subtle top reel progress hairline
    float reelProg = fract(uTime * 0.05 + uPhase * 0.23);
    float topBar = smoothstep(0.974, 0.978, vUv.y) * smoothstep(0.988, 0.982, vUv.y);
    float barFill = step(vUv.x, reelProg);
    col = mix(col, mix(vec3(1.0), uAccent, 0.38), topBar * (0.14 + barFill * 0.46));

    // Floor glow bounce on lower tiers
    float bottomWarmth = smoothstep(2.0, -16.0, vWorldPos.y) * uFloorGlow;
    col += uAccent * bottomWarmth * 0.07;

    // Precision specular glass edge rim (brightens softly on pointer hover)
    float rimLine = smoothstep(-0.013, -0.001, cornerDist);
    vec3 rimColor = mix(mix(uFrameBase, vec3(1.0), 0.28), mix(vec3(1.0), uAccent, 0.65), uHover);
    col = mix(col, rimColor, rimLine * (0.30 + uHover * 0.66));
    col *= (1.0 + uHover * 0.24);

    // Rich depth fog
    float fogFactor = smoothstep(11.0, 35.0, vDepth);
    col = mix(col, uFogColor, fogFactor * 0.84);

    // Clean focus falloff when foreground monolith is open
    col = mix(col, uFogColor * 0.82, uDim * 0.74);

    gl_FragColor = vec4(col, alphaMask * (1.0 - uDim * 0.34));
  }
`;

export const STAGE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aCurvedPos;
  uniform float uUnroll;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 morphed = mix(aCurvedPos, position, uUnroll);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(morphed, 1.0);
  }
`;

export const STAGE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexPrev;
  uniform sampler2D uTexCurr;
  uniform float uTransition;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPlaying;
  uniform vec2 uTilt;
  uniform vec3 uAccent;
  uniform vec3 uFrameBase;

  varying vec2 vUv;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    // Flagship Apple hardware squircle corner radius with retina fwidth anti-aliasing
    float cornerDist = roundedBoxSDF(centered, vec2(0.494, 0.494), 0.064);
    float aa = max(fwidth(cornerDist), 0.0018);
    float alphaMask = 1.0 - smoothstep(-aa, aa, cornerDist);
    if (alphaMask < 0.01) discard;

    float motionScale = mix(0.0, 1.0, uPlaying);
    float breath = sin(uTime * 0.42) * 0.014 * motionScale;
    float panY = cos(uTime * 0.28) * 0.008 * motionScale;
    // Subtle inner parallax depth shift synced to 3D pointer tilt (Apple TV / VisionOS poster feel!)
    vec2 parallaxShift = uTilt * -0.018;
    vec2 sampleUv = (vUv - 0.5) / (1.04 + breath) + 0.5 + vec2(0.0, panY) + parallaxShift;
    sampleUv = clamp(sampleUv, 0.002, 0.998);

    // Silky 13-slit Zoetrope optical shutter transition
    float slits = 13.0;
    float slitCoord = fract(vUv.x * slits);
    float slitIndex = floor(vUv.x * slits) / slits;

    float t = clamp(uTransition, 0.0, 1.0);
    float localT = smoothstep(slitIndex * 0.26, slitIndex * 0.26 + 0.74, t);
    float slitMask = smoothstep(localT - 0.075, localT + 0.075, slitCoord);

    vec3 prevCol = texture2D(uTexPrev, sampleUv).rgb;
    vec3 currCol = texture2D(uTexCurr, sampleUv).rgb;
    vec3 col = mix(currCol, prevCol, slitMask);

    // Subtle specular gleam along shutter slits
    float transPeak = sin(t * 3.14159265);
    float edgeGleam = smoothstep(0.14, 0.0, abs(slitCoord - localT)) * transPeak;
    col += mix(vec3(1.0), uAccent, 0.5) * edgeGleam * 0.36;

    // Interactive Apple glass specular reflection reacting to pointer tilt!
    vec2 glareCenter = vec2(0.5 + uTilt.x * 0.55, 0.72 + uTilt.y * 0.45);
    float glare = smoothstep(0.68, 0.0, length((vUv - glareCenter) * vec2(1.0, 1.55)));
    col += vec3(1.0) * glare * 0.075;

    // Subtle top & side chamfered titanium-glass rim
    float topHighlight = smoothstep(0.96, 1.0, vUv.y) * smoothstep(0.48, 0.0, abs(centered.x));
    col += vec3(1.0) * topHighlight * 0.12;

    float border = smoothstep(-0.009, -0.001, cornerDist);
    vec3 rimCol = mix(vec3(1.0), uAccent, 0.22);
    col = mix(col, rimCol, border * 0.52);

    gl_FragColor = vec4(col, alphaMask * uOpacity);
  }
`;

export const HALO_AURA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const HALO_AURA_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uSecondary;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p * vec2(1.15, 0.85));
    float aura = exp(-d * d * 2.4) * (0.9 + 0.1 * sin(uTime * 1.2));
    vec3 col = mix(uSecondary, uAccent, smoothstep(1.1, 0.1, d) * 0.65);
    gl_FragColor = vec4(col, aura * 0.34 * uOpacity);
  }
`;

export const FLOOR_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const FLOOR_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uFloorBase;
  uniform vec3 uRingColor;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz;
    float r = length(p);

    // Mirror-polished obsidian/emerald floor reflecting the overhead floating stage aura
    float pool = exp(-r * r * 0.055);
    float innerHot = exp(-r * r * 0.28) * (0.9 + 0.1 * sin(uTime * 1.1));
    float frontReflection = exp(-length((p - vec2(0.0, -1.65)) * vec2(0.75, 0.45)) * 1.2);

    vec3 col = uFloorBase
             + uRingColor * pool * 0.32
             + uAccent * innerHot * 0.36
             + mix(uRingColor, uAccent, 0.45) * frontReflection * 0.22;

    // Razor-thin architectural floor rings
    float ring1 = smoothstep(0.025, 0.0, abs(r - 2.65));
    float ring2 = smoothstep(0.028, 0.0, abs(r - 4.45));
    float ring3 = smoothstep(0.032, 0.0, abs(r - 6.6));
    col += mix(uRingColor, vec3(1.0), 0.15) * (ring1 * 0.34 + ring2 * 0.22 + ring3 * 0.14);

    float fade = smoothstep(11.0, 4.5, r);
    gl_FragColor = vec4(col, fade);
  }
`;

export const DUST_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  attribute float aScale;
  attribute float aSpeed;
  varying float vAlpha;
  varying float vMix;

  void main() {
    vec3 pos = position;
    pos.y = mod(pos.y + uTime * aSpeed + 18.0, 34.0) - 18.0;
    pos.x += sin(uTime * 0.32 + pos.y * 0.3) * 0.22;
    pos.z += cos(uTime * 0.28 + pos.y * 0.26) * 0.22;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * (150.0 / max(-mvPos.z, 2.0));
    vAlpha = smoothstep(28.0, 6.0, -mvPos.z) * (0.20 + 0.18 * sin(uTime * 1.1 + aScale * 10.0));
    vMix = fract(aScale * 3.7);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const DUST_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uSecondary;
  varying float vAlpha;
  varying float vMix;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.08, d);
    vec3 col = vMix > 0.78 ? uAccent : mix(uSecondary, vec3(0.98, 0.99, 0.98), 0.6);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;
