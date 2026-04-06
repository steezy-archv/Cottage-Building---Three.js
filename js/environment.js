import { THREE, scene } from './scene.js';
import { createSkyDome, createGroundShader } from './shaders.js';

function repeatTexture(tex, rx, ry, useSRGB = true) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (useSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildEnvironment(textureLoader) {
  // Much lighter fog so it does not wash the scene orange
  //scene.fog = new THREE.Fog(0xb9875e, 90, 220);

  const grassMap = repeatTexture(
    textureLoader.load('../textures/forrest_ground_01_4k.blend/textures/forrest_ground_01_diff_4k.jpg'),
    60,
    60
  );

  const roadMap = repeatTexture(
    textureLoader.load('../textures/asphalt_02_4k.blend/textures/asphalt_02_diff_4k.jpg'),
    30,
    3
  );

  const roadRough = repeatTexture(
    textureLoader.load('../textures/asphalt_02_4k.blend/textures/asphalt_02_rough_4k.jpg'),
    30,
    3,
    false
  );

  function buildClippedRoadShape(radius, zCenter, roadWidth, samples = 48) {
    const zMin = zCenter - roadWidth / 2;
    const zMax = zCenter + roadWidth / 2;

    const shape = new THREE.Shape();

    // Right boundary of the road follows the circle edge
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const z = zMin + (zMax - zMin) * t;
      const x = Math.sqrt(Math.max(0, radius * radius - z * z));

      if (i === 0) shape.moveTo(x, z);
      else shape.lineTo(x, z);
    }

    // Left boundary back down
    for (let i = samples; i >= 0; i--) {
      const t = i / samples;
      const z = zMin + (zMax - zMin) * t;
      const x = -Math.sqrt(Math.max(0, radius * radius - z * z));
      shape.lineTo(x, z);
    }

    shape.closePath();
    return shape;
  }

  function buildCenteredStripShape(radius, zCenter, stripWidth, samples = 48) {
    const zMin = zCenter - stripWidth / 2;
    const zMax = zCenter + stripWidth / 2;

    const shape = new THREE.Shape();

    const inset = 3.0; // keeps the yellow line a bit away from the clipped road edge

    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const z = zMin + (zMax - zMin) * t;
      const x = Math.sqrt(Math.max(0, radius * radius - z * z)) - inset;

      if (i === 0) shape.moveTo(x, z);
      else shape.lineTo(x, z);
    }

    for (let i = samples; i >= 0; i--) {
      const t = i / samples;
      const z = zMin + (zMax - zMin) * t;
      const x = -Math.sqrt(Math.max(0, radius * radius - z * z)) + inset;
      shape.lineTo(x, z);
    }

    shape.closePath();
    return shape;
  }

  const sky = createSkyDome();
  scene.add(sky);

  // Rounded ground top
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(55, 96),
    createGroundShader(grassMap)
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  // Rounded side wall under the ground to make the edge feel intentional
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
  groundSide.castShadow = false;
  scene.add(groundSide);

  // Optional bottom cap so you do not see through underneath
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

  const road = new THREE.Mesh(
    roadGeom,
    new THREE.MeshStandardMaterial({
      map: roadMap,
      roughnessMap: roadRough,
      roughness: 1.0,
      metalness: 0.0
    })
  );

  // ShapeGeometry is created in XY, so rotate into ground plane
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.03;
  road.receiveShadow = true;
  scene.add(road);

  const roadLineShape = buildCenteredStripShape(islandRadius, roadCenterZ, 0.35);
  const roadLineGeom = new THREE.ShapeGeometry(roadLineShape);

  const roadLine = new THREE.Mesh(
    roadLineGeom,
    new THREE.MeshBasicMaterial({ color: 0xf0e17a })
  );

  roadLine.rotation.x = -Math.PI / 2;
  roadLine.position.y = 0.04;
  scene.add(roadLine);

  return { sky, ground };
}

export { buildEnvironment };