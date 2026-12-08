import * as THREE from 'three';

/**
 * Custom GLSL shader material for rising aromatic Dum steam wisps.
 */
export function createSteamMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.75 },
      uBurst: { value: 0.0 },
      uColor: { value: new THREE.Color('#f7ead4') },
      uTint: { value: new THREE.Color('#e8a246') },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      uniform float uBurst;

      attribute float aSeed;
      attribute float aSpeed;
      attribute float aSize;

      varying float vLife;
      varying float vSeed;

      void main() {
        vSeed = aSeed;
        float speed = aSpeed * (1.0 + uBurst * 1.35);
        float life = fract(uTime * speed + aSeed);
        vLife = life;

        vec3 pos = position;
        float rise = life * (2.6 + uBurst * 1.4);
        pos.y += rise;

        // Gentle swirling plume
        float swirlAngle = uTime * 0.7 + aSeed * 12.0 + life * 3.5;
        float radiusSpread = 0.08 + life * (0.48 + uBurst * 0.35);
        pos.x += cos(swirlAngle) * radiusSpread * 0.45;
        pos.z += sin(swirlAngle * 0.9) * radiusSpread * 0.45;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float sizeCurve = sin(life * 3.14159265);
        float pointSize = aSize * (0.65 + life * 2.2) * (0.7 + 0.5 * sizeCurve);
        gl_PointSize = pointSize * (320.0 / max(1.0, -mvPosition.z));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      uniform float uBurst;
      uniform vec3 uColor;
      uniform vec3 uTint;

      varying float vLife;
      varying float vSeed;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        // Soft cloudy noise modulation inside each wisp
        float angle = atan(uv.y, uv.x) + vSeed * 6.2831 + uTime * 0.4;
        float ripple = 0.88 + 0.12 * sin(angle * 3.0 + vLife * 5.0);
        float alpha = smoothstep(0.5, 0.06, dist / ripple);

        // Fade in quickly, dissolve slowly at top
        float lifeFade = smoothstep(0.0, 0.18, vLife) * (1.0 - smoothstep(0.45, 1.0, vLife));
        vec3 col = mix(uTint, uColor, smoothstep(0.0, 0.7, vLife));

        float finalAlpha = alpha * lifeFade * (0.14 * uIntensity + uBurst * 0.16);
        gl_FragColor = vec4(col, clamp(finalAlpha, 0.0, 0.55));
      }
    `,
  });
}

/**
 * Custom GLSL shader material for glowing tamarind charcoal embers beneath the handi.
 */
export function createEmberBedMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHeat: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uHeat;
      varying vec2 vUv;
      varying vec3 vPos;

      // Simple 2D value noise for cracked ash & glowing coal veins
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 p = vPos.xz * 3.4;
        float n1 = fbm(p + vec2(uTime * 0.08, -uTime * 0.05));
        float n2 = fbm(p * 2.1 - vec2(uTime * 0.12, uTime * 0.09));
        float crack = smoothstep(0.36, 0.72, n1 * 0.65 + n2 * 0.45);

        float pulse = 0.8 + 0.2 * sin(uTime * 2.4 + n1 * 8.0);
        float radial = 1.0 - smoothstep(0.35, 1.05, length(vPos.xz));

        vec3 ashColor = vec3(0.06, 0.04, 0.04);
        vec3 deepRed = vec3(0.85, 0.16, 0.03);
        vec3 emberGold = vec3(1.0, 0.58, 0.12);

        vec3 glow = mix(deepRed, emberGold, crack * pulse);
        vec3 finalCol = mix(ashColor, glow * (1.2 + 0.6 * uHeat), crack * radial * uHeat);

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
}

/**
 * Floating golden saffron & spice dust motes in the background.
 */
export function createSpiceDustMaterial(glowTexture) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: glowTexture },
      uColorA: { value: new THREE.Color('#f4b448') },
      uColorB: { value: new THREE.Color('#d95b26') },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      attribute float aScale;
      attribute float aPhase;
      varying float vMix;
      varying float vAlpha;

      void main() {
        vMix = fract(aPhase * 3.17);
        vec3 p = position;
        p.y += sin(uTime * 0.45 + aPhase * 6.2831) * 0.28;
        p.x += cos(uTime * 0.35 + aPhase * 4.13) * 0.22;
        p.z += sin(uTime * 0.3 + aPhase * 5.21) * 0.18;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aScale * (180.0 / max(1.0, -mv.z));
        vAlpha = 0.35 + 0.45 * sin(uTime * 1.4 + aPhase * 12.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexture;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying float vMix;
      varying float vAlpha;

      void main() {
        vec4 tex = texture2D(uTexture, gl_PointCoord);
        vec3 col = mix(uColorA, uColorB, vMix);
        gl_FragColor = vec4(col, tex.a * vAlpha * 0.72);
      }
    `,
  });
}
