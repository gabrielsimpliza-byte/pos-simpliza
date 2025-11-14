import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Category, Product, SalesMode, Addon, Observation, OrderItemAddon } from '../types';
import { ChevronLeftIcon, CheckCircleIcon } from './Icons';

interface AddItemModalProps {
  product: Product;
  onClose: () => void;
  onAddItem: (quantity: number, notes: string, addons: OrderItemAddon[], observations: Observation[]) => void;
}

const AddItemToast: React.FC<{ show: boolean }> = ({ show }) => {
    if (!show) return null;
    return (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-70 text-white p-6 rounded-lg flex flex-col items-center z-[60] animate-fade-in">
            <CheckCircleIcon className="w-16 h-16 text-green-400 mb-4" />
            <span className="text-lg font-semibold">Item adicionado!</span>
        </div>
    );
};

const AddItemModal: React.FC<AddItemModalProps> = ({ product, onClose, onAddItem }) => {
    const { state } = useApp();
    const [quantity, setQuantity] = useState(1);
    const [notes, setNotes] = useState('');
    const [addonQuantities, setAddonQuantities] = useState<Record<number, number>>({});
    const [selectedObservations, setSelectedObservations] = useState<Observation[]>([]);
    
    const availableAddons = useMemo(() => {
        return state.addons.filter(addon => product.availableAddonIds?.includes(addon.id));
    }, [product, state.addons]);

    const availableObservations = useMemo(() => {
        return state.observations.filter(obs => product.availableObservationIds?.includes(obs.id));
    }, [product, state.observations]);

    useEffect(() => {
        setQuantity(1);
        setNotes('');
        setAddonQuantities({});
        setSelectedObservations([]);
    }, [product]);
    
    const handleAddonQuantityChange = (addonId: number, change: number) => {
        setAddonQuantities(prev => {
            const currentQty = prev[addonId] || 0;
            const newQty = Math.max(0, currentQty + change);
            
            if (newQty === 0) {
                const { [addonId]: _, ...rest } = prev;
                return rest;
            }
            return { ...prev, [addonId]: newQty };
        });
    };
    
    const currentTotal = useMemo(() => {
        const productSubtotal = product.price * quantity;
        const addonsSubtotal = Object.entries(addonQuantities).reduce((sum, [addonId, addonQty]) => {
            const addon = availableAddons.find(a => a.id === Number(addonId));
            if (addon) {
                // Total for this addon is its price * its qty * the product qty
                // FIX: Explicitly cast addonQty to a number to resolve TypeScript error.
                const currentAddonTotal = addon.price * Number(addonQty) * quantity;
                return sum + currentAddonTotal;
            }
            return sum;
        }, 0);
        return productSubtotal + addonsSubtotal;
    }, [product, quantity, addonQuantities, availableAddons]);

    const handleObservationToggle = (observation: Observation) => {
        setSelectedObservations(prev =>
            prev.find(o => o.id === observation.id) ? prev.filter(o => o.id !== observation.id) : [...prev, observation]
        );
    };

    const handleConfirm = () => {
        const addonsForOrder: OrderItemAddon[] = Object.entries(addonQuantities)
            .map(([addonId, quantity]) => {
                const addon = availableAddons.find(a => a.id === Number(addonId));
                return addon ? { ...addon, quantity } : null;
            })
            .filter((a): a is OrderItemAddon => a !== null);
            
        onAddItem(quantity, notes, addonsForOrder, selectedObservations);
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm max-h-[90vh] flex flex-col">
                <div className="p-4 border-b dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">{product.name}</h3>
                    {product.description && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{product.description}</p>}
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Base: R$ {product.price.toFixed(2)}</p>
                </div>
                <div className="p-4 space-y-4 overflow-y-auto">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantidade</label>
                        <div className="flex items-center">
                            <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-l-md">-</button>
                            <input type="number" value={quantity} readOnly className="w-full text-center py-2 bg-transparent dark:text-white" />
                            <button onClick={() => setQuantity(q => q + 1)} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-r-md">+</button>
                        </div>
                    </div>

                    {availableAddons.length > 0 && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Adicionais</label>
                            <div className="space-y-2">
                                {availableAddons.map(addon => {
                                    const qty = addonQuantities[addon.id] || 0;
                                    return (
                                        <div key={addon.id} className={`flex items-center justify-between p-2 rounded-lg border-2 transition ${qty > 0 ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40' : 'dark:border-gray-600'}`}>
                                            <div>
                                                <span className="text-gray-800 dark:text-gray-200">{addon.name}</span>
                                                <span className="font-semibold text-sm text-gray-500 dark:text-gray-400 block">+ R$ {addon.price.toFixed(2)}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button type="button" onClick={() => handleAddonQuantityChange(addon.id, -1)} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-md text-lg font-bold leading-none">-</button>
                                                <span className="w-8 text-center font-semibold text-lg">{qty}</span>
                                                <button type="button" onClick={() => handleAddonQuantityChange(addon.id, 1)} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-md text-lg font-bold leading-none">+</button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                    
                    {availableObservations.length > 0 && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Observações Padrão</label>
                            <div className="space-y-2">
                                {availableObservations.map(obs => (
                                    <div key={obs.id} onClick={() => handleObservationToggle(obs)} className={`flex items-center justify-between p-2 rounded-lg border-2 cursor-pointer transition ${selectedObservations.some(o => o.id === obs.id) ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40' : 'dark:border-gray-600'}`}>
                                        <span className="text-gray-800 dark:text-gray-200">{obs.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="relative">
                        <textarea
                            id="manual-notes"
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            placeholder=" "
                            className="peer w-full p-2 border rounded-md bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                            rows={2}
                        />
                         <label htmlFor="manual-notes" className="absolute text-sm text-gray-700 dark:text-gray-300 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">
                            Observações Manuais
                        </label>
                    </div>
                </div>
                <div className="p-4 mt-auto bg-gray-50 dark:bg-gray-900 rounded-b-lg space-y-3">
                     <div className="flex justify-between items-center text-xl font-bold">
                        <span>Total:</span>
                        <span>R$ {currentTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={onClose} className="w-full py-2 px-4 rounded-md text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition">Cancelar</button>
                        <button onClick={handleConfirm} className="w-full py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700 transition">Adicionar</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

interface MenuScreenProps {
  mode: SalesMode;
  id: number;
  onBack: () => void;
}

const MenuScreen: React.FC<MenuScreenProps> = ({ mode, id, onBack }) => {
  const { state, dispatch } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(state.categories[0] || null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showToast, setShowToast] = useState(false);

  const { productLayout } = state;

  const filteredProducts = state.products.filter(product =>
    product.categoryIds.includes(selectedCategory?.id ?? -1) &&
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddItem = (quantity: number, notes: string, addons: OrderItemAddon[], observations: Observation[]) => {
    if (selectedProduct) {
      dispatch({
        type: 'ADD_ITEM_TO_ORDER',
        payload: {
          mode,
          id,
          item: {
            product: selectedProduct,
            quantity,
            notes,
            addons,
            observations,
          },
        },
      });
      setSelectedProduct(null);
      
      if (state.stayOnMenuAfterAdd) {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 1500);
      } else {
        onBack();
      }
    }
  };

  return (
    <div className="h-full w-full bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">
      <AddItemToast show={showToast} />
      <header className="sticky top-0 bg-white dark:bg-gray-800 p-4 shadow-md flex items-center z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700" title="Voltar">
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold">Adicionar Itens</h1>
      </header>
      
      <div className="p-4 sticky top-16 bg-gray-100 dark:bg-gray-900 z-10">
        <div className="relative mb-4">
            <input
            type="text"
            id="search-product"
            placeholder=" "
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="peer w-full p-3 border rounded-lg bg-white dark:bg-gray-700 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500"
            />
            <label htmlFor="search-product" className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] start-3 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">
                Buscar produto...
            </label>
        </div>
        <div className="flex space-x-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {state.categories.map(cat => (
             productLayout === 'card' ? (
                <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat)}
                className={`flex flex-col items-center space-y-2 p-2 rounded-lg whitespace-nowrap transition-colors w-24 flex-shrink-0 ${
                    selectedCategory?.id === cat.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}
                >
                <img src={cat.imageUrl} alt={cat.name} className="w-10 h-10 object-contain"/>
                <span className="text-xs font-medium">{cat.name}</span>
                </button>
            ) : (
                <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap transition-colors flex-shrink-0 ${
                        selectedCategory?.id === cat.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'
                    }`}
                >
                    {cat.name}
                </button>
            )
          ))}
        </div>
      </div>
      
      {productLayout === 'card' ? (
        <main className="p-3 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
            {filteredProducts.map(product => (
            <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden flex flex-col cursor-pointer hover:shadow-lg hover:scale-105 transition-transform"
            >
                <img src={product.imageUrl} alt={product.name} className="w-full h-20 object-cover"/>
                <div className="p-2 flex flex-col flex-grow justify-between">
                <div>
                    <h3 className="font-semibold text-sm text-gray-800 dark:text-white line-clamp-2">{product.name}</h3>
                    {product.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{product.description}</p>}
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-bold mt-1">R$ {product.price.toFixed(2)}</p>
                </div>
            </div>
            ))}
        </main>
      ) : (
        <main className="px-2 space-y-1 pb-4">
            {filteredProducts.map(product => (
                <div
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-3 flex justify-between items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                    <div className="flex-grow">
                         <h3 className="font-semibold text-sm text-gray-800 dark:text-white">{product.name}</h3>
                         {product.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{product.description}</p>}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-sm font-bold ml-4 whitespace-nowrap">R$ {product.price.toFixed(2)}</p>
                </div>
            ))}
        </main>
      )}

      {selectedProduct && <AddItemModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAddItem={handleAddItem} />}
    </div>
  );
};

export default MenuScreen;