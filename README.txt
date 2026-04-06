Project setup

1. Copy these folders into the project root exactly:
   - models/old_apartment-1
   - models/casa_del_condominio_viejo_roble
   - models/pine_tree
   - models/stylized_tree
   - models/tree
   - textures/asphalt_02_4k.blend
   - textures/coast_sand_rocks_02_4k.blend
   - textures/weathered_brown_planks_4k.blend
   - plains_sunset_4k.exr

2. Run with Vite:
   npm install
   npm run dev

Notes
- The cottage texture button toggles between original model materials and the downloaded weathered wood texture.
- The visible sky is shader-driven for sunrise/sunset animation. The EXR is used only as environment lighting/reflections.
- If a model is too big/small, edit scale in js/models.js.
