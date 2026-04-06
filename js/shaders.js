import { THREE } from './scene.js';

function createSkyDome() {
  const geometry = new THREE.SphereGeometry(250, 48, 32);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(0x7eb6ff) },
      uHorizonColor: { value: new THREE.Color(0xf4bc7d) },
      uBottomColor: { value: new THREE.Color(0xf7e4c2) },
      uSunHeight: { value: 0.6 },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uBottomColor;
      uniform float uSunHeight;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y * 0.5 + 0.5;
        vec3 dayGrad = mix(uBottomColor, uTopColor, smoothstep(0.0, 1.0, h));
        float horizon = 1.0 - smoothstep(0.15, 0.55, abs(h - 0.45));
        vec3 color = mix(dayGrad, uHorizonColor, horizon * (1.0 - uSunHeight) * 0.9);
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  return new THREE.Mesh(geometry, material);
}

function createGroundShader(diffuseMap) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: diffuseMap },
      uRepeat: { value: new THREE.Vector2(18, 18) },
      uTintA: { value: new THREE.Color(0xffffff) },
      uTintB: { value: new THREE.Color(0xd5c59c) },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec2 uRepeat;
      uniform vec3 uTintA;
      uniform vec3 uTintB;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vec2 uv = vUv * uRepeat;
        vec4 tex = texture2D(uMap, uv);
        float mixVal = 0.5 + 0.5 * sin(vWorldPos.x * 0.06 + vWorldPos.z * 0.045 + uTime * 0.15);
        vec3 tint = mix(uTintA, uTintB, mixVal * 0.18);
        gl_FragColor = vec4(tex.rgb * tint, 1.0);
      }
    `,
  });
}

export { createSkyDome, createGroundShader };
