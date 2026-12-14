// Enregistre un fichier généré : via la capacité "downloads" dans l'aperçu Claude, sinon lien classique.
export const inFrame = (() => { try { return window.self !== window.top } catch { return true } })()

let nsPromise = null
export function claudeDownloads() {
  if (!nsPromise) {
    const c = window.claude
    nsPromise = c && typeof c.use === 'function' ? c.use('downloads').catch(() => null) : Promise.resolve(null)
  }
  return nsPromise
}

export async function saveFile(blob, filename) {
  const ns = inFrame ? await claudeDownloads() : null
  if (ns) {
    await ns.save({ filename, data: blob })
    return 'saved'
  }
  if (inFrame) throw Object.assign(new Error('unavailable'), { code: 'unavailable' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'saved'
}
