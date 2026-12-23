import type { Clock } from '@/application/shared/clock'

/** Adapter do port Clock: o único lugar que lê o relógio do sistema. */
export const systemClock: Clock = { now: () => Date.now() }
