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

function cloneModel(original) {
  const clone = original.clone(true);

  clone.traverse((node) => {
    if (node.isMesh && node.material) {
      node.material = node.material.clone();
    }
  });

  return clone;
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

function collectCottageWallTargets(root) {
  const targets = [];

  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;

    if (obj.material.name === 'Material5') {
      targets.push(obj);

      originalWallMaterials.push(obj.material.clone());
    }
  });

  return targets;
}


let cottageRoot = null;
let cottageTextureTargets = [];
let currentTextureIndex = 0;
let originalWallMaterials = [];

const cottageWallStyles = [
  { type: 'original' },
  { color: 0x7a5536, roughness: 0.94, metalness: 0.02 },
  { color: 0x6d8a63, roughness: 0.90, metalness: 0.02 },
  { color: 0x5a7394, roughness: 0.88, metalness: 0.02 }
];


function cycleCottageTexture() {
  if (!cottageTextureTargets.length) return;

  currentTextureIndex =
    (currentTextureIndex + 1) % cottageWallStyles.length;

  const style = cottageWallStyles[currentTextureIndex];

  cottageTextureTargets.forEach((mesh, i) => {

    if (style.type === 'original') {
      mesh.material = originalWallMaterials[i];
      return;
    }

    cottageTextureTargets.forEach((mesh) => {
    const mat = mesh.material.clone();
    mat.color.setHex(style.color);
    mat.roughness = style.roughness;
    mat.metalness = style.metalness;
    mat.needsUpdate = true;
    mesh.material = mat;
  });

    mesh.material.needsUpdate = true;
  });
}

function getCottageRoot() {
  return cottageRoot;
}

// function debugCottageParts(root) {
//   root.traverse((obj) => {
//     if (obj.isMesh) {
//       console.log(
//         'MESH:',
//         obj.name,
//         '| MATERIAL:',
//         obj.material ? obj.material.name : '(no material)'
//       );
//     }
//   });
// }

// function highlightMeshesByMaterial(root, materialNames) {
//   root.traverse((obj) => {
//     if (!obj.isMesh || !obj.material) return;

//     const matName = obj.material.name || '';
//     if (materialNames.includes(matName)) {
//       obj.material = new THREE.MeshStandardMaterial({
//         color: 0xff0000,
//         roughness: 0.8,
//         metalness: 0.0
//       });
//     }
//   });
// }

async function loadSceneModels(statusEl, textureLoader) {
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

  // highlightMeshesByMaterial(cottage, ['Material5']);
  // debugCottageParts(cottage);

  // 🌟 NEW
  cottageRoot = cottage;
  cottageTextureTargets = collectCottageWallTargets(cottage);
  //loadCottageTextures(textureLoader);

  const cottageBase = new THREE.Mesh(
    new THREE.BoxGeometry(17, 0.18, 18),
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      roughness: 0.95,
      metalness: 0.02
    })
  );
  cottageBase.position.set(11.7, 0, 0);
  cottageBase.receiveShadow = true;
  scene.add(cottageBase);

  statusEl.textContent = 'Loading trees...';

// Tree type 1
const pineGltf = await loadModel('../models/pine_tree/scene.gltf');
const pineTemplate = pineGltf.scene;
setShadows(pineTemplate);
normalizeModel(pineTemplate);

// Tree type 2
const altTreeGltf = await loadModel('../models/tree/scene.gltf');
const altTreeTemplate = altTreeGltf.scene;
setShadows(altTreeTemplate);
normalizeModel(altTreeTemplate);

const trees = [];

// A few manual trees for composition
const heroTrees = [
  { type: 'pine', pos: [-42, 0, -30], height: 8.0, rot: 0.4 },
  { type: 'pine', pos: [-28, 0, -38], height: 7.2, rot: 1.2 },
  { type: 'alt',  pos: [18, 0, -34], height: 9.0, rot: 2.1 },
  { type: 'alt',  pos: [34, 0, -26], height: 7.8, rot: 0.8 },
  { type: 'pine', pos: [-35, 0, 28], height: 6.5, rot: 2.4 },
  { type: 'alt',  pos: [34, 0, 30], height: 7.0, rot: 1.6 }
];

heroTrees.forEach((cfg) => {
  const template = cfg.type === 'pine' ? pineTemplate : altTreeTemplate;
  const tree = cloneModel(template);

  scene.add(tree);
  scaleModelToHeight(tree, cfg.height);
  tree.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
  tree.rotation.y = cfg.rot;

  trees.push(tree);
});

function isTooCloseToSceneObjects(x, z) {
  const distToBuilding = Math.hypot(x - (-8), z - 0);
  const distToCottage = Math.hypot(x - 13, z - 0);
  const roadMinZ = 6;
  const roadMaxZ = 28;
  const roadHalfLength = 52; 

  const insideRoadBand = z > roadMinZ && z < roadMaxZ;
  const insideRoadLength = x > -roadHalfLength && x < roadHalfLength;
  const tooCloseToRoad = insideRoadBand && insideRoadLength;

  return distToBuilding < 16 || distToCottage < 13 || tooCloseToRoad;
}

const islandRadius = 52;
const randomTreeCount = 1000;
let placed = 0;
let attempts = 0;

while (placed < randomTreeCount && attempts < 500) {
  attempts++;

  const angle = Math.random() * Math.PI * 2;
  const radius = 22 + Math.random() * (islandRadius - 22);

  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  if (isTooCloseToSceneObjects(x, z)) continue;

  const usePine = Math.random() > 0.45;
  const template = usePine ? pineTemplate : altTreeTemplate;
  const tree = cloneModel(template);

  scene.add(tree);

  const height = usePine
    ? 6 + Math.random() * 3.5
    : 5.5 + Math.random() * 4.5;

  scaleModelToHeight(tree, height);
  tree.position.set(x, 0, z);
  tree.rotation.y = Math.random() * Math.PI * 2;

  trees.push(tree);
  placed++;
}

  statusEl.textContent = 'Building, cottage, and trees loaded';

  return { building, cottage, trees };
}

export {
  loadSceneModels,
  getCottageRoot,
  cycleCottageTexture
};