import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const K = path.resolve(here, '../polyfork-3kingdoms'), V = path.resolve(here, '../polyfork-vehicles'), W = path.resolve(here, '../polyfork-weapons');
const FILES = {
  spear: K + '/spear-soldier-base', crossbow: K + '/crossbowman-base', horse: K + '/barded-war-horse-6e921e', chariot: V + '/two-horse-chariot-ef39c3',
  tent: K + '/soldiers-tent-4bd5b9', ctent: K + '/commander-s-tent-c8b8b5', banner: K + '/faction-banner-pole-39835b', cart: K + '/army-supply-cart-8cc498', drum: K + '/war-drum-on-a-5fdf9d',
  tree1: K + '/twisted-pine-on-a-525dc7', tree2: K + '/village-elm-310fe2', bamboo: K + '/bamboo-grove-clump-7c747d', peak: K + '/karst-limestone-peak-ee1b76', barge: K + '/river-barge-9b9f3d', oxcart: K + '/ox-cart-c12bca', hay: K + '/grain-sheaf-stack-808486', bow: W + '/recurve-hunting-bow-2903c8', granary: K + '/raised-granary-287b40', palisade: K + '/stake-palisade-run-548617', tower: K + '/wall-watchtower-721547', gate: K + '/camp-gate-2de13f',
};
fs.writeFileSync(path.join(here, 'src/assets.gen.js'), 'export default {\n' + Object.entries(FILES).map(([k, f]) => `  ${k}: "${fs.readFileSync(f + '.glb').toString('base64')}",`).join('\n') + '\n};\n');
const r = await build({ entryPoints: [path.join(here, 'src/main.js')], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync(path.join(here, 'index.html'), fs.readFileSync(path.join(here, 'src/template.html'), 'utf8').replace('/*__BUNDLE__*/', () => js));
console.log('OK index.html', (fs.statSync(path.join(here, 'index.html')).size / 1e6).toFixed(2), 'MB');
