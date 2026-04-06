import { THREE, scene, renderer } from './scene.js';

function setupLights() {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xbad8ff, 0xc9b08a, 0.5);
  scene.add(hemiLight);

  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-35, 20, -10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -50;
  sun.shadow.camera.right = 50;
  sun.shadow.camera.top = 50;
  sun.shadow.camera.bottom = -50;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 120;
  sun.shadow.bias = -0.00015;
  scene.add(sun);

  const sunTarget = new THREE.Object3D();
  sunTarget.position.set(0, 0, 0);
  scene.add(sunTarget);
  sun.target = sunTarget;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  return { ambientLight, hemiLight, sun, sunTarget, pmrem };
}

function updateSunSystem(lights, sky, elapsed, running) {
  const { ambientLight, hemiLight, sun } = lights;
  const t = running ? elapsed * 0.08 : elapsed * 0.08;
  const radius = 65;

  sun.position.x = Math.cos(t) * radius;
  sun.position.y = Math.sin(t) * 34 + 6;
  sun.position.z = -18;

  const dayAmount = THREE.MathUtils.clamp((sun.position.y - 2) / 34, 0, 1);
  const warm = new THREE.Color(0xffb46b);
  const white = new THREE.Color(0xffffff);
  sun.color.copy(warm).lerp(white, dayAmount);
  sun.intensity = 0.15 + dayAmount * 2.25;

  ambientLight.intensity = 0.12 + dayAmount * 0.38;
  hemiLight.intensity = 0.18 + dayAmount * 0.52;

  sky.material.uniforms.uSunHeight.value = 1.0 - dayAmount;
  sky.material.uniforms.uTopColor.value.copy(new THREE.Color(0x1d2b4f).lerp(new THREE.Color(0x7eb6ff), dayAmount));
  sky.material.uniforms.uHorizonColor.value.copy(new THREE.Color(0xff9d57).lerp(new THREE.Color(0xf5d08e), dayAmount));
  sky.material.uniforms.uBottomColor.value.copy(new THREE.Color(0x33261d).lerp(new THREE.Color(0xf3e4cb), dayAmount));
}

export { setupLights, updateSunSystem };
