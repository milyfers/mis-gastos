export type CategoryId = 'comida' | 'transporte' | 'casa' | 'escuela' | 'ocio' | 'salud' | 'otros';

export type Category = { id: CategoryId; label: string; color: string };

export const CATEGORIES: Category[] = [
  { id: 'comida', label: 'Comida', color: '#FF7A5C' },
  { id: 'transporte', label: 'Transporte', color: '#3CCFB0' },
  { id: 'casa', label: 'Casa', color: '#FFB320' },
  { id: 'escuela', label: 'Escuela', color: '#A99BFF' },
  { id: 'ocio', label: 'Ocio', color: '#FF8FBF' },
  { id: 'salud', label: 'Salud', color: '#5CC8FF' },
  { id: 'otros', label: 'Otros', color: '#BDB2D3' },
];

export function getCategory(id: string): Category {
  return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}
