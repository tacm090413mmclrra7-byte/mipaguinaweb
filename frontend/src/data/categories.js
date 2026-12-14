export const WOMEN_CATEGORIES = [
  { value: 'blusas', label: 'Blusas' },
  { value: 'camisas', label: 'Camisas' },
  { value: 'vestidos', label: 'Vestidos' },
  { value: 'faldas', label: 'Faldas' },
  { value: 'calzado', label: 'Calzado' },
  { value: 'pantalones', label: 'Pantalones' },
  { value: 'shorts', label: 'Shorts' },
]

export const MEN_CATEGORIES = [
  { value: 'camisas', label: 'Camisas' },
  { value: 'camisetas', label: 'Camisetas' },
  { value: 'pantalones', label: 'Pantalones' },
  { value: 'calzado', label: 'Calzado' },
  { value: 'traje', label: 'Traje' },
]

export function categoriesForGender(gender) {
  return gender === 'hombres' ? MEN_CATEGORIES : WOMEN_CATEGORIES
}

export function defaultCategoryForGender(gender) {
  return gender === 'hombres' ? 'camisas' : 'blusas'
}
