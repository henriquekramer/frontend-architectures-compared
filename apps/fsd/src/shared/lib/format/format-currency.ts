const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Valores monetários trafegam em centavos (inteiros) para evitar erro de ponto flutuante. */
export function formatCurrency(cents: number): string {
  return brl.format(cents / 100)
}
