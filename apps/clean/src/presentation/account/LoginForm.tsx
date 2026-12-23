import { useState, type FormEvent } from 'react'
import { Button, Input } from '@/presentation/ui'
import { accountErrorMessage } from './error-messages'
import { loginSchema, type LoginInput } from './login-schema'
import styles from './LoginForm.module.css'
import { useLogin } from './use-login'

type FieldErrors = Partial<Record<keyof LoginInput, string>>

export function LoginForm({ onSuccess }: { onSuccess?: () => void }) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const mutation = useLogin()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = loginSchema.safeParse({
      email: String(form.get('email') ?? '').trim(),
      password: String(form.get('password') ?? ''),
    })

    if (!result.success) {
      const errors: FieldErrors = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0]
        if ((field === 'email' || field === 'password') && !errors[field]) errors[field] = issue.message
      }
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    mutation.mutate(result.data, { onSuccess: () => onSuccess?.() })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={styles.form}>
      <Input label="E-mail" name="email" type="email" autoComplete="email" error={fieldErrors.email} />
      <Input label="Senha" name="password" type="password" autoComplete="current-password" error={fieldErrors.password} />
      {mutation.isError && (
        <p role="alert" className={styles.error}>
          {accountErrorMessage(mutation.error)}
        </p>
      )}
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? 'Entrando…' : 'Entrar'}
      </Button>
    </form>
  )
}
