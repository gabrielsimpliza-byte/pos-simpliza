import React, { createContext, useContext, useReducer, ReactNode, Dispatch, useEffect } from 'react';
import { AppState, Action, TableStatus, OrderItem, Table, SalesMode, Order, Product, Addon, Observation, OrderItemAddon, User, CashRegister, Payment } from '../types';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_BALCAO_ORDER, INITIAL_PRINTERS, INITIAL_ADDONS, INITIAL_OBSERVATIONS } from '../constants';

const LOCAL_STORAGE_KEY = 'simpliza-pos-state';

const generateSalesItems = (count: number, prefix: 'Mesa' | 'Comanda'): Table[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${prefix} ${i + 1}`,
    status: TableStatus.Free,
    order: {
      items: [],
      total: 0,
    },
    ...(prefix === 'Mesa' && { linkedComandaIds: [], partialPayments: [] }),
  }));

const defaultNumberOfTables = 12;
const defaultNumberOfComandas = 20;

const initialState: AppState = {
  categories: INITIAL_CATEGORIES,
  products: INITIAL_PRODUCTS,
  printers: INITIAL_PRINTERS,
  addons: INITIAL_ADDONS,
  observations: INITIAL_OBSERVATIONS,
  tables: generateSalesItems(defaultNumberOfTables, 'Mesa'),
  comandas: generateSalesItems(defaultNumberOfComandas, 'Comanda'),
  balcaoOrder: INITIAL_BALCAO_ORDER,
  totalSales: 0,
  salesHistory: [],
  isAuthenticated: false,
  slipPrintingEnabled: false,
  stayOnMenuAfterAdd: false,
  isDarkMode: false,
  serviceFeePercentage: 10,
  numberOfTables: defaultNumberOfTables,
  numberOfComandas: defaultNumberOfComandas,
  askForProductionPrintOnBalcao: true,
  productLayout: 'card',
  groupItemsOnProductionSlip: true,
  allowPartialPayments: false,
  askForGuestCount: true,
  users: [],
  cashRegisters: [],
  currentCashRegisterId: null,
};

const AppContext = createContext<{ state: AppState; dispatch: Dispatch<Action> } | undefined>(undefined);

// #region UTILITY FUNCTIONS
const areAddonsSame = (addons1?: OrderItemAddon[], addons2?: OrderItemAddon[]) => {
    if ((addons1?.length || 0) === 0 && (addons2?.length || 0) === 0) return true;
    if ((addons1?.length || 0) !== (addons2?.length || 0)) return false;
    if (!addons1 || !addons2) return false;

    const key1 = addons1.map(a => `${a.id}:${a.quantity}`).sort().join(',');
    const key2 = addons2.map(a => `${a.id}:${a.quantity}`).sort().join(',');
    return key1 === key2;
};

const areObservationsSame = (obs1?: Observation[], obs2?: Observation[]) => {
    if (!obs1 && !obs2) return true;
    if (!obs1 || !obs2 || obs1.length !== obs2.length) return false;
    const ids1 = obs1.map(o => o.id).sort();
    const ids2 = obs2.map(o => o.id).sort();
    return JSON.stringify(ids1) === JSON.stringify(ids2);
};

const calculateOrderTotal = (items: OrderItem[]): number => {
    return items.reduce((total, item) => {
        const productSubtotal = item.product.price * item.quantity;
        const addonsSubtotal = item.addons?.reduce((addonSum, addon) => {
            return addonSum + (addon.price * addon.quantity * item.quantity);
        }, 0) || 0;
        return total + productSubtotal + addonsSubtotal;
    }, 0);
};

/**
 * Retrieves the target object (Table, Comanda, or Balcao) based on the mode and id.
 */
const getTarget = (state: AppState, mode: SalesMode, id: number): Table | undefined => {
  if (mode === 'tables') return state.tables.find(t => t.id === id);
  if (mode === 'comandas') return state.comandas.find(c => c.id === id);
  if (mode === 'balcao') return state.balcaoOrder;
  return undefined;
};

/**
 * Returns an updated state with the modified target.
 */
const updateStateWithTarget = (state: AppState, mode: SalesMode, id: number, updatedTarget: Table): AppState => {
  if (mode === 'tables') return { ...state, tables: state.tables.map(t => t.id === id ? updatedTarget : t) };
  if (mode === 'comandas') return { ...state, comandas: state.comandas.map(c => c.id === id ? updatedTarget : c) };
  if (mode === 'balcao') return { ...state, balcaoOrder: updatedTarget };
  return state;
};
// #endregion

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'LOGIN': {
        const { emailOrUsername, password } = action.payload;
        const inputLower = emailOrUsername.toLowerCase();
        // Check default admin user first
        if (inputLower === 'garcom' && password === '123') {
            return { ...state, isAuthenticated: true };
        }
        // Check registered users by email or username
        const foundUser = state.users.find(u => 
            (u.email.toLowerCase() === inputLower || u.username.toLowerCase() === inputLower) && 
            u.password === password
        );
        if (foundUser) {
            return { ...state, isAuthenticated: true };
        }
        return state; // Login failed
    }
    
    case 'REGISTER_USER': {
        const newUser: User = { ...action.payload, id: Date.now() };
        return {
            ...state,
            users: [...state.users, newUser],
        };
    }
    
    case 'LOGOUT':
        // Reset to initial state but keep configurations and users
        return {
            ...initialState,
            users: state.users, // Persist users across sessions
            serviceFeePercentage: state.serviceFeePercentage,
            numberOfTables: state.numberOfTables,
            numberOfComandas: state.numberOfComandas,
            tables: generateSalesItems(state.numberOfTables, 'Mesa'),
            comandas: generateSalesItems(state.numberOfComandas, 'Comanda'),
            slipPrintingEnabled: state.slipPrintingEnabled,
            stayOnMenuAfterAdd: state.stayOnMenuAfterAdd,
            isDarkMode: state.isDarkMode,
            askForProductionPrintOnBalcao: state.askForProductionPrintOnBalcao,
            productLayout: state.productLayout,
            groupItemsOnProductionSlip: state.groupItemsOnProductionSlip,
            allowPartialPayments: state.allowPartialPayments,
            askForGuestCount: state.askForGuestCount,
        };

    // #region Settings Toggles
    case 'TOGGLE_DARK_MODE':
      return { ...state, isDarkMode: !state.isDarkMode };

    case 'TOGGLE_SLIP_PRINTING':
        return { ...state, slipPrintingEnabled: !state.slipPrintingEnabled };
    
    case 'TOGGLE_STAY_ON_MENU':
        return { ...state, stayOnMenuAfterAdd: !state.stayOnMenuAfterAdd };

    case 'TOGGLE_ASK_FOR_PRODUCTION_PRINT':
        return { ...state, askForProductionPrintOnBalcao: !state.askForProductionPrintOnBalcao };

    case 'TOGGLE_GROUP_ITEMS_ON_SLIP':
        return { ...state, groupItemsOnProductionSlip: !state.groupItemsOnProductionSlip };

    case 'TOGGLE_ALLOW_PARTIAL_PAYMENTS':
        return { ...state, allowPartialPayments: !state.allowPartialPayments };
        
    case 'TOGGLE_ASK_FOR_GUEST_COUNT':
        return { ...state, askForGuestCount: !state.askForGuestCount };
    // #endregion

    case 'SET_GUEST_COUNT': {
        const { mode, id, count } = action.payload;
        const target = getTarget(state, mode, id);
        if (!target) return state;

        const updatedTarget = { ...target, guestCount: count, status: TableStatus.Occupied };
        return updateStateWithTarget(state, mode, id, updatedTarget);
    }

    case 'ADD_ITEM_TO_ORDER': {
      const { mode, id, item } = action.payload;
      const target = getTarget(state, mode, id);
      if (!target) return state;

      const existingItem = target.order.items.find(i => 
          i.product.id === item.product.id && 
          i.notes === item.notes && 
          !i.printed && 
          areAddonsSame(i.addons, item.addons) &&
          areObservationsSame(i.observations, item.observations)
      );

      const newItems = existingItem
          ? target.order.items.map(i => i.id === existingItem.id ? { ...i, quantity: i.quantity + item.quantity } : i)
          : [...target.order.items, { ...item, id: Date.now(), printed: false }];
      
      const newTotal = calculateOrderTotal(newItems);
      const updatedTarget = { ...target, status: TableStatus.Occupied, order: { ...target.order, items: newItems, total: newTotal } };
      
      return updateStateWithTarget(state, mode, id, updatedTarget);
    }

    case 'REMOVE_ITEM_FROM_ORDER': {
      const { mode, id, itemId } = action.payload;
      const target = getTarget(state, mode, id);
      if (!target) return state;

      const newItems = target.order.items.filter(item => item.id !== itemId);
      const newTotal = calculateOrderTotal(newItems);
      const isLinkedTable = mode === 'tables' && (target.linkedComandaIds?.length || 0) > 0;
      const newStatus = newItems.length > 0 || isLinkedTable ? TableStatus.Occupied : TableStatus.Free;

      const updatedTarget = { ...target, status: newStatus, order: { ...target.order, items: newItems, total: newTotal } };

      return updateStateWithTarget(state, mode, id, updatedTarget);
    }

    case 'UPDATE_ITEM_NOTES': {
        const { mode, id, itemId, notes } = action.payload;
        const target = getTarget(state, mode, id);
        if (!target) return state;

        const newItems = target.order.items.map(item => item.id === itemId ? { ...item, notes, printed: false } : item);
        const updatedTarget = { ...target, order: { ...target.order, items: newItems } };

        return updateStateWithTarget(state, mode, id, updatedTarget);
    }

    case 'ADD_PARTIAL_PAYMENT': {
      const { tableId, payments } = action.payload;
      return {
        ...state,
        tables: state.tables.map(table => 
          table.id === tableId 
            ? { ...table, partialPayments: [...(table.partialPayments || []), ...payments] } 
            : table
        ),
      };
    }

    case 'PROCESS_PAYMENT': {
      const { mode, id, payments } = action.payload;
      const target = getTarget(state, mode, id);
      if (!target) return state;

      // Update sales history and total
      const newTotalSales = state.totalSales + target.order.total;
      const newSalesHistory = [...state.salesHistory, ...target.order.items];
      
      let newState = { ...state, totalSales: newTotalSales, salesHistory: newSalesHistory };

      // Update cash register if one is open
      if (newState.currentCashRegisterId) {
          newState.cashRegisters = newState.cashRegisters.map(cr => {
              if (cr.id === newState.currentCashRegisterId) {
                  const updatedRegister = { ...cr };

                  updatedRegister.totalSales += target.order.total;
                  updatedRegister.payments = [...cr.payments, ...payments];

                  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
                  const changeDue = totalPaid > target.order.total ? totalPaid - target.order.total : 0;
                  
                  payments.forEach(p => {
                      switch(p.method) {
                          case 'Dinheiro': 
                              // Add the full cash amount paid, then subtract change from the cash total
                              updatedRegister.expectedCash += p.amount - changeDue;
                              break;
                          case 'Crédito': updatedRegister.expectedCredit += p.amount; break;
                          case 'Débito': updatedRegister.expectedDebit += p.amount; break;
                          case 'PIX': updatedRegister.expectedPix += p.amount; break;
                      }
                  });
                  return updatedRegister;
              }
              return cr;
          });
      }

      // Clear the target
      if(mode === 'tables') {
        const clearLogic = (table: Table) => ({ ...table, status: TableStatus.Free, order: { items: [], total: 0 }, partialPayments: [], guestCount: undefined });
        newState.tables = state.tables.map(t => t.id === id ? clearLogic(t) : t);
      } else if (mode === 'comandas') {
        // Unlink from table if it was linked
        if (target.linkedTableId) {
            const tableId = target.linkedTableId;
            newState.tables = newState.tables.map(t => {
                if (t.id === tableId) {
                    const newLinkedComandaIds = t.linkedComandaIds?.filter(cId => cId !== id);
                    const shouldBeFree = (newLinkedComandaIds?.length || 0) === 0 && t.order.items.length === 0;
                    return { ...t, linkedComandaIds: newLinkedComandaIds, status: shouldBeFree ? TableStatus.Free : t.status };
                }
                return t;
            });
        }
        const clearLogic = (comanda: Table) => ({ ...comanda, name: `Comanda ${comanda.id}`, status: TableStatus.Free, order: { items: [], total: 0 }, linkedTableId: undefined, guestCount: undefined });
        newState.comandas = state.comandas.map(c => c.id === id ? clearLogic(c) : c);
      } else if (mode === 'balcao') {
        newState.balcaoOrder = { ...state.balcaoOrder, status: TableStatus.Free, order: { items: [], total: 0 }, guestCount: undefined };
      }
      
      return newState;
    }

    case 'MARK_ITEMS_AS_PRINTED': {
      const { mode, id } = action.payload;
      const target = getTarget(state, mode, id);
      if (!target) return state;

      const newItems = target.order.items.map(item => !item.printed ? { ...item, printed: true } : item);
      const updatedTarget = { ...target, order: { ...target.order, items: newItems } };

      return updateStateWithTarget(state, mode, id, updatedTarget);
    }

    case 'TRANSFER_ITEM': {
      const { mode, fromId, toId, itemId } = action.payload;

      const list = mode === 'tables' ? state.tables : state.comandas;
      const fromContainer = list.find(t => t.id === fromId);
      const itemToTransfer = fromContainer?.order.items.find(i => i.id === itemId);

      if (!itemToTransfer || !fromContainer) return state;

      const updatedList = list.map(container => {
        // Remove item from source
        if (container.id === fromId) {
          const newItems = container.order.items.filter(i => i.id !== itemId);
          const newTotal = calculateOrderTotal(newItems);
          let newStatus = newItems.length > 0 ? TableStatus.Occupied : TableStatus.Free;
          if (mode === 'tables' && newStatus === TableStatus.Free && (container.linkedComandaIds?.length || 0) > 0) {
              newStatus = TableStatus.Occupied;
          }
          return { ...container, status: newStatus, order: { items: newItems, total: newTotal } };
        }
        // Add item to destination
        if (container.id === toId) {
          const newItems = [...container.order.items, { ...itemToTransfer, printed: false }];
          const newTotal = calculateOrderTotal(newItems);
          return { ...container, status: TableStatus.Occupied, order: { items: newItems, total: newTotal } };
        }
        return container;
      });

      return mode === 'tables'
        ? { ...state, tables: updatedList }
        : { ...state, comandas: updatedList };
    }
    
    // #region Management Actions
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, { ...action.payload, id: Date.now() }] };

    case 'UPDATE_PRODUCT':
      return { ...state, products: state.products.map(p => p.id === action.payload.product.id ? action.payload.product : p) };
    
    case 'DELETE_PRODUCT':
      return { ...state, products: state.products.filter(p => p.id !== action.payload.productId) };
      
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, { ...action.payload, id: Date.now() }] };

    case 'UPDATE_CATEGORY':
      return { ...state, categories: state.categories.map(c => c.id === action.payload.id ? action.payload : c) };

    case 'DELETE_CATEGORY': {
      const { categoryId } = action.payload;
      return {
        ...state,
        categories: state.categories.filter(c => c.id !== categoryId),
        products: state.products.map(p => ({
            ...p,
            categoryIds: p.categoryIds.filter(id => id !== categoryId)
        })),
      };
    }
    
    case 'REORDER_CATEGORIES': {
      const { dragIndex, hoverIndex } = action.payload;
      const newCategories = [...state.categories];
      const [draggedItem] = newCategories.splice(dragIndex, 1);
      newCategories.splice(hoverIndex, 0, draggedItem);
      return { ...state, categories: newCategories };
    }

    case 'REORDER_PRODUCTS': {
        const { dragIndex, hoverIndex } = action.payload;
        const newProducts = [...state.products];
        const [draggedItem] = newProducts.splice(dragIndex, 1);
        newProducts.splice(hoverIndex, 0, draggedItem);
        return { ...state, products: newProducts };
    }
    
    case 'ADD_PRINTER':
      return { ...state, printers: [...state.printers, { ...action.payload, id: Date.now() }] };

    case 'DELETE_PRINTER': {
      const { printerId } = action.payload;
      return {
        ...state,
        printers: state.printers.filter(p => p.id !== printerId),
        products: state.products.map(p => p.printerId === printerId ? { ...p, printerId: undefined, printable: false } : p),
      };
    }
    
    case 'ADD_ADDON':
        return { ...state, addons: [...state.addons, { ...action.payload, id: Date.now() }] };
    
    case 'UPDATE_ADDON':
        return { ...state, addons: state.addons.map(a => a.id === action.payload.id ? action.payload : a) };
    
    case 'DELETE_ADDON':
        return {
            ...state,
            addons: state.addons.filter(a => a.id !== action.payload.addonId),
            products: state.products.map(p => ({
                ...p,
                availableAddonIds: p.availableAddonIds?.filter(id => id !== action.payload.addonId)
            }))
        };

    case 'ADD_OBSERVATION':
        return { ...state, observations: [...state.observations, { ...action.payload, id: Date.now() }] };

    case 'UPDATE_OBSERVATION':
        return { ...state, observations: state.observations.map(o => o.id === action.payload.id ? action.payload : o) };
    
    case 'DELETE_OBSERVATION':
        return {
            ...state,
            observations: state.observations.filter(o => o.id !== action.payload.observationId),
            products: state.products.map(p => ({
                ...p,
                availableObservationIds: p.availableObservationIds?.filter(id => id !== action.payload.observationId)
            }))
        };
    // #endregion

    // #region Table/Comanda specific actions
    case 'LOCK_TABLE': {
        const { id } = action.payload;
        return { ...state, tables: state.tables.map(t => t.id === id ? { ...t, status: TableStatus.AwaitingPayment } : t) };
    }

    case 'UNLOCK_TABLE': {
        const { id } = action.payload;
        return { ...state, tables: state.tables.map(t => t.id === id ? { ...t, status: TableStatus.Occupied } : t) };
    }

    case 'SET_SERVICE_FEE':
      return { ...state, serviceFeePercentage: action.payload.percentage };

    case 'SET_NUMBER_OF_TABLES': {
      const count = Math.max(1, Math.min(99, action.payload.count));
      return { ...state, numberOfTables: count, tables: generateSalesItems(count, 'Mesa') };
    }
      
    case 'SET_NUMBER_OF_COMANDAS': {
      const count = Math.max(1, Math.min(99, action.payload.count));
      return { ...state, numberOfComandas: count, comandas: generateSalesItems(count, 'Comanda') };
    }

    case 'UPDATE_COMANDA_NAME': {
        const { id, name } = action.payload;
        return { ...state, comandas: state.comandas.map(c => c.id === id ? { ...c, name } : c) };
    }

    case 'LINK_COMANDA_TO_TABLE': {
        const { comandaId, tableId } = action.payload;
        return {
            ...state,
            comandas: state.comandas.map(c => c.id === comandaId ? { ...c, linkedTableId: tableId } : c),
            tables: state.tables.map(t => {
                if (t.id === tableId) {
                    return { ...t, status: TableStatus.Occupied, linkedComandaIds: [...(t.linkedComandaIds || []), comandaId] };
                }
                return t;
            }),
        };
    }

    case 'UNLINK_COMANDA_FROM_TABLE': {
        const { comandaId } = action.payload;
        const comanda = state.comandas.find(c => c.id === comandaId);
        if (!comanda || !comanda.linkedTableId) return state;
        
        const { linkedTableId } = comanda;
        
        return {
            ...state,
            comandas: state.comandas.map(c => c.id === comandaId ? { ...c, linkedTableId: undefined } : c),
            tables: state.tables.map(t => {
                if (t.id === linkedTableId) {
                    const newLinkedIds = t.linkedComandaIds?.filter(id => id !== comandaId);
                    const shouldBeFree = (newLinkedIds?.length || 0) === 0 && t.order.items.length === 0;
                    return { ...t, linkedComandaIds: newLinkedIds, status: shouldBeFree ? TableStatus.Free : t.status };
                }
                return t;
            }),
        };
    }

    case 'SET_PRODUCT_LAYOUT':
        return { ...state, productLayout: action.payload.layout };
    // #endregion
    
    // #region Cash Register Actions
    case 'OPEN_CASH_REGISTER': {
        if (state.currentCashRegisterId) return state;
        const now = Date.now();
        const newRegister: CashRegister = {
            id: now, openingTime: now, closingTime: null, status: 'open',
            openingFloat: action.payload.openingFloat,
            expectedCash: 0, expectedCredit: 0, expectedDebit: 0, expectedPix: 0,
            totalSales: 0, countedCash: null, countedCredit: null, countedDebit: null,
            countedPix: null, cashDifference: null, creditDifference: null,
            debitDifference: null, pixDifference: null, totalDifference: null, payments: [],
        };
        return { ...state, cashRegisters: [...state.cashRegisters, newRegister], currentCashRegisterId: newRegister.id };
    }

    case 'CLOSE_CASH_REGISTER': {
        const { countedCash, countedCredit, countedDebit, countedPix } = action.payload;
        const currentRegister = state.cashRegisters.find(cr => cr.id === state.currentCashRegisterId);
        if (!currentRegister) return state;

        const expectedTotalCash = currentRegister.openingFloat + currentRegister.expectedCash;
        const cashDifference = countedCash - expectedTotalCash;
        const creditDifference = countedCredit - currentRegister.expectedCredit;
        const debitDifference = countedDebit - currentRegister.expectedDebit;
        const pixDifference = countedPix - currentRegister.expectedPix;
        
        const totalDifference = cashDifference + creditDifference + debitDifference + pixDifference;

        const updatedRegister: CashRegister = {
            ...currentRegister,
            status: 'closed', closingTime: Date.now(),
            countedCash, countedCredit, countedDebit, countedPix,
            cashDifference, creditDifference, debitDifference, pixDifference,
            totalDifference,
        };

        return {
            ...state,
            cashRegisters: state.cashRegisters.map(cr => cr.id === updatedRegister.id ? updatedRegister : cr),
            currentCashRegisterId: null,
        };
    }
    // #endregion

    default:
      return state;
  }
};

const initializer = (initial: AppState): AppState => {
    try {
        const storedStateJSON = window.localStorage.getItem(LOCAL_STORAGE_KEY);
        if (!storedStateJSON) return initial;

        const storedState = JSON.parse(storedStateJSON);

        const hydratedState = {
            ...initial,
            ...storedState,
            isAuthenticated: false, // For security, always start logged out
        };
        
        return hydratedState;

    } catch (e) {
        console.error("Could not load state from local storage", e);
        return initial;
    }
};


export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState, initializer);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error("Could not save state to local storage", e);
    }
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};