/** Único ponto do app que lê import.meta.env. Quem repassa os valores é a composition root. */
export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? '/api',
  enableMocks: import.meta.env.VITE_ENABLE_MOCKS === 'true',
} as const
