/**
 * API cruzada: o que a entidade cart pode usar de product.
 * Existe para tornar o acoplamento entre entidades explícito e mínimo.
 * Só src/entities/cart deve importar deste arquivo.
 */
export type { ProductDto } from '../api/product.dto'
export { toProduct } from '../api/product.mapper'
export type { Product } from '../model/types'
