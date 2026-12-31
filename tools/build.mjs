import { build } from 'esbuild'
import { copyFile, mkdir } from 'node:fs/promises'
await mkdir('site',{recursive:true})
await build({
 entryPoints:['src/main.js'], format:'iife', target:['es2022'], outfile:'site/studio.js',
 minify:true, bundle:true, legalComments:'inline', logLevel:'info'
})
await copyFile('node_modules/three/LICENSE','site/three-license.txt')
