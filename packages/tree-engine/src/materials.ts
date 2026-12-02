import * as THREE from "three";
import { TreeThemePreset } from "./presets";

export const PARTICLE_FRAGMENT_GLSL = /* glsl */ `
precision highp float;

varying vec3 vColor;
varying float vAlpha;
varying float vBokeh;

void main() {
  if (vAlpha <= 0.001) discard;
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered) * 2.0;
  if (dist > 1.0) discard;

  float core = exp(-dist * dist * mix(13.0, 4.2, vBokeh));
  float halo = exp(-dist * dist * mix(3.4, 1.85, vBokeh)) * mix(0.46, 0.78, vBokeh);
  float edgeMask = 1.0 - smoothstep(0.70, 1.0, dist);

  float intensity = (core + halo) * edgeMask;
  vec3 finalColor = vColor * (0.85 + core * 0.55);

  gl_FragColor = vec4(finalColor * intensity * vAlpha, intensity * vAlpha);
}
`;

const SCATTER_GLSL_CHUNK = /* glsl */ `
uniform float uScatter;
uniform float uScatterDim;
uniform float uScatterAspectScale;
uniform float uReformWave;
uniform vec2 uWindOffset;

attribute vec3 aScatterTarget;
attribute vec3 aScatterArc;
attribute float aScatterDelay;

vec3 evaluatePetalScatter(vec3 basePos, float orderHint, out float rippleBoost) {
  rippleBoost = 0.0;
  if (uReformWave > 0.001) {
    float waveFront = abs(orderHint - uReformWave);
    rippleBoost = exp(-waveFront * waveFront * 42.0) * sin(uReformWave * 3.14159265);
  }
  if (uScatter <= 0.0001) {
    return basePos;
  }
  float d = clamp(aScatterDelay, 0.0, 0.45);
  float u = smoothstep(d, 1.0, clamp(uScatter, 0.0, 1.0));
  float parabola = 4.0 * u * (1.0 - u);

  vec3 target = vec3(
    aScatterTarget.x * uScatterAspectScale,
    aScatterTarget.y,
    aScatterTarget.z * uScatterAspectScale
  );
  vec3 arc = vec3(
    aScatterArc.x * uScatterAspectScale,
    aScatterArc.y,
    aScatterArc.z * uScatterAspectScale
  );

  vec3 pos = mix(basePos, target, u) + parabola * arc;
  // Gentle floating breeze & palm wind sway while scattered
  float floatWave = sin(uPhase * 1.4 + aPhase) * 0.14 * u;
  pos.x += uWindOffset.x * u * 0.85 + cos(uPhase + aPhase) * 0.08 * u;
  pos.y += floatWave + uWindOffset.y * u * 0.55;
  return pos;
}
`;

/**
 * Fullscreen polar night sky + flowing multi-curtain Aurora Borealis shader
 * with center-stage contrast protection so foreground particles & text stay crisp.
 */
