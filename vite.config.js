import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath } from 'node:url'

// jsPDF tire ces modules optionnels (export HTML) : on ne s'en sert pas.
const stub = fileURLToPath(new URL('./src/stub.js', import.meta.url))

// Adresse publique du site : VITE_SITE_URL (fichier .env) ou, sur Vercel, le domaine de production.
const env = process.env
const SITE = (env.VITE_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/$/, '')

const TITLE = 'Killian Moreau — Portfolio'
const DESC = 'Chef de projet digital (UI/UX, développement web full-stack), en alternance chez Hexafret et étudiant à l’EEMI. Projets, compétences, outil Fit poste et CV PDF, en français et en anglais.'

// Balises de partage (aperçu LinkedIn, WhatsApp, Slack…) + vignette de l'artefact Claude
function shareMeta() {
  return {
    name: 'share-meta',
    transformIndexHtml(html) {
      const img = SITE ? `${SITE}/og.png` : 'og.png'
      const tags = [
        `<meta name="description" content="${DESC}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:locale" content="fr_FR" />`,
        `<meta property="og:locale:alternate" content="en_GB" />`,
        `<meta property="og:title" content="${TITLE}" />`,
        `<meta property="og:description" content="${DESC}" />`,
        `<meta property="og:image" content="${img}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="Killian Moreau, chef de projet digital : portfolio style manifeste rouge et noir" />`,
        SITE && `<meta property="og:url" content="${SITE}/" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:image" content="${img}" />`,
        `<meta name="theme-color" content="#e6181e" />`,
        `<link rel="artifact-thumbnail" href="og.png" />`,
      ].filter(Boolean).join('\n')
      return html.replace(/(<meta name="claude:search"[^>]*>)/, `$1\n${tags}`)
    },
  }
}

export default defineConfig(({ mode }) => {
  const single = mode === 'single' // un seul fichier HTML (aperçu Claude) : npm run build:single
  return {
    plugins: [react(), shareMeta(), ...(single ? [viteSingleFile()] : [])],
    define: { __SITE_URL__: JSON.stringify(SITE) },
    resolve: { alias: { html2canvas: stub, dompurify: stub, canvg: stub } },
    build: single ? { assetsInlineLimit: 100000000 } : {},
  }
})
