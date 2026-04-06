import { THREE, scene, camera, renderer } from './scene.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { buildEnvironment } from './environment.js';
import { setupLights, updateSunSystem } from './lights.js';
import { setupControls } from './controls.js';
import { loadSceneModels } from './models.js';

const textureLoader = new THREE.TextureLoader();
const statusEl = document.getElementById('status');
const toggleSunBtn = document.getElementById('toggleSunBtn');
const toggleTextureBtn = document.getElementById('toggleTextureBtn');
const resetCameraBtn = document.getElementById('resetCameraBtn');

const { sky, ground } = buildEnvironment(textureLoader);
const lights = setupLights();
const { updateKeyboardControls, resetCamera } = setupControls();

let sunRunning = true;
let woodMode = false;
let clock = new THREE.Clock();
let frozenTime = 0;
let sceneModels = null;

const altWoodTexture = textureLoader.load('../textures/weathered_brown_planks_4k.blend/textures/weathered_brown_planks_diff_4k.jpg');
altWoodTexture.wrapS = altWoodTexture.wrapT = THREE.RepeatWrapping;
altWoodTexture.repeat.set(2, 2);
altWoodTexture.colorSpace = THREE.SRGBColorSpace;

const altWoodRough = textureLoader.load('../textures/weathered_brown_planks_4k.blend/textures/weathered_brown_planks_rough_4k.jpg');
altWoodRough.wrapS = altWoodRough.wrapT = THREE.RepeatWrapping;
altWoodRough.repeat.set(2, 2);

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

function applyCottageTextureMode() {
  if (!sceneModels) return;
  for (const mesh of sceneModels.cottageTextureTargets) {
    if (!mesh.userData.originalMaterial) {
      mesh.userData.originalMaterial = mesh.material;
    }
    if (woodMode) {
      mesh.material = new THREE.MeshStandardMaterial({
        map: altWoodTexture,
        roughnessMap: altWoodRough,
        roughness: 0.95,
        metalness: 0.02,
      });
    } else {
      mesh.material = mesh.userData.originalMaterial;
    }
    mesh.material.needsUpdate = true;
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
    woodMode = !woodMode;
    applyCottageTextureMode();
    toggleTextureBtn.textContent = woodMode ? 'Use Original Cottage Texture' : 'Change Cottage Texture';
  });

  resetCameraBtn.addEventListener('click', () => resetCamera());
}

function animate() {
  requestAnimationFrame(animate);

  updateKeyboardControls();

  const t = sunRunning ? clock.getElapsedTime() : frozenTime;
  updateSunSystem(lights, sky, t, sunRunning);
  ground.material.uniforms.uTime.value = t;

  renderer.render(scene, camera);
}

(async function init() {
  bindUI();
  await loadEnvironmentMap();

  try {
    sceneModels = await loadSceneModels(statusEl);
    applyCottageTextureMode();
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Model load failed. Check folder names and server root.';
  }

  animate();
})();