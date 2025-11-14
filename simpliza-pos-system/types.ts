export interface Observation {
  id: number;
  name: string;
}

export interface Addon {
  id: number;
  name: string;
  price: number;
}

export interface Category {
  id: number;
  name: string;
  imageUrl?: string;
}

export interface Printer {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  categoryIds: number[];
  imageUrl?: string;
  description?: string;
  printable?: boolean;
  printerId?: number;
  availableAddonIds?: number[];
  availableObservationIds?: number[];
}

export interface OrderItemAddon {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export interface OrderItem {
  id: number; // This will be a timestamp for uniqueness
  product: Product;
  quantity: number;
  notes: string;
  printed?: boolean;
  addons?: OrderItemAddon[];
  observations?: Observation[];
}

export interface Order {
  items: OrderItem[];
  total: number;
}

export interface Payment {
  method: string;
  amount: number;
  nsu?: string;
}

export enum TableStatus {
  Free = 'Livre',
  Occupied = 'Ocupada',
  AwaitingPayment = 'Aguardando Pagamento',
}

export interface User {
  id: number;
  establishmentName: string;
  cpfCnpj: string;
  cep: string;
  address: string;
  phone: string;
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface Table {
  id: number;
  name: string;
  status: TableStatus;
  order: Order;
  linkedTableId?: number;
  linkedComandaIds?: number[];
  partialPayments?: Payment[];
  guestCount?: number;
}

export interface CashRegister {
  id: number; // opening timestamp
  openingTime: number;
  closingTime: number | null;
  status: 'open' | 'closed';
  openingFloat: number;
  
  expectedCash: number;
  expectedCredit: number;
  expectedDebit: number;
  expectedPix: number;
  
  totalSales: number; 

  countedCash: number | null;
  countedCredit: number | null;
  countedDebit: number | null;
  countedPix: number | null;
  
  cashDifference: number | null;
  creditDifference: number | null;
  debitDifference: number | null;
  pixDifference: number | null;
  totalDifference: number | null;

  payments: Payment[];
}

export type SalesMode = 'tables' | 'comandas' | 'balcao';

export type SalesView = 'mesas' | 'comandas' | 'balcao';

export type View = 'sales' | 'management';
export type Screen = 'sales' | 'order' | 'menu' | 'management';

export type AuthView = 'login' | 'register';

export type ProductLayout = 'card' | 'list';

export type AppState = {
  categories: Category[];
  products: Product[];
  printers: Printer[];
  addons: Addon[];
  observations: Observation[];
  tables: Table[];
  comandas: Table[];
  balcaoOrder: Table;
  totalSales: number;
  salesHistory: OrderItem[];
  isAuthenticated: boolean;
  slipPrintingEnabled: boolean;
  stayOnMenuAfterAdd: boolean;
  isDarkMode: boolean;
  serviceFeePercentage: number;
  numberOfTables: number;
  numberOfComandas: number;
  askForProductionPrintOnBalcao: boolean;
  productLayout: ProductLayout;
  groupItemsOnProductionSlip: boolean;
  allowPartialPayments: boolean;
  askForGuestCount: boolean;
  users: User[];
  cashRegisters: CashRegister[];
  currentCashRegisterId: number | null;
};

export type Action =
  | { type: 'LOGIN'; payload: { emailOrUsername: string; password: string } }
  | { type: 'LOGOUT' }
  | { type: 'REGISTER_USER'; payload: Omit<User, 'id'> }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'TOGGLE_SLIP_PRINTING' }
  | { type: 'TOGGLE_STAY_ON_MENU' }
  | { type: 'TOGGLE_ASK_FOR_PRODUCTION_PRINT' }
  | { type: 'ADD_ITEM_TO_ORDER'; payload: { mode: SalesMode; id: number; item: Omit<OrderItem, 'id' | 'printed'> } }
  | { type: 'SET_GUEST_COUNT'; payload: { mode: SalesMode; id: number; count: number } }
  | { type: 'REMOVE_ITEM_FROM_ORDER'; payload: { mode: SalesMode; id: number; itemId: number } }
  | { type: 'UPDATE_ITEM_NOTES'; payload: { mode: SalesMode; id: number; itemId: number; notes: string } }
  | { type: 'PROCESS_PAYMENT'; payload: { mode: SalesMode; id: number; payments: Payment[] } }
  | { type: 'ADD_PARTIAL_PAYMENT'; payload: { tableId: number; payments: Payment[] } }
  | { type: 'MARK_ITEMS_AS_PRINTED'; payload: { mode: SalesMode; id: number } }
  | { type: 'TRANSFER_ITEM'; payload: { mode: 'tables' | 'comandas'; fromId: number; toId: number; itemId: number } }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: { product: Product } }
  | { type: 'DELETE_PRODUCT'; payload: { productId: number } }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'REORDER_CATEGORIES'; payload: { dragIndex: number; hoverIndex: number } }
  | { type: 'REORDER_PRODUCTS'; payload: { dragIndex: number; hoverIndex: number } }
  | { type: 'DELETE_CATEGORY'; payload: { categoryId: number } }
  | { type: 'ADD_PRINTER'; payload: { name: string } }
  | { type: 'DELETE_PRINTER'; payload: { printerId: number } }
  | { type: 'ADD_ADDON'; payload: Omit<Addon, 'id'> }
  | { type: 'UPDATE_ADDON'; payload: Addon }
  | { type: 'DELETE_ADDON'; payload: { addonId: number } }
  | { type: 'ADD_OBSERVATION'; payload: Omit<Observation, 'id'> }
  | { type: 'UPDATE_OBSERVATION'; payload: Observation }
  | { type: 'DELETE_OBSERVATION'; payload: { observationId: number } }
  | { type: 'LOCK_TABLE'; payload: { id: number } }
  | { type: 'UNLOCK_TABLE'; payload: { id: number } }
  | { type: 'SET_SERVICE_FEE'; payload: { percentage: number } }
  | { type: 'SET_NUMBER_OF_TABLES'; payload: { count: number } }
  | { type: 'SET_NUMBER_OF_COMANDAS'; payload: { count: number } }
  | { type: 'UPDATE_COMANDA_NAME'; payload: { id: number; name: string } }
  | { type: 'LINK_COMANDA_TO_TABLE'; payload: { comandaId: number; tableId: number } }
  | { type: 'UNLINK_COMANDA_FROM_TABLE'; payload: { comandaId: number } }
  | { type: 'SET_PRODUCT_LAYOUT'; payload: { layout: ProductLayout } }
  | { type: 'TOGGLE_GROUP_ITEMS_ON_SLIP' }
  | { type: 'TOGGLE_ALLOW_PARTIAL_PAYMENTS' }
  | { type: 'TOGGLE_ASK_FOR_GUEST_COUNT' }
  | { type: 'OPEN_CASH_REGISTER'; payload: { openingFloat: number } }
  | { type: 'CLOSE_CASH_REGISTER'; payload: { countedCash: number; countedCredit: number; countedDebit: number; countedPix: number } };