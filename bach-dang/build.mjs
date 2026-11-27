// Đóng gói: three.js + GLB (base64) + mã cảnh -> index.html tự chứa (mở bằng double-click).
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODELS = path.resolve(here, '../polyfork-3kingdoms');
const ASSETS = {
  barge: 'river-barge-9b9f3d', crossbow: 'crossbowman-base', spear: 'spear-soldier-base', general: 'general-base',
  banner: 'faction-banner-pole-39835b', tent: 'soldiers-tent-4bd5b9', peak: 'karst-limestone-peak-ee1b76',
  bamboo: 'bamboo-grove-clump-7c747d', pine: 'twisted-pine-on-a-525dc7', elm: 'village-elm-310fe2', rack: 'han-weapon-rack-b51a33',
  beacon: 'signal-beacon-tower-9c0d1a', camp: 'camp-gate-2de13f',
};
const EXTRA = { junkglb: path.join(here, 'models/chinese_junk_ship_b.glb') };
const gen = 'export default {\n' + [...Object.entries(ASSETS).map(([k, f]) => [k, path.join(MODELS, f + '.glb')]), ...Object.entries(EXTRA)].map(([k, f]) =>
  `  ${k}: "${fs.readFileSync(f).toString('base64')}",`).join('\n') + '\n};\n';
fs.writeFileSync(path.join(here, 'src/assets.gen.js'), gen);
const entry = process.argv[2] || 'main.js', out = process.argv[3] || 'index.html';
const r = await build({ entryPoints: [path.join(here, 'src', entry)], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync(path.join(here, 'src/template.html'), 'utf8');
fs.writeFileSync(path.join(here, out), tpl.replace('/*__BUNDLE__*/', () => js));
console.log('OK', out, (fs.statSync(path.join(here, out)).size / 1e6).toFixed(2), 'MB');
