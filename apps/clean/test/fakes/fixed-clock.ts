import type { Clock } from '@/application/shared/clock'

/** "Agora" dos testes: 30/09/2026, depois do vencimento do NATAL2025. */
export const TEST_NOW = Date.UTC(2026, 8, 30, 12)

export const fixedClock = (now: number = TEST_NOW): Clock => ({ now: () => now })
