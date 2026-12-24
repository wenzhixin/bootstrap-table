// @vitest-environment node
import { rollup } from 'rollup'
import { describe, expect, it } from 'vitest'
import config from '../../rollup.config.js'

describe('rollup build', () => {
  it('should bundle everything except jquery', async () => {
    const { output, ...input } = config.find(({ input }) => input === 'src/bootstrap-table.js')
    const bundle = await rollup({ ...input, onLog () {} })
    const { output: [chunk] } = await bundle.generate(output.find(({ format }) => format === 'es'))

    await bundle.close()

    expect(chunk.imports).toEqual(['jquery'])
  }, 30000)
})
