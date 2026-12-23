export type ProductRecord = {
  id: string
  name: string
  description: string
  price_in_cents: number
  image_url: string
  category_id: string
}

export type CategoryRecord = { id: string; name: string }

export type UserRecord = { id: string; name: string; email: string; password: string }

/** Imagem SVG gerada localmente: a demo não depende de rede externa. */
function placeholderImage(label: string, hue: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="hsl(${hue} 45% 85%)"/><text x="200" y="160" font-family="sans-serif" font-size="32" text-anchor="middle" fill="hsl(${hue} 45% 25%)">${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const seedCategories: CategoryRecord[] = [
  { id: 'livros', name: 'Livros' },
  { id: 'eletronicos', name: 'Eletrônicos' },
  { id: 'casa', name: 'Casa' },
]

const product = (
  id: string,
  name: string,
  description: string,
  priceInCents: number,
  categoryId: string,
  label: string,
  hue: number,
): ProductRecord => ({
  id,
  name,
  description,
  price_in_cents: priceInCents,
  image_url: placeholderImage(label, hue),
  category_id: categoryId,
})

export const seedProducts: ProductRecord[] = [
  product('p-01', 'Livro de arquitetura de software', 'Princípios para organizar sistemas que duram.', 8990, 'livros', 'Livro', 30),
  product('p-02', 'Livro de React moderno', 'Componentes, hooks e composição na prática.', 7450, 'livros', 'Livro', 200),
  product('p-03', 'Livro de TypeScript avançado', 'Tipos que documentam e protegem o código.', 6900, 'livros', 'Livro', 220),
  product('p-04', 'Livro de testes automatizados', 'Da pirâmide de testes ao TDD no dia a dia.', 5990, 'livros', 'Livro', 140),
  product('p-05', 'Fone de ouvido sem fio', 'Cancelamento de ruído e 30 horas de bateria.', 29990, 'eletronicos', 'Fone', 260),
  product('p-06', 'Teclado mecânico', 'Switches táteis, layout ABNT2 e iluminação.', 45900, 'eletronicos', 'Teclado', 280),
  product('p-07', 'Mouse ergonômico', 'Formato vertical para reduzir a tensão no punho.', 18990, 'eletronicos', 'Mouse', 300),
  product('p-08', 'Monitor 27 polegadas', 'Resolução QHD com ajuste de altura.', 149900, 'eletronicos', 'Monitor', 320),
  product('p-09', 'Caneca térmica', 'Mantém o café quente por até 6 horas.', 7990, 'casa', 'Caneca', 20),
  product('p-10', 'Luminária de mesa', 'Luz regulável com três temperaturas de cor.', 12990, 'casa', 'Luminária', 45),
  product('p-11', 'Cadeira de escritório', 'Apoio lombar ajustável e braços 3D.', 89900, 'casa', 'Cadeira', 90),
  product('p-12', 'Suporte para notebook', 'Alumínio, dobrável, seis níveis de altura.', 9990, 'casa', 'Suporte', 170),
]

export const seedUsers: UserRecord[] = [
  { id: 'u-01', name: 'Pessoa Demo', email: 'demo@mini-loja.test', password: 'demo1234' },
]

export type CouponRecord = {
  code: string
  kind: 'percentage' | 'fixed'
  percent?: number
  amount_in_cents?: number
  minimum_in_cents?: number
  category_id?: string
  /** ISO 8601. O servidor falso devolve o cupom mesmo vencido: quem decide é o front, pelo Clock. */
  expires_at?: string
}

export const seedCoupons: CouponRecord[] = [
  { code: 'BEMVINDO10', kind: 'percentage', percent: 10, minimum_in_cents: 10000 },
  { code: 'MENOS30', kind: 'fixed', amount_in_cents: 3000, minimum_in_cents: 15000 },
  { code: 'CASA15', kind: 'percentage', percent: 15, category_id: 'casa' },
  { code: 'NATAL2025', kind: 'percentage', percent: 10, expires_at: '2025-12-26T03:00:00.000Z' },
]
