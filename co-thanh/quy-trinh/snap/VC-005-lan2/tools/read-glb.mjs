import { readFile } from 'node:fs/promises'

export async function readGlb(item) {
  const source = await readFile(new URL('../../' + item.file, import.meta.url))
  const glb = item.embedded
    ? Buffer.from(JSON.parse(source.toString().trim().replace(/^window\.citadelPreviewData = /, '').replace(/;$/, '')).models[item.embedded], 'base64')
    : source
  if (glb.toString('ascii', 0, 4) !== 'glTF' || glb.readUInt32LE(4) !== 2 || glb.byteLength !== glb.readUInt32LE(8)) {
    throw new Error('GLB không hợp lệ: ' + item.file)
  }
  return glb
}
