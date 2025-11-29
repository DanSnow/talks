import { defineConfig } from 'unocss'
import { presetWind4 } from '@unocss/preset-wind4'

export default defineConfig({
  presets: [presetWind4()],
  rules: [
    [
      'code-lg',
      {
        '--slidev-code-font-size': 'var(--text-lg-fontSize, 1.125rem)',
      },
    ],
    [
      'code-xl',
      {
        '--slidev-code-font-size': 'var(--text-xl-fontSize, 1.25rem)',
      },
    ],
  ],
})
