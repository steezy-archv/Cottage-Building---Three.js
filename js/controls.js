import { THREE, camera, renderer } from './scene.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function setupControls() {
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 4.5, 1);
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 25;
  controls.maxDistance = 60;
  controls.zoomSpeed = 0.9;
  controls.panSpeed = 0.8;

  const keys = {};
  window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  function updateKeyboardControls() {
    const orbitStep = 0.018;
    const zoomStep = 0.35;
    const liftStep = 0.22;
    const panStep = 0.28;

    const offset = camera.position.clone().sub(controls.target);

    if (keys['a'] || keys['arrowleft']) {
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitStep);
      camera.position.copy(controls.target.clone().add(offset));
    }
    if (keys['d'] || keys['arrowright']) {
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), -orbitStep);
      camera.position.copy(controls.target.clone().add(offset));
    }
    if (keys['w'] && !keys['shift']) {
      const dir = controls.target.clone().sub(camera.position).normalize();
      camera.position.add(dir.multiplyScalar(zoomStep));
    }
    if (keys['s'] && !keys['shift']) {
      const dir = camera.position.clone().sub(controls.target).normalize();
      camera.position.add(dir.multiplyScalar(zoomStep));
    }
    if (keys['q']) camera.position.y += liftStep;
    if (keys['e']) camera.position.y -= liftStep;

    if (keys['shift'] && keys['w']) controls.target.z -= panStep;
    if (keys['shift'] && keys['s']) controls.target.z += panStep;
    if (keys['shift'] && keys['a']) controls.target.x -= panStep;
    if (keys['shift'] && keys['d']) controls.target.x += panStep;

    controls.update();
  }

  function resetCamera() {
    camera.position.set(18, 10, 22);
    controls.target.set(0, 4.5, 1);
    controls.update();
  }

  return { controls, updateKeyboardControls, resetCamera };
}

export { setupControls };