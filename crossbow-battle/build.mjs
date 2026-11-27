// Đóng gói: three.js + mô hình GLB (base64) + mã trò chơi -> index.html tự chứa, mở bằng double-click.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODELS = path.resolve(here, '../polyfork-3kingdoms');
const ASSETS = {
  crossbow: 'crossbowman-base', spear: 'spear-soldier-base', general: 'general-base',
  palisade: 'stake-palisade-run-548617', banner: 'faction-banner-pole-39835b', fence: 'wattle-fence-run-703830',
  tent: 'soldiers-tent-4bd5b9', rack: 'han-weapon-rack-b51a33', drum: 'war-drum-on-a-5fdf9d',
  tree1: 'twisted-pine-on-a-525dc7', tree2: 'village-elm-310fe2', peak: 'karst-limestone-peak-ee1b76',
};
const gen = 'export default {\n' + Object.entries(ASSETS).map(([k, f]) =>
  `  ${k}: "${fs.readFileSync(path.join(MODELS, f + '.glb')).toString('base64')}",`).join('\n') + '\n};\n';
fs.writeFileSync(path.join(here, 'src/assets.gen.js'), gen);
const r = await build({
  entryPoints: [path.join(here, 'src/main.js')], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022', legalComments: 'none',
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tpl = fs.readFileSync(path.join(here, 'src/template.html'), 'utf8');
fs.writeFileSync(path.join(here, 'index.html'), tpl.replace('/*__BUNDLE__*/', () => js));
console.log('OK index.html', (fs.statSync(path.join(here, 'index.html')).size / 1e6).toFixed(2), 'MB');
