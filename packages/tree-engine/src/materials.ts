import * as THREE from "three";

const PARTICLE_FRAGMENT_GLSL = /* glsl */ `
precision highp float;

varying vec3 vColor;
varying float vAlpha;
varying float vBokeh;

void main() {
  if (vAlpha <= 0.001) discard;
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered) * 2.0;
  if (dist > 1.0) discard;

  float core = exp(-dist * dist * mix(13.0, 5.5, vBokeh));
  float halo = exp(-dist * dist * mix(3.4, 2.1, vBokeh)) * mix(0.46, 0.72, vBokeh);
  float edgeMask = 1.0 - smoothstep(0.72, 1.0, dist);

  float intensity = (core + halo) * edgeMask;
  vec3 finalColor = vColor * (0.85 + core * 0.55);

  gl_FragColor = vec4(finalColor * intensity * vAlpha, intensity * vAlpha);
}
`;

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

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        // Stage 2 [0.12, 0.82], feather w = 0.055; exact 1.0 when uReveal >= 1.0
        float t0 = 0.12 + (0.82 - 0.12 - 0.055) * aHeightU;
        float m = uReveal >= 0.9999 ? 1.0 : smoothstep(t0, t0 + 0.055, uReveal);
        float crest = 4.0 * m * (1.0 - m);

        // Spiral inward emergence while growing + subtle cosmic expansion when palm opens wide
        vec3 localPos = position;
        float radialScale = mix(0.18, 1.0, m) * (1.0 + uNebulaSpread * 0.10 * (0.4 + 0.6 * (1.0 - aHeightU)));
        localPos.xz *= radialScale;
        localPos.y = mix(max(0.14, position.y - 0.42), position.y, m);

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        vec3 worldNormal = normalize((modelMatrix * vec4(aNormalXZ.x, 0.18, aNormalXZ.y, 0.0)).xyz);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        float facing = clamp(dot(worldNormal, viewDir) * 0.5 + 0.5, 0.0, 1.0);
        float depthShade = mix(0.56, 1.12, facing);

        float twinkle = 0.82 + 0.18 * sin(aFreq * uPhase + aPhase);
        vColor = aColor * depthShade + uCrestColor * crest * 0.65;
        vAlpha = twinkle * mix(0.86, 0.55, aBokeh) * m;
        vBokeh = aBokeh;

        float pointSize = aSize * (1.0 + crest * 0.28) * uPixelRatio * uScaleFactor * (13.5 / max(1.5, -mvPosition.z));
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

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        // Stage 3 [0.18, 0.90] driven by equal arc-length aRibbonArc, feather w = 0.04
        float t0 = 0.18 + (0.90 - 0.18 - 0.04) * aRibbonArc;
        float m = uReveal >= 0.9999 ? 1.0 : smoothstep(t0, t0 + 0.04, uReveal);
        float comet = 4.0 * m * (1.0 - m);

        vec3 localPos = position;
        localPos.xz *= (1.0 + uNebulaSpread * 0.07 * (1.0 - aRibbonU));

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        vec3 worldNormal = normalize((modelMatrix * vec4(aNormalXZ.x, 0.12, aNormalXZ.y, 0.0)).xyz);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        float frontFactor = smoothstep(-0.35, 0.55, dot(worldNormal, viewDir));
        float backAttenuation = mix(0.28, 1.22, frontFactor);

        float flowWave = 0.90 + 0.10 * sin(2.0 * uPhase - aRibbonU * 12.56637);
        float twinkle = 0.84 + 0.16 * sin(aFreq * uPhase + aPhase);

        vColor = aColor * backAttenuation * flowWave + uCrestColor * comet * 0.85;
        vAlpha = twinkle * mix(0.45, 0.98, frontFactor) * m;
        vBokeh = 0.18;

        float pointSize = aSize * (1.0 + comet * 0.45) * uPixelRatio * uScaleFactor * (13.8 / max(1.5, -mvPosition.z));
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

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        // Stage 1 [0.00, 0.18], feather w = 0.045; innermost ring keeps faint seed glimmer at P=0
        float t0 = 0.0 + (0.18 - 0.045) * aRingOrder;
        float rawMask = uReveal >= 0.9999 ? 1.0 : smoothstep(t0, t0 + 0.045, uReveal);
        float seedGlimmer = (1.0 - smoothstep(0.0, 0.07, aRingOrder)) * 0.36;
        float m = uReveal >= 0.9999 ? 1.0 : max(rawMask, seedGlimmer);
        float crest = 4.0 * rawMask * (1.0 - rawMask);

        vec3 localPos = position;
        localPos.xz *= (1.0 + uNebulaSpread * 0.08);

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        float radialDist = length(position.xz);
        float outerEdgeFade = 1.0 - smoothstep(6.2, 8.8, radialDist);
        float twinkle = 0.80 + 0.20 * sin(aFreq * uPhase + aPhase);

        vColor = aColor + uCrestColor * crest * 0.55;
        vAlpha = twinkle * outerEdgeFade * 0.90 * m;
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
  return new THREE.ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 },
      uPhase: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScaleFactor: { value: 1.0 },
      uReveal: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      uniform float uProgress;
      uniform float uPhase;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uReveal;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aFallSeed;
      attribute float aSwayAmp;

      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;

      void main() {
        vec3 pos = position;
        float alpha = 1.0;

        if (aFallSeed >= 0.0) {
          float h = fract(aFallSeed + uProgress);
          pos.y = 9.4 - h * 11.2;
          pos.x += sin(uPhase + aPhase) * aSwayAmp;
          pos.z += cos(uPhase + aPhase * 0.7) * aSwayAmp * 0.6;

          float fadeIn = smoothstep(0.0, 0.12, h);
          float fadeOut = 1.0 - smoothstep(0.85, 1.0, h);
          // Ambient snow gently increases from 30% to 100% as tree manifests
          float snowReveal = mix(0.30, 1.0, clamp(uReveal, 0.0, 1.0));
          alpha = fadeIn * fadeOut * 0.74 * snowReveal;
          vBokeh = step(11.0, aSize);
        } else {
          // Far night stars always provide quiet spatial reference
          alpha = (0.55 + 0.45 * sin(2.0 * uPhase + aPhase)) * 0.72;
          vBokeh = 0.0;
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vColor = aColor;
        vAlpha = alpha;

        float pointSize = aSize * uPixelRatio * uScaleFactor * (13.0 / max(2.0, -mvPosition.z));
        gl_PointSize = clamp(pointSize, 1.0, 38.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: PARTICLE_FRAGMENT_GLSL,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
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
