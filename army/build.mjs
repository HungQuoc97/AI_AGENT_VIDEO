import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const K = path.resolve(here, '../polyfork-3kingdoms'), W = path.resolve(here, '../polyfork-weapons');
const FILES = {
  crossbow: K + '/crossbowman-base', spear: K + '/spear-soldier-base', general: K + '/general-base', strategist: K + '/strategist-base',
  horse: K + '/barded-war-horse-6e921e', trebuchet: K + '/traction-trebuchet-1e5d18', bedxbow: K + '/mounted-bed-crossbow-edb36f',
  cart: K + '/army-supply-cart-8cc498', rack: K + '/han-weapon-rack-b51a33', drum: K + '/war-drum-on-a-5fdf9d', banner: K + '/faction-banner-pole-39835b',
  tent: K + '/soldiers-tent-4bd5b9', ctent: K + '/commander-s-tent-c8b8b5', tree1: K + '/twisted-pine-on-a-525dc7', tree2: K + '/village-elm-310fe2', bamboo: K + '/bamboo-grove-clump-7c747d',
  peak: K + '/karst-limestone-peak-ee1b76', ji: K + '/ji-halberd-1257ef', bow: W + '/recurve-hunting-bow-2903c8',
};
fs.writeFileSync(path.join(here, 'src/assets.gen.js'), 'export default {\n' + Object.entries(FILES).map(([k, f]) => `  ${k}: "${fs.readFileSync(f + '.glb').toString('base64')}",`).join('\n') + '\n};\n');
const entry = process.argv[2] || 'main.js', out = process.argv[3] || 'index.html';
const r = await build({ entryPoints: [path.join(here, 'src', entry)], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync(path.join(here, out), fs.readFileSync(path.join(here, 'src/template.html'), 'utf8').replace('/*__BUNDLE__*/', () => js));
console.log('OK', out, (fs.statSync(path.join(here, out)).size / 1e6).toFixed(2), 'MB');
