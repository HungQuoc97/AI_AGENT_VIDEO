const requests = new Map()

globalThis.vanCanhModelPayload = (id, payload) => {
  const request = requests.get(id)
  if (request) request.payload = payload
}

export async function loadModelFile(id) {
  const payload = await new Promise((resolve, reject) => {
    const state = {}
    const script = document.createElement('script')
    requests.set(id, state)
    script.src = './models/' + encodeURIComponent(id) + '.js'
    function finish() {
      requests.delete(id)
      script.remove()
      if (state.payload) resolve(state.payload)
      else reject(new Error('Không đọc được gói mô hình: ' + id))
    }
    script.onload = finish
    script.onerror = finish
    document.head.append(script)
  })
  const compressed = typeof Uint8Array.fromBase64 === 'function'
    ? Uint8Array.fromBase64(payload)
    : Uint8Array.from(atob(payload), character => character.charCodeAt(0))
  const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}
