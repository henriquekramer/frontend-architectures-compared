import { z } from 'zod'

/** Validação de formulário: assunto da presentation. O domínio não conhece o Zod. */
export const loginSchema = z.object({
  email: z.email('Informe um e-mail válido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
})

export type LoginInput = z.infer<typeof loginSchema>
