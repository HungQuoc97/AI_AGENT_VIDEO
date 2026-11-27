# Spear soldier

https://polyfork.dev/asset/spear-soldier-base

A parametric low-poly model for three.js. One import, no loader, no textures,
one draw call. `createAsset()` returns a ready `THREE.Group`.

## What is in this folder

| file | what it is |
| --- | --- |
| `index.html` | a complete working page: **double-click it** |
| `spear-soldier-base.mjs` | the model as an ES module, with every option below |
| `spear-soldier-base.glb` | the same model baked, for Unity, Godot, Blender and glTF loaders |
| `LICENSE.txt` | the terms, file by file: which licence each file is under |

## Run it

Double-click `index.html`. It needs an internet connection the first time,
because three.js is pulled from unpkg.com.

It carries its own copy of the model code so that it works from a `file://`
URL, where browsers refuse to load ES modules. If you would rather edit
`spear-soldier-base.mjs` and see the page pick up your changes, serve the folder
and it will import the file instead of the copy:

```
python3 -m http.server     # then open http://localhost:8000
```

## Use it in your own scene

```js
import { createAsset } from './spear-soldier-base.mjs';
scene.add(createAsset());
```

The bare `three` specifiers resolve through any bundler (Vite, webpack, esbuild),
or through an importmap in your page:

```html
<script type="importmap">
{ "imports": { "three": "https://unpkg.com/three@0.180.0/build/three.module.js",
               "three/addons/": "https://unpkg.com/three@0.180.0/examples/jsm/" } }
</script>
```

Prefer the GLB? `new GLTFLoader().load('spear-soldier-base.glb', g => scene.add(g.scene))`.
The module is the smaller and more flexible of the two: it carries the options
below, the GLB is one frozen configuration of them.

## Options

```js
createAsset({
  skin: '#d9bba2',
  lip: '#bf9683',
  lowlip: '#cfa48f',
  mouth: '#6a463d',
  eye: '#2a1e19',
  eyewhite: '#e6e0d9',
  hair: '#2b2725',
  brow: '#3a302a',
  helmet: '#858a92',
  rib: '#a4a8ae',
  band: '#a49985',
  tunic: '#47526f',
  lining: '#2f3549',
  collar: '#394360',
  shirt: '#c9c5be',
  plate: '#9a9792',
  gap: '#3b3633',
  leather: '#6b513f',
  sash: '#7b3841',
  tassel: '#b4484a',
  trim: '#5e2c2a',
  trousers: '#7a7261',
  wrap: '#aba189',
  legging: '#5b4c40',
  boot: '#7a6250',
  sole: '#463a31',
  shaft: '#8a6446',
  iron: '#908c87',
  wicker: '#b48d60',
  wickerdark: '#7d5e3e',
  paint: '#a63f33',
  paintdark: '#7e2f28',
  ink: '#2c2826',
  board: '#b9946f',
  height: 1.72,
  build: 0.5,
  headSize: 1,
  skirtLength: 0.5,
  grip: 'open',
  faction: 'shu',
});
```

