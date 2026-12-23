import type { QueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { QueryProvider } from './QueryProvider'
import { ThemeProvider } from './ThemeProvider'

export function AppProviders({ queryClient, children }: { queryClient: QueryClient; children: ReactNode }) {
  return (
    <QueryProvider client={queryClient}>
      <ThemeProvider>{children}</ThemeProvider>
    </QueryProvider>
  )
}