export function createAuroraSkyMaterial(
  preset: TreeThemePreset
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPhase: { value: 0 },
      uAspect: { value: 1.0 },
      uSkyTop: { value: new THREE.Color(preset.auroraSkyTopHex) },
      uSkyMid: { value: new THREE.Color(preset.backgroundHex) },
      uSkyHorizon: { value: new THREE.Color(preset.auroraSkyHorizonHex) },
      uAuroraPrimary: { value: new THREE.Color(preset.auroraBandPrimaryHex) },
      uAuroraSecondary: {
        value: new THREE.Color(preset.auroraBandSecondaryHex),
      },
      uAuroraAccent: { value: new THREE.Color(preset.auroraBandAccentHex) },
      uStageDim: { value: 0.0 },
      uNightBackdrop: { value: 0.0 },
      uAuroraBoost: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = position.xy * 0.5 + 0.5;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uPhase;
      uniform float uAspect;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyMid;
      uniform vec3 uSkyHorizon;
      uniform vec3 uAuroraPrimary;
      uniform vec3 uAuroraSecondary;
      uniform vec3 uAuroraAccent;
      uniform float uStageDim;
      uniform float uNightBackdrop;
      uniform float uAuroraBoost;

      varying vec2 vUv;

      float curtainWave(vec2 uv, float h1, float h2, float freq, float offset) {
        float sx = uv.x * freq + offset;
        return sin(sx + uPhase * h1) * 0.55 +
               sin(sx * 2.13 - uPhase * h2) * 0.30 +
               cos(sx * 3.7 + uPhase * h1) * 0.15;
      }

      void main() {
        // Luminous twilight polar gradient (seamless 10s periodic via integer harmonics of uPhase)
        float h = clamp(vUv.y, 0.0, 1.0);
        vec3 sky = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.52, h));
        sky = mix(sky, uSkyTop, smoothstep(0.48, 1.0, h));

        float horizonGlow = exp(-pow((h - 0.08) * 4.2, 2.0)) * 0.20;
        sky += uAuroraPrimary * horizonGlow * 0.45;

        vec2 p = vec2((vUv.x - 0.5) * max(0.82, min(1.45, uAspect)), vUv.y);
        float arch1 = 0.64 + 0.09 * curtainWave(p, 1.0, 2.0, 3.2, 0.4) - p.x * p.x * 0.12;
        float dist1 = h - arch1;
        float band1 = smoothstep(-0.09, 0.015, dist1) * exp(-max(0.0, dist1) * 5.8);
        float striations1 = 0.62 + 0.38 * sin(p.x * 26.0 + sin(h * 9.0 + uPhase) * 2.2 - uPhase * 2.0);

        float arch2 = 0.74 + 0.08 * curtainWave(p, -1.0, -2.0, 2.6, 2.1) + p.x * p.x * 0.05;
        float dist2 = h - arch2;
        float band2 = smoothstep(-0.11, 0.02, dist2) * exp(-max(0.0, dist2) * 5.0);
        float striations2 = 0.65 + 0.35 * cos(p.x * 19.0 - uPhase + h * 6.0);

        float arch3 = 0.50 + 0.07 * curtainWave(p, 1.0, 1.0, 4.1, 4.2);
        float wingMask = smoothstep(0.12, 0.48, abs(p.x));
        float dist3 = h - arch3;
        float band3 = smoothstep(-0.08, 0.02, dist3) * exp(-max(0.0, dist3) * 6.5) * wingMask;

        vec3 aurora =
          uAuroraPrimary * (band1 * striations1 * 0.48) +
          uAuroraSecondary * (band2 * striations2 * 0.38) +
          uAuroraAccent * (band3 * 0.28);

        aurora *= (1.0 + uAuroraBoost * 0.55);

        // Contrast protection behind central tree crown & greeting area
        vec2 treeFocus = vec2((vUv.x - 0.5) * 1.65, (vUv.y - 0.48) * 1.25);
        float centerAttenuation = mix(0.54, 1.0, smoothstep(0.14, 0.68, length(treeFocus)));
        // Extra calm behind top-left greeting card text
        vec2 textZone = vec2((vUv.x - 0.18) * 2.1, (vUv.y - 0.84) * 2.8);
        float textCalm = mix(0.60, 1.0, smoothstep(0.15, 0.85, length(textZone)));

        vec3 color = sky + aurora * centerAttenuation * textCalm;

        // Stage dim for dramatic dark-to-light opening in Scene 5 (Flowing Heart)
        float stageSpot = 1.0 - smoothstep(0.10, 0.78, length(vec2((vUv.x - 0.5) * 1.3, vUv.y - 0.48)));
        color *= (1.0 - uStageDim * stageSpot * 0.52);

        vec2 distanceFromCenter = (vUv - vec2(0.5, 0.55)) * vec2(min(uAspect, 1.6), 1.0);
        float vignette = 1.0 - smoothstep(0.0, 0.84, length(distanceFromCenter));
        vec3 night = mix(vec3(0.064, 0.067, 0.078), vec3(0.121, 0.122, 0.139), vignette);
        gl_FragColor = vec4(mix(color, night, uNightBackdrop), 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });
}

/**
 * Far-field twinkling starlight material.
 */
