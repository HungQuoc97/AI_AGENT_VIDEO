import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const K = path.resolve(here, '../polyfork-3kingdoms'), V = path.resolve(here, '../polyfork-vehicles'), HZ = path.resolve(here, '../polyfork-horses');
const FILES = { chariot: V + '/two-horse-chariot-ef39c3', horse: K + '/barded-war-horse-6e921e', spear: K + '/spear-soldier-base', general: K + '/general-base',
  tree1: K + '/twisted-pine-on-a-525dc7', tree2: K + '/village-elm-310fe2', bamboo: K + '/bamboo-grove-clump-7c747d', peak: K + '/karst-limestone-peak-ee1b76', banner: K + '/faction-banner-pole-39835b',
  hBase: HZ + '/horse-base', hWild: HZ + '/wild-horse-047e93', hSaddled: HZ + '/saddled-horse-da86d3', hDraft: HZ + '/draft-horse-519160', hCorr: HZ + '/corralero-horse-313f1a' };
fs.writeFileSync(path.join(here, 'src/assets.gen.js'), 'export default {\n' + Object.entries(FILES).map(([k, f]) => `  ${k}: "${fs.readFileSync(f + '.glb').toString('base64')}",`).join('\n') + '\n};\n');
const r = await build({ entryPoints: [path.join(here, 'src/main.js')], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync(path.join(here, 'index.html'), fs.readFileSync(path.join(here, 'src/template.html'), 'utf8').replace('/*__BUNDLE__*/', () => js));
console.log('OK index.html', (fs.statSync(path.join(here, 'index.html')).size / 1e6).toFixed(2), 'MB');
