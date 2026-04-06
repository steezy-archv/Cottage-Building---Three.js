import { THREE, scene } from './scene.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { createSkyDome, createGroundShader } from './shaders.js';

function createSnowfall(count = 2000) {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;

    positions[i3 + 0] = (Math.random() - 0.5) * 140; // x
    positions[i3 + 1] = Math.random() * 60 + 10;      // y
    positions[i3 + 2] = (Math.random() - 0.5) * 140; // z

    speeds[i] = 0.03 + Math.random() * 0.08;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.18,
    transparent: true,
    opacity: 0.9,
    depthWrite: false
  });

  const points = new THREE.Points(geometry, material);
  points.userData.speeds = speeds;

  return points;
}

function repeatTexture(tex, rx, ry, useSRGB = true) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (useSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildEnvironment(textureLoader) {
  const grassMap = repeatTexture(
    textureLoader.load('../textures/snow_01_4k.blend/textures/snow_01_diff_4k.jpg'),
    15,
    20
  );

  const roadMap = repeatTexture(
    textureLoader.load('../textures/snow_03_4k.blend/textures/snow_03_diff_4k.jpg'),
    .35,
    .35
  );

  const roadRough = repeatTexture(
    textureLoader.load('../textures/snow_03_4k.blend/textures/snow_03_rough_4k.jpg'),
    .35,
    .35,
    false
  );

  roadMap.center.set(0.5, 0.5);
  roadMap.rotation = Math.PI / 2;

  roadRough.center.set(0.5, 0.5);
  roadRough.rotation = Math.PI / 2;

  function buildClippedRoadShape(radius, zCenter, roadWidth, samples = 48) {
    const zMin = zCenter - roadWidth / 2;
    const zMax = zCenter + roadWidth / 2;

    const shape = new THREE.Shape();

    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const z = zMin + (zMax - zMin) * t;
      const x = Math.sqrt(Math.max(0, radius * radius - z * z));

      if (i === 0) shape.moveTo(x, z);
      else shape.lineTo(x, z);
    }

    for (let i = samples; i >= 0; i--) {
      const t = i / samples;
      const z = zMin + (zMax - zMin) * t;
      const x = -Math.sqrt(Math.max(0, radius * radius - z * z));
      shape.lineTo(x, z);
    }

    shape.closePath();
    return shape;
  }

  const sky = createSkyDome();
  scene.add(sky);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(55, 96),
    createGroundShader(grassMap)
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  const groundSide = new THREE.Mesh(
    new THREE.CylinderGeometry(55, 55, 3.5, 96, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x4a3728,
      roughness: 1.0,
      metalness: 0.0
    })
  );
  groundSide.position.y = -1.75;
  groundSide.receiveShadow = true;
  scene.add(groundSide);

  const groundBottom = new THREE.Mesh(
    new THREE.CircleGeometry(55, 96),
    new THREE.MeshStandardMaterial({
      color: 0x3b2b20,
      roughness: 1.0,
      metalness: 0.0
    })
  );
  groundBottom.rotation.x = Math.PI / 2;
  groundBottom.position.y = -3.5;
  scene.add(groundBottom);

  const islandRadius = 55;
  const roadCenterZ = -17;
  const roadWidth = 16;

  const roadShape = buildClippedRoadShape(islandRadius, roadCenterZ, roadWidth);
  const roadGeom = new THREE.ShapeGeometry(roadShape);

  const roadMaterial = new THREE.MeshStandardMaterial({
    map: roadMap,
    roughnessMap: roadRough,
    color: 0x888888,
    roughness: 0.98,
    metalness: 0.0
  });

  const road = new THREE.Mesh(roadGeom, roadMaterial);
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.03;
  road.receiveShadow = true;
  scene.add(road);

  const snow = createSnowfall(2500);
  scene.add(snow);

  new EXRLoader().load(
    '../textures/snow_03_4k.blend/textures/snow_03_nor_gl_4k.exr',
    (normalTex) => {
      normalTex.wrapS = THREE.RepeatWrapping;
      normalTex.wrapT = THREE.RepeatWrapping;
      normalTex.repeat.set(.35, .35);
      normalTex.center.set(0.5, 0.5);
      normalTex.rotation = Math.PI / 2;

      roadMaterial.normalMap = normalTex;
      roadMaterial.normalScale = new THREE.Vector2(1.8, 1.8);
      roadMaterial.needsUpdate = true;
    },
    undefined,
    (err) => {
      console.warn('Road normal EXR failed to load:', err);
    }
  );

  return { sky, ground, snow };
}

export { buildEnvironment };