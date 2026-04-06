import { THREE, scene } from './scene.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

function loadModel(path) {
  return new Promise((resolve, reject) => {
    loader.load(path, resolve, undefined, reject);
  });
}

function setShadows(root) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material) obj.material.side = THREE.FrontSide;
    }
  });
}

function normalizeModel(root) {
  const box = new THREE.Box3().setFromObject(root);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();

  box.getCenter(center);
  box.getSize(size);

  root.position.sub(center);
  root.position.y += size.y / 2;
}

function scaleModelToHeight(root, targetHeight) {
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);

  const scale = targetHeight / size.y;
  root.scale.setScalar(scale);
}

function collectTextureTargets(root) {
  const targets = [];
  root.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      targets.push(obj);
    }
  });
  return targets;
}

function cloneModel(original) {
  const clone = original.clone(true);

  clone.traverse((node) => {
    if (node.isMesh && node.material) {
      node.material = node.material.clone();
    }
  });

  return clone;
}

async function loadSceneModels(statusEl) {
  statusEl.textContent = 'Loading building...';

  const buildingGltf = await loadModel('../models/old_apartment-1/scene.gltf');
  const building = buildingGltf.scene;

  setShadows(building);
  scene.add(building);

  normalizeModel(building);
  scaleModelToHeight(building, 18);

  building.position.set(-8, 0.05, 0);
  building.rotation.y = Math.PI * 270 / 180;

  statusEl.textContent = 'Loading cottage...';

  const cottageGltf = await loadModel('../models/casa_del_condominio_viejo_roble/scene.gltf');
  const cottage = cottageGltf.scene;

  setShadows(cottage);
  scene.add(cottage);

  normalizeModel(cottage);
  scaleModelToHeight(cottage, 12);

  cottage.position.set(13, 4.5, 0);
  cottage.rotation.y = Math.PI * 90 / 180;

  const cottageTextureTargets = collectTextureTargets(cottage);

  const cottageBase = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.18, 7),
    new THREE.MeshStandardMaterial({
      color: 0x202020,
      roughness: 0.95,
      metalness: 0.02
    })
  );
  cottageBase.position.set(10, 2.91, 0);
  cottageBase.receiveShadow = true;
  cottageBase.castShadow = false;
  scene.add(cottageBase);

  statusEl.textContent = 'Loading trees...';

  const treeGltf = await loadModel('../models/pine_tree/scene.gltf');
  const treeTemplate = treeGltf.scene;

  setShadows(treeTemplate);
  normalizeModel(treeTemplate);

  treeTemplate.visible = true;

  const trees = [];

  const treeConfigs = [
    { pos: [-48, 0, -32], height: 7.5, rot: 0.3 },
    { pos: [-40, 0, -28], height: 6.5, rot: 1.1 },
    { pos: [-32, 0, -34], height: 8.0, rot: 2.3 },
    { pos: [-22, 0, -30], height: 7.0, rot: 0.7 },
    { pos: [-12, 0, -36], height: 8.2, rot: 1.9 },
    { pos: [0, 0, -31], height: 7.2, rot: 2.8 },
    { pos: [12, 0, -35], height: 8.5, rot: 0.9 },
    { pos: [24, 0, -30], height: 7.0, rot: 1.6 },
    { pos: [36, 0, -34], height: 8.0, rot: 2.4 },
    { pos: [48, 0, -29], height: 7.3, rot: 0.5 },

    { pos: [-36, 0, -18], height: 6.0, rot: 0.4 },
    { pos: [-20, 0, -16], height: 6.8, rot: 2.0 },
    { pos: [18, 0, -17], height: 6.3, rot: 1.4 },
    { pos: [34, 0, -15], height: 6.7, rot: 2.7 },

    { pos: [-34, 0, 4], height: 6.2, rot: 1.7 },
    { pos: [34, 0, 5], height: 6.4, rot: 2.2 }
  ];

  treeConfigs.forEach((cfg) => {
    const tree = cloneModel(treeTemplate);

    scene.add(tree);

    scaleModelToHeight(tree, cfg.height);
    tree.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    tree.rotation.y = cfg.rot;

    trees.push(tree);
  });

  statusEl.textContent = 'Building, cottage, and trees loaded';

  return {
    building,
    cottage,
    trees,
    cottageTextureTargets,
  };
}

export { loadSceneModels };