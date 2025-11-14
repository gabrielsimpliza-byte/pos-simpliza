import { Category, Product, Table, TableStatus, Printer, Addon, Observation } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 1, name: 'Bebidas', imageUrl: 'https://i.imgur.com/N36fRzL.png' },
  { id: 2, name: 'Pratos Principais', imageUrl: 'https://i.imgur.com/UANc2VO.png' },
  { id: 3, name: 'Sobremesas', imageUrl: 'https://i.imgur.com/uP5A779.png' },
  { id: 4, name: 'Aperitivos', imageUrl: 'https://i.imgur.com/sC3rW4I.png' },
];

export const INITIAL_PRINTERS: Printer[] = [
  { id: 1, name: 'Cozinha' },
  { id: 2, name: 'Bar' },
];

export const INITIAL_ADDONS: Addon[] = [
  { id: 1, name: 'Bacon Extra', price: 4.00 },
  { id: 2, name: 'Cheddar Extra', price: 3.50 },
  { id: 3, name: 'Ovo Frito', price: 2.50 },
  { id: 4, name: 'Cebola Caramelizada', price: 3.00 },
];

export const INITIAL_OBSERVATIONS: Observation[] = [
    { id: 1, name: 'Sem cebola' },
    { id: 2, name: 'Mal passado' },
    { id: 3, name: 'Ao ponto' },
    { id: 4, name: 'Bem passado' },
    { id: 5, name: 'Com gelo e limão' },
];

export const INITIAL_PRODUCTS: Product[] = [
  // Bebidas
  { id: 1, name: 'Água com Gás', price: 5.00, categoryIds: [1], imageUrl: 'https://i.imgur.com/w831vZN.png', description: 'Água mineral com gás, 300ml.', printable: true, printerId: 2 },
  { id: 2, name: 'Refrigerante', price: 7.00, categoryIds: [1], imageUrl: 'https://i.imgur.com/bMsf1fn.png', description: 'Lata 350ml, diversos sabores.', printable: true, printerId: 2 },
  { id: 3, name: 'Suco Natural', price: 9.00, categoryIds: [1], imageUrl: 'https://i.imgur.com/RTG5k93.png', description: 'Suco de laranja ou limão, 400ml.', printable: true, printerId: 2, availableObservationIds: [5] },
  { id: 4, name: 'Cerveja Long Neck', price: 12.00, categoryIds: [1], imageUrl: 'https://i.imgur.com/Uv2Yq4s.png', description: 'Heineken ou Budweiser.', printable: true, printerId: 2 },
  
  // Pratos Principais
  { id: 5, name: 'Filé Mignon com Fritas', price: 55.00, categoryIds: [2], imageUrl: 'https://i.imgur.com/YAmTj5T.png', description: 'Suculento filé mignon grelhado (200g) acompanhado de batatas fritas crocantes.', printable: true, printerId: 1, availableObservationIds: [2, 3, 4] },
  { id: 6, name: 'Salmão Grelhado', price: 65.00, categoryIds: [2], imageUrl: 'https://i.imgur.com/PYSd4OA.png', description: 'Posta de salmão grelhado com molho de maracujá e legumes salteados.', printable: true, printerId: 1 },
  { id: 7, name: 'Risoto de Camarão', price: 62.00, categoryIds: [2], imageUrl: 'https://i.imgur.com/JukgE8m.png', description: 'Arroz arbóreo cremoso com camarões frescos e um toque de parmesão.', printable: true, printerId: 1 },
  { id: 8, name: 'Hamburguer Gourmet', price: 45.00, categoryIds: [2, 4], imageUrl: 'https://i.imgur.com/S28lR68.png', description: 'Pão brioche, 180g de angus, queijo cheddar, bacon e maionese da casa.', printable: true, printerId: 1, availableAddonIds: [1, 2, 3, 4], availableObservationIds: [1, 2, 3, 4] },

  // Sobremesas
  { id: 9, name: 'Pudim de Leite', price: 15.00, categoryIds: [3], imageUrl: 'https://i.imgur.com/PLxR3p5.png', description: 'Pudim de leite condensado cremoso com calda de caramelo.', printable: true, printerId: 1 },
  { id: 10, name: 'Petit Gâteau', price: 22.00, categoryIds: [3], imageUrl: 'https://i.imgur.com/v1TfSA7.png', description: 'Bolinho de chocolate com interior cremoso, servido com sorvete de creme.', printable: true, printerId: 1 },
  { id: 11, name: 'Torta de Limão', price: 18.00, categoryIds: [3], imageUrl: 'https://i.imgur.com/Jp85Gv2.png', description: 'Massa crocante com recheio de limão e cobertura de merengue.', printable: true, printerId: 1 },

  // Aperitivos
  { id: 12, name: 'Batata Frita com Cheddar', price: 30.00, categoryIds: [4], imageUrl: 'https://i.imgur.com/4jq4Y1j.png', description: 'Porção generosa de batatas fritas com muito queijo cheddar e bacon.', printable: true, printerId: 1 },
  { id: 13, name: 'Anéis de Cebola', price: 25.00, categoryIds: [4], imageUrl: 'https://i.imgur.com/4zYgC2W.png', description: 'Anéis de cebola empanados e crocantes, acompanha molho barbecue.', printable: true, printerId: 1 },
  { id: 14, name: 'Bruschetta', price: 28.00, categoryIds: [4], imageUrl: 'https://i.imgur.com/vHqf3ca.png', description: 'Fatias de pão italiano com tomate fresco, alho e manjericão.', printable: true, printerId: 1 },
];

export const INITIAL_BALCAO_ORDER: Table = {
    id: 1,
    name: 'Balcão',
    status: TableStatus.Free,
    order: {
      items: [],
      total: 0,
    },
};