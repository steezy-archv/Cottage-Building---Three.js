<div align="center">

# Snowbound Cottage

### An interactive winter environment built with Three.js

Explore a stylized 3D island with a cottage, apartment building, forest, animated snowfall, and a continuously changing day–night cycle.

![Three.js](https://img.shields.io/badge/Three.js-160-000000?logo=threedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=111111)
![WebGL](https://img.shields.io/badge/WebGL-GLSL-990000?logo=webgl&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)

</div>

## Overview

Snowbound Cottage is a computer graphics project that combines imported GLTF assets with procedural effects and real-time interaction. The scene moves through daylight, sunset, and night while lighting, sky colors, shadows, and ambience respond to the sun's position. Visitors can orbit the island, move the camera with the keyboard, and recolor the cottage by clicking it or using the on-screen controls.

## Scene preview

| Dynamic daylight | Night ambience |
| --- | --- |
| ![Wide view of the snowy island during the day-night transition](docs/screenshots/day-cycle.webp) | ![Snowy cottage scene at night](docs/screenshots/night-scene.webp) |

| Original cottage | Alternate cottage material |
| --- | --- |
| ![Close view of the cottage with its original wall material](docs/screenshots/cottage-original.webp) | ![Close view of the cottage with an alternate green wall material](docs/screenshots/cottage-green.webp) |

## Highlights

- Dynamic sun system that drives light color, intensity, shadows, and sky gradients
- 2,500-particle snowfall effect built with `BufferGeometry`
- Custom GLSL shaders for the sky dome and textured ground
- Imported GLTF buildings and trees with normalized scale and shadow support
- Raycasting interaction for cycling cottage wall materials
- OrbitControls plus camera-relative keyboard movement
- Snow-covered island, road geometry, environment lighting, and responsive HUD controls

## Controls

| Input | Action |
| --- | --- |
| Drag with left mouse button | Orbit the camera |
| Mouse wheel | Zoom |
| `W` / `S` | Move forward / backward |
| `A` / `D` | Move left / right |
| `Q` / `E` | Zoom in / out |
| Click the cottage | Cycle its wall material |
| **Pause Sun** | Freeze or resume the day–night cycle |
| **Change Cottage Texture** | Cycle the cottage wall material |
| **Reset Camera** | Restore the initial camera view |

## Technical approach

- **Rendering:** Three.js, WebGL, physically based materials, directional shadows, and PMREM environment lighting
- **Environment:** procedural island and road geometry, repeating snow textures, a shader-driven sky and ground, and an optional EXR environment map
- **Animation:** a clock-driven sun orbit and per-particle snowfall updates
- **Interaction:** OrbitControls, camera-relative keyboard vectors, DOM controls, and raycasting against the cottage hierarchy
- **Asset pipeline:** GLTFLoader for scene assets and TextureLoader/EXRLoader for material maps

## Project structure

```text
.
├── index.html              # Canvas and heads-up display
├── js/
│   ├── controls.js         # Orbit, keyboard, and raycast interaction
│   ├── environment.js      # Island, road, textures, and snowfall
│   ├── lights.js           # Lighting and day-night cycle
│   ├── main.js             # Application setup and animation loop
│   ├── models.js           # GLTF loading, placement, and materials
│   ├── scene.js            # Scene, camera, and renderer
│   └── shaders.js          # Sky, stars, and ground shader definitions
├── textures/               # Snow material maps
├── package.json
└── README.txt              # Original setup notes
```

## Running locally

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- npm
- The external GLTF asset folders listed below

### 1. Install dependencies

```bash
npm install
```

### 2. Add the model assets

The model files are **not included in this repository**. Add them under a new `models/` directory so these paths exist:

```text
models/
├── old_apartment-1/scene.gltf
├── casa_del_condominio_viejo_roble/scene.gltf
├── pine_tree/scene.gltf
└── tree/scene.gltf
```

Keep each downloaded model's companion `.bin` and texture files in the locations referenced by its `scene.gltf` file.

The app also looks for `plains_sunset_4k.exr` in the project root. This environment map is optional—the scene continues to run if it is unavailable.

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite. Do not open `index.html` directly from the filesystem; the application relies on a development server to resolve ES modules and assets correctly.

If the status panel reports **“Model load failed”**, verify the model folder names, capitalization, and paths above.

## Team and contribution

Created as a Computer Graphics Lab team project by **Espa Shaheen Ohi** and **Mainul Hasan Khan**.

Mainul's work focused on integrating imported models, snowfall, dynamic lighting and sky behavior, interactive cottage material switching, camera controls, and visual refinement. Espa established the initial scene, core models, user interface, and camera setup.

## Asset notes

Snow textures were sourced from [Poly Haven](https://polyhaven.com/). External model assets remain subject to their original creators' licenses; retain their attribution and license files when restoring the local `models/` directory.

