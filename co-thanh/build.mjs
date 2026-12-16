import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { gzip } from 'node:zlib'
import { promisify } from 'node:util'
import { catalog } from './src/catalog.mjs'
import { readGlb } from './tools/read-glb.mjs'
import { fileURLToPath } from 'node:url'
import { build } from '../sortie/node_modules/esbuild/lib/main.js'

const root = fileURLToPath(new URL('.', import.meta.url))
const output = await build({
  absWorkingDir: root,
  entryPoints: ['src/main.js'],
  nodePaths: [fileURLToPath(new URL('../sortie/node_modules', import.meta.url))],
  bundle: true,
  format: 'iife',
  loader: { '.glb': 'binary' },
  minify: true,
  legalComments: 'inline',
  write: false,
})
const [template, style] = await Promise.all([
  readFile(new URL('src/index.html', import.meta.url), 'utf8'),
  readFile(new URL('src/game.css', import.meta.url), 'utf8'),
])
const compress = promisify(gzip)
const modelsDir = new URL('dist/models/', import.meta.url)
await mkdir(modelsDir, { recursive: true })
const seen = new Set()
for (const item of catalog) {
  if (seen.has(item.id) || !/^[a-z0-9_.-]+$/.test(item.id)) throw new Error('ID mô hình không hợp lệ: ' + item.id)
  seen.add(item.id)
  if (!item.real || !Object.values(item.real).every(value => Number.isFinite(value) && value > 0)) {
    throw new Error('Thiếu kích thước mô hình: ' + item.id + '. Chạy tools/do-glb.mjs rồi thử lại.')
  }
  if (item.builtIn) continue
  const glb = await readGlb(item)
  const payload = (await compress(glb, { level: 4 })).toString('base64')
  await writeFile(new URL(item.id + '.js', modelsDir),
    `globalThis.vanCanhModelPayload?.(${JSON.stringify(item.id)},${JSON.stringify(payload)});\n`)
}
console.log(`Đã đóng gói ${seen.size} mẫu cho kho mô hình.`)
await writeFile(new URL('dist/index.html', import.meta.url), template
  .replace('/* GAME_CSS */', () => style)
  .replace('/* GAME_SCRIPT */', () => output.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')))
