import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// react-router/dom: o RouterProvider com ReactDOM.flushSync, necessário para o flushSync do logout.
import { RouterProvider } from 'react-router/dom'
import { createQueryClient } from '@/shared/api'
import { env } from '@/shared/config'
import { createAppRouter } from './routing/router'
import { AppProviders } from './setup/AppProviders'
import { configureApi } from './setup/configure-api'
import './styles/global.css'

/** O MSW só sobe quando habilitado; o import dinâmico mantém os mocks fora do bundle principal. */
async function enableMocking() {
  if (!env.enableMocks) return
  const { worker } = await import('../../mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass' })
}

async function bootstrap() {
  await enableMocking()

  const queryClient = createQueryClient()
  const router = createAppRouter()
  configureApi({ queryClient, navigate: (to) => void router.navigate(to) })

  const root = document.getElementById('root')
  if (!root) throw new Error('Elemento #root não encontrado')

  createRoot(root).render(
    <StrictMode>
      <AppProviders queryClient={queryClient}>
        <RouterProvider router={router} />
      </AppProviders>
    </StrictMode>,
  )
}

void bootstrap()
