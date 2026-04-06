import { THREE, camera, renderer } from './scene.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function setupControls({ getClickableObject, onObjectClick } = {}) {
  const controls = new OrbitControls(camera, renderer.domElement);

  controls.enableDamping = true;
  controls.target.set(0, 4.5, 1);

  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 10;
  controls.maxDistance = 60;
  controls.zoomSpeed = 1.0;
  controls.panSpeed = 0.8;

  // Left click drag = orbit
  // Wheel = zoom
  controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
  controls.enablePan = false;

  const keys = {};

  window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
  });

  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  renderer.domElement.addEventListener('click', (event) => {
    if (!getClickableObject || !onObjectClick) return;

    const obj = getClickableObject();
    if (!obj) return;

    const rect = renderer.domElement.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObject(obj, true);
    if (intersects.length > 0) {
      onObjectClick();
    }
  });

  function updateKeyboardControls() {
    const panStep = 0.28;
    const moveStep = 0.35;
    const zoomStep = 0.45;

    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    const right = new THREE.Vector3();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    // A / D = pan left / right
    if (keys['a']) {
      camera.position.addScaledVector(right, -panStep);
      controls.target.addScaledVector(right, -panStep);
    }

    if (keys['d']) {
      camera.position.addScaledVector(right, panStep);
      controls.target.addScaledVector(right, panStep);
    }

    // W / S = move forward / backward
    if (keys['w']) {
      camera.position.addScaledVector(forward, moveStep);
      controls.target.addScaledVector(forward, moveStep);
    }

    if (keys['s']) {
      camera.position.addScaledVector(forward, -moveStep);
      controls.target.addScaledVector(forward, -moveStep);
    }

    // Q / E = zoom in / out
    const zoomDir = new THREE.Vector3()
      .subVectors(controls.target, camera.position)
      .normalize();

    if (keys['q']) {
      camera.position.addScaledVector(zoomDir, zoomStep);
    }

    if (keys['e']) {
      camera.position.addScaledVector(zoomDir, -zoomStep);
    }

    // keep zoom distance within OrbitControls limits
    const offset = new THREE.Vector3().subVectors(camera.position, controls.target);
    const distance = offset.length();

    if (distance < controls.minDistance) {
      offset.setLength(controls.minDistance);
      camera.position.copy(controls.target).add(offset);
    }

    if (distance > controls.maxDistance) {
      offset.setLength(controls.maxDistance);
      camera.position.copy(controls.target).add(offset);
    }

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