| option | type | default | accepts | what it does |
| --- | --- | --- | --- | --- |
| `skin` | color | `'#d9bba2'` | any hex or `THREE.Color` | albedo of the skin zone |
| `lip` | color | `'#bf9683'` | any hex or `THREE.Color` | albedo of the lip zone |
| `lowlip` | color | `'#cfa48f'` | any hex or `THREE.Color` | albedo of the lowlip zone |
| `mouth` | color | `'#6a463d'` | any hex or `THREE.Color` | albedo of the mouth zone |
| `eye` | color | `'#2a1e19'` | any hex or `THREE.Color` | albedo of the eye zone |
| `eyewhite` | color | `'#e6e0d9'` | any hex or `THREE.Color` | albedo of the eyewhite zone |
| `hair` | color | `'#2b2725'` | any hex or `THREE.Color` | albedo of the mane, forelock and tail, two rungs off the coat in either direction |
| `brow` | color | `'#3a302a'` | any hex or `THREE.Color` | albedo of the brow zone |
| `helmet` | color | `'#858a92'` | any hex or `THREE.Color` | albedo of the helmet zone |
| `rib` | color | `'#a4a8ae'` | any hex or `THREE.Color` | albedo of the rib zone |
| `band` | color | `'#a49985'` | any hex or `THREE.Color` | albedo of the band zone |
| `tunic` | color | `'#47526f'` | any hex or `THREE.Color` | albedo of the tunic zone |
| `lining` | color | `'#2f3549'` | any hex or `THREE.Color` | albedo of the lining zone |
| `collar` | color | `'#394360'` | any hex or `THREE.Color` | albedo of the collar zone |
| `shirt` | color | `'#c9c5be'` | any hex or `THREE.Color` | albedo of the shirt zone |
| `plate` | color | `'#9a9792'` | any hex or `THREE.Color` | albedo of the plate zone |
| `gap` | color | `'#3b3633'` | any hex or `THREE.Color` | albedo of the gap zone |
| `leather` | color | `'#6b513f'` | any hex or `THREE.Color` | albedo of the leather zone |
| `sash` | color | `'#7b3841'` | any hex or `THREE.Color` | albedo of the sash zone |
| `tassel` | color | `'#b4484a'` | any hex or `THREE.Color` | albedo of the tassel zone |
| `trim` | color | `'#5e2c2a'` | any hex or `THREE.Color` | albedo of the trim zone |
| `trousers` | color | `'#7a7261'` | any hex or `THREE.Color` | albedo of the trousers zone |
| `wrap` | color | `'#aba189'` | any hex or `THREE.Color` | albedo of the wrap zone |
| `legging` | color | `'#5b4c40'` | any hex or `THREE.Color` | albedo of the legging zone |
| `boot` | color | `'#7a6250'` | any hex or `THREE.Color` | albedo of the boot zone |
| `sole` | color | `'#463a31'` | any hex or `THREE.Color` | albedo of the sole zone |
| `shaft` | color | `'#8a6446'` | any hex or `THREE.Color` | albedo of the shaft zone |
| `iron` | color | `'#908c87'` | any hex or `THREE.Color` | albedo of the iron zone |
| `wicker` | color | `'#b48d60'` | any hex or `THREE.Color` | albedo of the wicker zone |
| `wickerdark` | color | `'#7d5e3e'` | any hex or `THREE.Color` | albedo of the wickerdark zone |
| `paint` | color | `'#a63f33'` | any hex or `THREE.Color` | albedo of the paint zone |
| `paintdark` | color | `'#7e2f28'` | any hex or `THREE.Color` | albedo of the paintdark zone |
| `ink` | color | `'#2c2826'` | any hex or `THREE.Color` | albedo of the ink zone |
| `board` | color | `'#b9946f'` | any hex or `THREE.Color` | albedo of the board zone |
| `height` | range | `1.72` | `1.6` to `1.86` |  |
| `build` | range | `0.5` | `0` to `1` |  |
| `headSize` | range | `1` | `0.94` to `1.08` |  |
| `skirtLength` | range | `0.5` | `0` to `1` |  |
| `grip` | choice | `'open'` | `'open'`, `'right'`, `'left'`, `'both'` | close the right, left or both hands into a fist that can hold an item |
| `faction` | choice | `'shu'` | `'wei'`, `'shu'`, `'wu'` | Kit-wide faction colourway on his faction cloth: the sash (band, bow and tails), the spear's tassel and its cord. Shu the art's own maroon sash and red tassel, Wei deep blue with black, Wu red-brown with dark wood. An explicit zone colour overrides it. Geometry and rig unchanged. |

## Specs

4,962 triangles, 1 material, 1.91 × 1.71 × 1.75 m, real-world scale.

Detachable parts (the surface behind stays closed): attach-righthand, attach-lefthand.

## Animating this character

It is a **skinned humanoid**: 22 bones, Mixamo names (`Hips`, `Spine`, `Spine1`,
`Spine2`, `Neck`, `Head`, `Left`/`RightShoulder`, `Arm`, `ForeArm`, `Hand`,
`Left`/`RightUpLeg`, `Leg`, `Foot`, `ToeBase`), rigidly bound one bone per vertex
so the flat-shaded facets stay crisp. Rest pose is a T-pose with identity local
rotations, facing +Z, feet at y=0.

The GLB carries 3 clip(s): `gltf.animations`.

## Building this with an AI agent?

Point it at https://polyfork.dev/prompt.txt: the whole catalogue as working
instructions, no key needed to browse. There is an MCP server too, at https://polyfork.dev/mcp.

## License

```
Licence

THE MESH FILES (.glb, .fbx, .usdz, .usda, .obj, .mtl) are yours under
either licence, your choice:

1. CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
   Use, share, modify, re-upload and sell them, commercially too, as long as you
   credit Polyfork and say if you changed them. The credit line:
   Spear soldier by Polyfork (https://polyfork.dev/asset/spear-soldier-base), CC BY 4.0

2. The Polyfork licence, below: no credit needed, but no redistributing the files.

EVERYTHING ELSE here, the ES modules (.mjs) above all, is under the
Polyfork licence only. CC BY does not cover it.

The Polyfork licence

Use these files in personal and commercial projects: games, apps, websites, client
work, products you sell. Modify freely. No attribution required. Do not resell or
redistribute the files themselves as assets, or use them to build or train a
COMMERCIAL 3D asset generator: a model, service or pipeline that produces 3D assets
and that you sell or offer to others. Personal experiments, research and learning
are fine. Breaking these terms can end your licence and your access, without a
refund.

Full terms: https://polyfork.dev/licensing
```
