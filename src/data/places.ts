export const categories = [
  { id: 'restaurantes', name: 'Restaurantes', icon: 'utensils', color: '#8a4c2b' },
  { id: 'cafeterias', name: 'Cafeterias', icon: 'coffee', color: '#76533e' },
  { id: 'bares', name: 'Bares', icon: 'beer', color: '#916026' },
  { id: 'sorveterias', name: 'Sorveterias', icon: 'icecream', color: '#91485f' },
  { id: 'lanchonetes', name: 'Lanchonetes', icon: 'sandwich', color: '#82602c' },
  { id: 'cachoeiras', name: 'Cachoeiras', icon: 'waves', color: '#286b7a' },
  { id: 'trilhas', name: 'Trilhas', icon: 'mountain', color: '#3f6843' },
  { id: 'historicos', name: 'Pontos históricos', icon: 'landmark', color: '#806045' },
  { id: 'parques', name: 'Praças e parques', icon: 'trees', color: '#336648' },
  { id: 'entretenimento', name: 'Entretenimento', icon: 'ticket', color: '#68598a' },
] as const;
export type CategoryId = typeof categories[number]['id'];
export type Outing = 'dois' | 'amigos' | 'economico' | 'escondidos';
export const outings: { id: Outing; name: string; description: string }[] = [
  { id: 'dois', name: 'Rolê a dois', description: 'Um tempo bom, só de vocês.' },
  { id: 'amigos', name: 'Com os amigos', description: 'Junte a turma e colecione histórias.' },
  { id: 'economico', name: 'Rolê econômico', description: 'Dias especiais que cabem no bolso.' },
  { id: 'escondidos', name: 'Cantinhos escondidos', description: 'Saia do óbvio. Descubra o inesperado.' },
];
export interface Place {
  id: string; name: string; category: CategoryId; summary: string; description: string;
  area: string; address?: string; hours?: string; phone?: string; instagram?: string;
  price?: 'gratis' | '$' | '$$' | '$$$'; tags: Outing[];
  coordinates: [number, number]; images: string[]; featured?: boolean;
  isDemo: boolean; coordinatePrecision: 'demo' | 'verified'; sourceUrl?: string;
}
const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=80`;
export const photos = {
  mountain: photo('photo-1464822759023-fed622ff2c3b'),
  falls: photo('photo-1432405972618-c60b0225b8f9'),
  coffee: photo('photo-1442512595331-e89e73853f31'),
  food: photo('photo-1414235077428-338989a2e8c0'),
  trail: photo('photo-1551632811-561732d1e306'),
  park: photo('photo-1441974231531-c6227db76b6e'),
  bar: photo('photo-1514933651103-005eec06c04b'),
  icecream: photo('photo-1563805042-7684c019e1cb'),
  sandwich: photo('photo-1553909489-cd47e0ef937f'),
  history: photo('photo-1519501025264-65ba15a82390'),
};
// Todos os registros abaixo são exemplos fictícios. Coordenadas servem apenas à demonstração.
const demo = (p: Omit<Place, 'isDemo' | 'coordinatePrecision' | 'description'>): Place => ({
  ...p, isDemo: true, coordinatePrecision: 'demo',
  description: `${p.summary} Este lugar foi criado para demonstrar o Bora BC e não representa um estabelecimento ou atração real. A fotografia é ilustrativa e a posição no mapa é fictícia. Endereço, contatos, acesso e funcionamento precisam de verificação antes de um cadastro real.`,
});
export const places: Place[] = [
  demo({ id: 'cachoeira-do-encontro', name: 'Cachoeira do Encontro', category: 'cachoeiras', summary: 'Água fresca, sombra e uma pausa no ritmo da natureza.', area: 'Arredores · área ilustrativa', price: 'gratis', tags: ['amigos', 'economico', 'escondidos'], coordinates: [-19.927, -43.475], images: [photos.falls, photos.park], featured: true }),
  demo({ id: 'cafe-raiz', name: 'Café Raiz', category: 'cafeterias', summary: 'Café passado na hora e uma boa conversa sem pressa.', area: 'Centro · área ilustrativa', price: '$', tags: ['dois', 'economico'], coordinates: [-19.938, -43.484], images: [photos.coffee, photos.food], featured: true }),
  demo({ id: 'cozinha-da-vila', name: 'Cozinha da Vila', category: 'restaurantes', summary: 'Sabores de Minas e aquele almoço que abraça.', area: 'Centro · área ilustrativa', price: '$$', tags: ['dois', 'amigos'], coordinates: [-19.945, -43.487], images: [photos.food, photos.coffee], featured: true }),
  demo({ id: 'trilha-horizonte', name: 'Trilha do Horizonte', category: 'trilhas', summary: 'Um caminho entre o verde e uma vista para guardar.', area: 'Arredores · área ilustrativa', price: 'gratis', tags: ['amigos', 'economico', 'escondidos'], coordinates: [-19.955, -43.513], images: [photos.trail, photos.mountain] }),
  demo({ id: 'jardim-das-pausas', name: 'Jardim das Pausas', category: 'parques', summary: 'Um livro, uma sombra e tempo para desacelerar.', area: 'Área urbana · ilustrativa', price: 'gratis', tags: ['dois', 'economico', 'escondidos'], coordinates: [-19.932, -43.491], images: [photos.park, photos.mountain] }),
  demo({ id: 'bar-prosa', name: 'Bar da Prosa', category: 'bares', summary: 'Petiscos para dividir e histórias para colocar em dia.', area: 'Centro · área ilustrativa', price: '$$', tags: ['amigos', 'dois'], coordinates: [-19.941, -43.479], images: [photos.bar, photos.food] }),
  demo({ id: 'sorvete-da-praca', name: 'Sorvete da Praça', category: 'sorveterias', summary: 'Um encontro doce para deixar a tarde mais leve.', area: 'Área urbana · ilustrativa', price: '$', tags: ['dois', 'economico', 'amigos'], coordinates: [-19.936, -43.477], images: [photos.icecream, photos.coffee] }),
  demo({ id: 'pao-e-prosa', name: 'Pão & Prosa', category: 'lanchonetes', summary: 'Lanches caprichados para matar a fome do passeio.', area: 'Área urbana · ilustrativa', price: '$', tags: ['amigos', 'economico'], coordinates: [-19.948, -43.481], images: [photos.sandwich, photos.food] }),
  demo({ id: 'casa-das-memorias', name: 'Casa das Memórias', category: 'historicos', summary: 'Uma ideia de espaço para conhecer histórias e afetos locais.', area: 'Centro · área ilustrativa', tags: ['dois', 'amigos'], coordinates: [-19.941, -43.489], images: [photos.history, photos.mountain] }),
  demo({ id: 'quintal-cultural', name: 'Quintal Cultural', category: 'entretenimento', summary: 'Arte, encontros e espaço para novas descobertas.', area: 'Área urbana · ilustrativa', price: '$$', tags: ['amigos', 'escondidos'], coordinates: [-19.93, -43.482], images: [photos.bar, photos.park] }),
];
export const categoryFor = (id: CategoryId) => categories.find(c => c.id === id)!;
export const priceLabel = (price?: Place['price']) => price === 'gratis' ? 'Gratuito (exemplo)' : price ? `${price} · estimativa fictícia` : 'Preço não informado';
