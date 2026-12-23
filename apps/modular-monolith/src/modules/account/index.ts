/**
 * API pública do módulo account. Tudo o que não está aqui é privado (inclusive a store de sessão).
 * Mudar este arquivo é mudar um contrato: o PR precisa do review da Conta e da Plataforma.
 */
export { RequireAuth } from './components/RequireAuth'
export { UserMenu } from './components/UserMenu'
export { endSession, getSessionToken } from './model/session'
export { accountRoutes } from './routes'
