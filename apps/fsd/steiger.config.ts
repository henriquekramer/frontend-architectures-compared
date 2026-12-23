import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Nesta demo, vários slices foram extraídos para fins didáticos e são usados em um só lugar.
    // A regra continua visível como aviso. Ver docs/adr/0005-insignificant-slice-como-aviso.md
    rules: {
      'fsd/insignificant-slice': 'warn',
    },
  },
])
