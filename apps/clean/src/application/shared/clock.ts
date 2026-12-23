/** Porta de saída para o relógio: o centro nunca chama new Date() nem Date.now(). */
export interface Clock {
  now(): number
}