export function createStarfieldMaterial(
  pixelRatio: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uVisibility: { value: 1.0 },
      uPhase: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScaleFactor: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      uniform float uVisibility;
      uniform float uPhase;
      uniform float uPixelRatio;
      uniform float uScaleFactor;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vColor = aColor;
        vAlpha = (0.50 + 0.50 * sin(2.0 * uPhase + aPhase)) * 0.76 * uVisibility;
        vBokeh = 0.0;

        float pointSize = aSize * uPixelRatio * uScaleFactor * (12.5 / max(2.0, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 1.0, 18.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: PARTICLE_FRAGMENT_GLSL,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Camera-facing instanced crystal snowflake shader using 60-degree polar folding
 * and anti-aliased line-segment SDF for 6 primary arms + two levels of side branches.
 */
export function createCrystalSnowflakeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 },
      uPhase: { value: 0 },
      uReveal: { value: 1.0 },
      uCenterClear: { value: 0.0 },
      uVisibility: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      uniform float uProgress;
      uniform float uPhase;
      uniform float uReveal;
      uniform float uCenterClear;
      uniform float uVisibility;

      attribute vec3 aSnowOrigin;
      attribute vec4 aSnowParams; // [fallSeed, swayAmp, worldSize, spinHarmonic]
      attribute float aSnowPhase;
      attribute vec3 aSnowColor;

      varying vec2 vFlakeUv;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float fallSeed = aSnowParams.x;
        float swayAmp = aSnowParams.y;
        float worldSize = aSnowParams.z;
        float spinHarmonic = aSnowParams.w;

        float h = fract(fallSeed + uProgress);
        vec3 center = vec3(
          aSnowOrigin.x + sin(uPhase + aSnowPhase) * swayAmp,
          9.6 - h * 11.8,
          aSnowOrigin.z + cos(uPhase + aSnowPhase * 0.8) * swayAmp * 0.65
        );

        float angle = aSnowPhase + uPhase * spinHarmonic;
        float c = cos(angle);
        float s = sin(angle);
        vec2 rotated = vec2(
          position.x * c - position.y * s,
          position.x * s + position.y * c
        ) * worldSize;

        // Camera-facing billboard vectors from viewMatrix
        vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 worldPos = center + camRight * rotated.x + camUp * rotated.y;

        float fadeIn = smoothstep(0.0, 0.10, h);
        float fadeOut = 1.0 - smoothstep(0.86, 1.0, h);
        float snowReveal = mix(0.38, 1.0, clamp(uReveal, 0.0, 1.0));

        // During 5-scene showcase playback, gently thin foreground snow right over center stage
        float centerDist = length(vec2(center.x * 0.42, (center.y - 2.6) * 0.36));
        float stageClear = mix(1.0, mix(0.34, 1.0, smoothstep(0.45, 1.45, centerDist)), uCenterClear);

        vFlakeUv = (uv - 0.5) * 2.0;
        vColor = aSnowColor;
        vAlpha = fadeIn * fadeOut * snowReveal * stageClear * 0.92 * uVisibility;

        gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      varying vec2 vFlakeUv;
      varying vec3 vColor;
      varying float vAlpha;

      float sdSegment(vec2 p, vec2 a, vec2 b) {
        vec2 pa = p - a;
        vec2 ba = b - a;
        float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
        return length(pa - ba * h);
      }

      void main() {
        if (vAlpha <= 0.002) discard;
        float r = length(vFlakeUv);
        if (r > 1.0) discard;

        // Fold polar angle into a symmetric 60-degree (PI / 3) crystal sector
        const float SECTOR = 1.04719755; // PI / 3
        float ang = atan(vFlakeUv.y, vFlakeUv.x);
        float folded = mod(ang + SECTOR * 0.5, SECTOR) - SECTOR * 0.5;
        vec2 q = vec2(cos(folded), abs(sin(folded))) * r;

        // 1. Primary hexagonal crystal shaft
        float dMain = sdSegment(q, vec2(0.0, 0.0), vec2(0.86, 0.0)) - 0.036;

        // 2. Inner hexagonal core plate edge (60-deg normal)
        float dHexRing = abs(dot(q, vec2(0.8660254, 0.5)) - 0.20) - 0.024;
        dHexRing = max(dHexRing, r - 0.25);

        // 3. First pair of 60-degree dendritic side branches
        float dBranch1 = sdSegment(q, vec2(0.36, 0.0), vec2(0.53, 0.255)) - 0.028;

        // 4. Second pair of 60-degree dendritic side branches
        float dBranch2 = sdSegment(q, vec2(0.60, 0.0), vec2(0.73, 0.19)) - 0.024;

        // 5. Delicate crystal tip prong
        float dTip = sdSegment(q, vec2(0.75, 0.0), vec2(0.83, 0.085)) - 0.020;

        float d = min(dMain, min(dHexRing, min(dBranch1, min(dBranch2, dTip))));

        float aa = max(0.018, fwidth(d) * 1.15);
        float crystalBody = 1.0 - smoothstep(-aa * 0.35, aa, d);
        float softFrostHalo = exp(-max(0.0, d) * 14.0) * 0.28 * (1.0 - smoothstep(0.72, 1.0, r));
        float centerGem = exp(-r * r * 36.0) * 0.42;

        float alpha = clamp(crystalBody + softFrostHalo + centerGem, 0.0, 1.0) * vAlpha;
        if (alpha <= 0.004) discard;

        vec3 icyCol = mix(vColor, vec3(1.0), clamp(crystalBody * 0.55 + centerGem, 0.0, 1.0));
        gl_FragColor = vec4(icyCol * alpha, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export function createFoliageMaterial(
  pixelRatio: number,
  crestHex = "#FFE29E"
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPhase: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScaleFactor: { value: 1.0 },
      uReveal: { value: 1.0 },
      uNebulaSpread: { value: 0.0 },
      uScatter: { value: 0.0 },
      uScatterDim: { value: 1.0 },
      uScatterAspectScale: { value: 1.0 },
      uReformWave: { value: 0.0 },
      uWindOffset: { value: new THREE.Vector2(0, 0) },
      uCrestColor: { value: new THREE.Color(crestHex) },
    },
    vertexShader: /* glsl */ `
      uniform float uPhase;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uReveal;
      uniform float uNebulaSpread;
      uniform vec3 uCrestColor;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aFreq;
      attribute float aBokeh;
      attribute float aHeightU;
      attribute vec2 aNormalXZ;

      ${SCATTER_GLSL_CHUNK}

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        float t0 = 0.12 + (0.82 - 0.12 - 0.055) * aHeightU;
        float m = uReveal >= 0.9999 ? 1.0 : smoothstep(t0, t0 + 0.055, uReveal);
        float crest = 4.0 * m * (1.0 - m);

        vec3 basePos = position;
        float radialScale = mix(0.18, 1.0, m) * (1.0 + uNebulaSpread * 0.08 * (0.4 + 0.6 * (1.0 - aHeightU)));
        basePos.xz *= radialScale;
        basePos.y = mix(max(0.14, position.y - 0.42), position.y, m);

        float rippleBoost = 0.0;
        vec3 localPos = evaluatePetalScatter(basePos, aHeightU, rippleBoost);

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        vec3 worldNormal = normalize((modelMatrix * vec4(aNormalXZ.x, 0.18, aNormalXZ.y, 0.0)).xyz);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        float facing = clamp(dot(worldNormal, viewDir) * 0.5 + 0.5, 0.0, 1.0);
        float depthShade = mix(0.58, 1.14, facing);

        float twinkle = 0.82 + 0.18 * sin(aFreq * uPhase + aPhase);
        vColor = aColor * depthShade + uCrestColor * (crest * 0.65 + rippleBoost * 0.85);
        vAlpha = twinkle * mix(0.86, 0.55, aBokeh) * m * uScatterDim;
        vBokeh = aBokeh;

        float pointSize = aSize * (1.0 + crest * 0.28 + rippleBoost * 0.30) * uPixelRatio * uScaleFactor * (13.5 / max(1.5, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 0.0, 48.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: PARTICLE_FRAGMENT_GLSL,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createRibbonMaterial(
  pixelRatio: number,
  crestHex = "#FFF8F0"
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPhase: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScaleFactor: { value: 1.0 },
      uReveal: { value: 1.0 },
      uNebulaSpread: { value: 0.0 },
      uScatter: { value: 0.0 },
      uScatterDim: { value: 1.0 },
      uScatterAspectScale: { value: 1.0 },
      uReformWave: { value: 0.0 },
      uWindOffset: { value: new THREE.Vector2(0, 0) },
      uCrestColor: { value: new THREE.Color(crestHex) },
    },
    vertexShader: /* glsl */ `
      uniform float uPhase;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uReveal;
      uniform float uNebulaSpread;
      uniform vec3 uCrestColor;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aFreq;
      attribute float aRibbonU;
      attribute float aRibbonArc;
      attribute vec2 aNormalXZ;

      ${SCATTER_GLSL_CHUNK}

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        float t0 = 0.18 + (0.90 - 0.18 - 0.04) * aRibbonArc;
        float m = uReveal >= 0.9999 ? 1.0 : smoothstep(t0, t0 + 0.04, uReveal);
        float comet = 4.0 * m * (1.0 - m);

        vec3 basePos = position;
        basePos.xz *= (1.0 + uNebulaSpread * 0.06 * (1.0 - aRibbonU));

        float rippleBoost = 0.0;
        vec3 localPos = evaluatePetalScatter(basePos, aRibbonU, rippleBoost);

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        vec3 worldNormal = normalize((modelMatrix * vec4(aNormalXZ.x, 0.12, aNormalXZ.y, 0.0)).xyz);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        float frontFactor = smoothstep(-0.35, 0.55, dot(worldNormal, viewDir));
        float backAttenuation = mix(0.32, 1.22, frontFactor);

        float flowWave = 0.90 + 0.10 * sin(2.0 * uPhase - aRibbonU * 12.56637);
        float twinkle = 0.84 + 0.16 * sin(aFreq * uPhase + aPhase);

        vColor = aColor * backAttenuation * flowWave + uCrestColor * (comet * 0.85 + rippleBoost * 0.90);
        vAlpha = twinkle * mix(0.48, 0.98, frontFactor) * m * uScatterDim;
        vBokeh = 0.18;

        float pointSize = aSize * (1.0 + comet * 0.45 + rippleBoost * 0.25) * uPixelRatio * uScaleFactor * (13.8 / max(1.5, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 0.0, 44.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: PARTICLE_FRAGMENT_GLSL,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createVortexMaterial(
  pixelRatio: number,
  crestHex = "#FFE29E"
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPhase: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScaleFactor: { value: 1.0 },
      uReveal: { value: 1.0 },
      uNebulaSpread: { value: 0.0 },
      uScatter: { value: 0.0 },
      uScatterDim: { value: 1.0 },
      uScatterAspectScale: { value: 1.0 },
      uReformWave: { value: 0.0 },
      uWindOffset: { value: new THREE.Vector2(0, 0) },
      uCrestColor: { value: new THREE.Color(crestHex) },
    },
    vertexShader: /* glsl */ `
      uniform float uPhase;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uReveal;
      uniform float uNebulaSpread;
      uniform vec3 uCrestColor;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aFreq;
      attribute float aRingOrder;

      ${SCATTER_GLSL_CHUNK}

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        float t0 = 0.0 + (0.18 - 0.045) * aRingOrder;
        float rawMask = uReveal >= 0.9999 ? 1.0 : smoothstep(t0, t0 + 0.045, uReveal);
        float seedGlimmer = (1.0 - smoothstep(0.0, 0.07, aRingOrder)) * 0.36;
        float m = uReveal >= 0.9999 ? 1.0 : max(rawMask, seedGlimmer);
        float crest = 4.0 * rawMask * (1.0 - rawMask);

        vec3 basePos = position;
        basePos.xz *= (1.0 + uNebulaSpread * 0.06);

        float rippleBoost = 0.0;
        vec3 localPos = evaluatePetalScatter(basePos, aRingOrder * 0.35, rippleBoost);

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        float radialDist = length(position.xz);
        float outerEdgeFade = 1.0 - smoothstep(6.2, 8.8, radialDist);
        float twinkle = 0.80 + 0.20 * sin(aFreq * uPhase + aPhase);

        vColor = aColor + uCrestColor * (crest * 0.55 + rippleBoost * 0.65);
        vAlpha = twinkle * outerEdgeFade * 0.90 * m * uScatterDim;
        vBokeh = 0.12;

        float pointSize = aSize * (1.0 + crest * 0.25) * uPixelRatio * uScaleFactor * (13.5 / max(1.5, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 0.0, 36.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: PARTICLE_FRAGMENT_GLSL,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createSnowMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return createStarfieldMaterial(pixelRatio);
}

export function createStarHaloMaterial(
  coreHex: string,
  coronaHex: string
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCoreColor: { value: new THREE.Color(coreHex) },
      uCoronaColor: { value: new THREE.Color(coronaHex) },
      uIntensity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uCoreColor;
      uniform vec3 uCoronaColor;
      uniform float uIntensity;
      varying vec2 vUv;

      void main() {
        if (uIntensity <= 0.001) discard;
        vec2 p = (vUv - vec2(0.5)) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        float inner = exp(-r * r * 9.0) * 0.55;
        float outer = exp(-r * r * 3.2) * 0.36;
        float edge = 1.0 - smoothstep(0.68, 1.0, r);
        float glow = (inner + outer) * edge * uIntensity;

        vec3 col = mix(uCoronaColor, uCoreColor, clamp(inner * 1.4, 0.0, 1.0));
        gl_FragColor = vec4(col * glow, glow);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
