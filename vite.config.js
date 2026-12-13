import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  base: './',
  plugins: [
    viteSingleFile(),
    {
      name: 'include-three-license',
      transformIndexHtml(html) {
        const license = readFileSync('node_modules/three/LICENSE', 'utf8')
        return html.replace('</head>', '<!--\\n' + license + '-->\\n</head>')
      },
    },
  ],
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
})
