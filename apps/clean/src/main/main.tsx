import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { env } from '@/infrastructure/config/env'
import { App } from '@/presentation/app/App'
import { createQueryClient } from '@/presentation/app/query-client'
import { createAppRouter } from '@/presentation/app/router'
import '@/presentation/app/styles/global.css'
import { compose } from './compose'

/** O MSW só sobe quando habilitado; o import dinâmico mantém os mocks fora do bundle principal. */
async function enableMocking() {
  if (!env.enableMocks) return
  const { worker } = await import('../../mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass' })
}

async function bootstrap() {
  await enableMocking()

  const root = document.getElementById('root')
  if (!root) throw new Error('Elemento #root não encontrado')

  createRoot(root).render(
    <StrictMode>
      <App useCases={compose()} queryClient={createQueryClient()} router={createAppRouter()} />
    </StrictMode>,
  )
}

void bootstrap()
