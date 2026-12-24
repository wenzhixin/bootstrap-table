import { globSync } from 'glob'
import { babel } from '@rollup/plugin-babel'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import terser from '@rollup/plugin-terser'
import inject from '@rollup/plugin-inject'
import copy from 'rollup-plugin-copy'
import multiEntry from '@rollup/plugin-multi-entry'

// Custom plugin to replace @ in core-js comments to avoid email detection
function removeCoreJsAtSymbol () {
  return {
    name: 'remove-core-js-at-symbol',
    renderChunk (code) {
      // Replace any core-js@... occurrence with core-js [at] ...
      // to avoid email detection by security scanners
      return code.replace(/core-js@([^\s]+)/g, 'core-js [at] $1')
    }
  }
}

// Rollup 5 no longer matches virtual modules in the `id` filters of plugin hooks,
// so @rollup/plugin-babel cannot provide its bundled helpers module anymore.
// The hooks also check the id themselves, so it is safe to remove the filters.
function babelWithHelpers (options) {
  const plugin = babel(options)

  delete plugin.resolveId.filter
  delete plugin.load.filter

  return plugin
}

const files = globSync('src/**/*.js', {
  ignore: [
    'src/constants/**',
    'src/modules/**',
    'src/helpers/**',
    'src/utils/**',
    'src/virtual-scroll/**',
    'src/vue/**'
  ]
})
const external = ['jquery']
const globals = {
  jquery: 'jQuery'
}
const config = []
const plugins = [
  inject({
    include: '**/*.js',
    exclude: 'node_modules/**',
    $: 'jquery',
    jQuery: 'jquery'
  }),
  nodeResolve(),
  commonjs(),
  babelWithHelpers({
    babelHelpers: 'bundled',
    exclude: 'node_modules/**'
  }),
  copy({
    targets: [
      { src: 'src/themes/bootstrap-table/fonts/*', dest: 'dist/themes/bootstrap-table/fonts' }
    ]
  }),
  removeCoreJsAtSymbol()
]

if (process.env.NODE_ENV === 'production') {
  plugins.push(terser({
    output: {
      comments () {
        return false
      }
    }
  }))
}

for (const file of files) {
  let out = `dist/${file.replace('src/', '')}`
  let esmOut = out.replace(/\.js$/, '.esm.js')

  if (process.env.NODE_ENV === 'production') {
    out = out.replace(/\.js$/, '.min.js')
    esmOut = esmOut.replace(/\.js$/, '.min.js')
  }
  config.push({
    input: file,
    output: [
      {
        name: 'BootstrapTable',
        file: out,
        format: 'umd',
        globals
      },
      {
        file: esmOut,
        format: 'es'
      }
    ],
    external,
    plugins
  })
}

let out = 'dist/bootstrap-table-locale-all.js'
let esmOut = out.replace(/\.js$/, '.esm.js')

if (process.env.NODE_ENV === 'production') {
  out = out.replace(/\.js$/, '.min.js')
  esmOut = esmOut.replace(/\.js$/, '.min.js')
}
config.push({
  input: 'src/locale/**/*.js',
  output: [
    {
      name: 'BootstrapTable',
      file: out,
      format: 'umd',
      globals
    },
    {
      file: esmOut,
      format: 'es'
    }
  ],
  external,
  plugins: [
    multiEntry(),
    ...plugins
  ]
})

export default config
