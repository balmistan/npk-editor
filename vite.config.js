import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function wochenplanSinglePagePlugin() {
  const wochenplanHtml = readFileSync(resolve(process.cwd(), 'public/Wochenplan.html'), 'utf8')
  const wochenplanCss = readFileSync(resolve(process.cwd(), 'public/css/wochenplan.css'), 'utf8')
  const wochenplanJs = readFileSync(resolve(process.cwd(), 'public/js/wochenplan.js'), 'utf8')
  const bodyMatch = wochenplanHtml.match(/<body[^>]*>([\\s\\S]*?)<\\/body>/i)

  if (!bodyMatch) {
    throw new Error('The Wochenplan viewer HTML does not contain a body element.')
  }

  const viewerMarkup = bodyMatch[1].replace(
    /<script\\b[^>]*src=["'][^"']*wochenplan\\.js["'][^>]*>\\s*<\\/script>/i,
    ''
  )

  return {
    name: 'wochenplan-single-page',
    enforce: 'pre',
    generateBundle() {
      const assets = [
        ['sw.js', resolve(process.cwd(), 'sw.js')],
        ['manifest.webmanifest', resolve(process.cwd(), 'public/manifest.webmanifest')],
        ['pwa-icon.svg', resolve(process.cwd(), 'public/pwa-icon.svg')],
        ['pwa-icon-192.png', resolve(process.cwd(), 'public/pwa-icon-192.png')],
        ['pwa-icon-512.png', resolve(process.cwd(), 'public/pwa-icon-512.png')],
        ['favicon.svg', resolve(process.cwd(), 'public/favicon.svg')],
      ]

      for (const [fileName, filePath] of assets) {
        this.emitFile({
          type: 'asset',
          fileName,
          source: readFileSync(filePath),
        })
      }
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const styles = `<style id="wochenplan-viewer-styles" media="not all">\\n${wochenplanCss}\\n</style>`
        const viewer = `<div id="wochenplan-viewer" hidden>${viewerMarkup}</div>
<script>
(() => {
  if (new URLSearchParams(window.location.search).get('edit') === '1') return;

  const viewer = document.getElementById('wochenplan-viewer');
  if (!viewer) return;

  viewer.hidden = false;

  const viewerStyles = document.getElementById('wochenplan-viewer-styles');
  if (viewerStyles) {
    document.head.appendChild(viewerStyles);
    viewerStyles.media = 'all';
  }

  ${wochenplanJs}
})();
</script>`

        return html
          .replace('</head>', `${styles}\\n</head>`)
          .replace('<!-- Wochenplan_VIEWER -->', viewer)
      },
    },
  }
}

export default defineConfig({
  publicDir: false,
  devtools: {
    apply: 'serve',
  },
  plugins: [wochenplanSinglePagePlugin(), react()],
})
