import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

function npkSinglePagePlugin() {
  const npkHtml = readFileSync(resolve(process.cwd(), 'public/NPK.html'), 'utf8')
  const npkCss = readFileSync(resolve(process.cwd(), 'public/css/npk.css'), 'utf8')
  const npkJs = readFileSync(resolve(process.cwd(), 'public/js/npk.js'), 'utf8')
  const bodyMatch = npkHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i)

  if (!bodyMatch) {
    throw new Error('The NPK viewer HTML does not contain a body element.')
  }

  const viewerMarkup = bodyMatch[1].replace(
    /<script\b[^>]*src=["'][^"']*npk\.js["'][^>]*>\s*<\/script>/i,
    ''
  )

  return {
    name: 'npk-single-page',
    enforce: 'pre',
    generateBundle() {
      const assets = [
        ['sw.js', resolve(process.cwd(), 'sw.js')],
        ['manifest.webmanifest', resolve(process.cwd(), 'public/manifest.webmanifest')],
        ['pwa-icon.svg', resolve(process.cwd(), 'public/pwa-icon.svg')],
        ['favicon.svg', resolve(process.cwd(), 'public/favicon.svg')],
      ]

      for (const [fileName, filePath] of assets) {
        this.emitFile({
          type: 'asset',
          fileName,
          source: readFileSync(filePath, 'utf8'),
        })
      }
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const styles = `<style id="npk-viewer-styles" media="not all">\n${npkCss}\n</style>`
        const viewer = `<div id="npk-viewer" hidden>${viewerMarkup}</div>
<script>
(() => {
  if (new URLSearchParams(window.location.search).get('view') !== 'npk') return;

  const viewer = document.getElementById('npk-viewer');
  if (!viewer) return;

  viewer.hidden = false;

  const viewerStyles = document.getElementById('npk-viewer-styles');
  if (viewerStyles) {
    document.head.appendChild(viewerStyles);
    viewerStyles.media = 'all';
  }

  ${npkJs}
})();
</script>`

        return html
          .replace('</head>', `${styles}\n</head>`)
          .replace('<!-- NPK_VIEWER -->', viewer)
      },
    },
  }
}

export default defineConfig({
  publicDir: false,
  devtools: {
    apply: 'serve',
  },
  plugins: [npkSinglePagePlugin(), react(), viteSingleFile()],
})
