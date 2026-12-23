import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import type { ComponentProps } from 'react'
// De react-router/dom, e não de react-router: só esta versão aplica o flushSync da navegação,
// do qual o logout depende (ver use-logout.ts).
import { RouterProvider } from 'react-router/dom'
import type { UseCases } from '@/application/use-cases'
import { useSessionCacheSync } from '@/presentation/account/use-session-cache-sync'
import { useApplyTheme } from '@/presentation/ui/theme/use-apply-theme'
import { UseCasesProvider } from './use-cases-context'

type AppProps = {
  /** Montados pela composition root (src/main/compose.ts). */
  useCases: UseCases
  queryClient: QueryClient
  router: ComponentProps<typeof RouterProvider>['router']
}

export function App({ useCases, queryClient, router }: AppProps) {
  return (
    <UseCasesProvider useCases={useCases}>
      <QueryClientProvider client={queryClient}>
        <AppEffects />
        <RouterProvider router={router} />
      </QueryClientProvider>
    </UseCasesProvider>
  )
}

/** Efeitos globais: aplicar o tema e tirar os dados da conta do cache quando a sessão acaba. */
function AppEffects() {
  useApplyTheme()
  useSessionCacheSync()
  return null
}
