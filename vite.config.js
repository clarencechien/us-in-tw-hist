import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  base: './',
  plugins: [
    viteSingleFile(),
    {
      name: 'include-three-license',
      generateBundle() {
        for (const fileName of ['taihoku-1945.webp', 'taipei-1960s.geojson']) {
          this.emitFile({ type: 'asset', fileName, source: readFileSync('docs/' + fileName) })
        }
      },
      transformIndexHtml(html) {
        const license = readFileSync('node_modules/three/LICENSE', 'utf8')
        return html.replace('</head>', '<!--\n' + license + '-->\n</head>')
      },
    },
  ],
  build: { target: 'es2020', chunkSizeWarningLimit: 2400 },
})
