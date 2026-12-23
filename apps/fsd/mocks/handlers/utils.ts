import { delay, HttpResponse } from 'msw'

const base = import.meta.env.VITE_API_URL ?? '/api'

export const apiUrl = (path: string) => `${base}${path}`

/** Latência artificial para os estados de carregamento aparecerem no navegador. Zero nos testes. */
export const latency = () => delay(import.meta.env.MODE === 'test' ? 0 : 300)

export const errorResponse = (status: number, message: string) =>
  HttpResponse.json({ message }, { status })

export const isValidQuantity = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1
