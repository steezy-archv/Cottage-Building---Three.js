import { THREE, scene, camera, renderer } from './scene.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { buildEnvironment } from './environment.js';
import { setupLights, updateSunSystem } from './lights.js';
import { setupControls } from './controls.js';
import {
  loadSceneModels,
  getCottageRoot,
  cycleCottageTexture
} from './models.js';

const textureLoader = new THREE.TextureLoader();
const statusEl = document.getElementById('status');
const toggleSunBtn = document.getElementById('toggleSunBtn');
const toggleTextureBtn = document.getElementById('toggleTextureBtn');
const resetCameraBtn = document.getElementById('resetCameraBtn');

const { sky, ground, snow } = buildEnvironment(textureLoader);
const lights = setupLights();

const { updateKeyboardControls, resetCamera } = setupControls({
  getClickableObject: getCottageRoot,
  onObjectClick: cycleCottageTexture
});

let sunRunning = true;
let clock = new THREE.Clock();
let frozenTime = 0;
let sceneModels = null;

async function loadEnvironmentMap() {
  try {
    const exr = await new Promise((resolve, reject) => {
      new EXRLoader().load('../plains_sunset_4k.exr', resolve, undefined, reject);
    });

    const envMap = lights.pmrem.fromEquirectangular(exr).texture;
    scene.environment = envMap;
    exr.dispose();
  } catch (err) {
    console.warn('HDRI failed to load:', err);
  }
}

function bindUI() {
  toggleSunBtn.addEventListener('click', () => {
    sunRunning = !sunRunning;

    if (!sunRunning) {
      frozenTime = clock.getElapsedTime();
      toggleSunBtn.textContent = 'Resume Sun';
    } else {
      clock = new THREE.Clock();
      clock.start();
      toggleSunBtn.textContent = 'Pause Sun';
    }
  });

  toggleTextureBtn.addEventListener('click', () => {
    cycleCottageTexture();
  });

  resetCameraBtn.addEventListener('click', () => {
    resetCamera();
  });
}

function updateSnowfall(snow) {
  if (!snow) return;

  const positions = snow.geometry.attributes.position.array;
  const speeds = snow.userData.speeds;

  // 🌟 NEW: per-particle scale (we fake it using size attenuation)
  if (!snow.userData.scales) {
    snow.userData.scales = new Float32Array(speeds.length).fill(1);
  }

  const scales = snow.userData.scales;

  for (let i = 0; i < speeds.length; i++) {
    const i3 = i * 3;

    // falling
    positions[i3 + 1] -= speeds[i];

    // slight drift
    positions[i3 + 0] += Math.sin((positions[i3 + 2] + i) * 0.01) * 0.003;

    const y = positions[i3 + 1];

    // 🌟 Start shrinking near ground
    if (y < 3) {
      scales[i] -= 0.05; // shrink speed
      scales[i] = Math.max(scales[i], 0);
    }

    // 🌟 Respawn when invisible
    if (scales[i] <= 0 || y < 0) {
      positions[i3 + 0] = (Math.random() - 0.5) * 140;
      positions[i3 + 1] = Math.random() * 30 + 35;
      positions[i3 + 2] = (Math.random() - 0.5) * 140;

      scales[i] = 1; // reset size
    }
  }

  snow.geometry.attributes.position.needsUpdate = true;

  // 🌟 Apply scale effect via material size
  // (simple trick since Points don't support per-particle scale easily)
  const avgScale =
    scales.reduce((sum, v) => sum + v, 0) / scales.length;

  snow.material.size = 0.18 * avgScale;
}

function animate() {
  requestAnimationFrame(animate);

  updateKeyboardControls();

  const t = sunRunning ? clock.getElapsedTime() : frozenTime;
  updateSunSystem(lights, sky, t, sunRunning);

  if (ground.material.uniforms && ground.material.uniforms.uTime) {
    ground.material.uniforms.uTime.value = t;
  }

  updateSnowfall(snow);

  renderer.render(scene, camera);
}

(async function init() {
  bindUI();
  await loadEnvironmentMap();

  try {
    sceneModels = await loadSceneModels(statusEl, textureLoader);
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Model load failed. Check folder names and server root.';
  }

  animate();
})();