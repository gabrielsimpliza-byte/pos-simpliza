import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { TrashIcon, PlusCircleIcon } from '../Icons';
import ConfirmationModal from '../modals/ConfirmationModal';
import ProductFormModal from '../modals/ProductFormModal';

const ProductManager: React.FC = () => {
    const { state, dispatch } = useApp();
    const [confirmDelete, setConfirmDelete] = useState<{ id: number; name: string } | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterCategory, setFilterCategory] = useState<number | 'all'>('all');

    const handleOpenAddModal = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!confirmDelete) return;
        dispatch({ type: 'DELETE_PRODUCT', payload: { productId: confirmDelete.id } });
        setConfirmDelete(null);
    };

    const filteredProducts = state.products.filter(p =>
        (filterCategory === 'all' || p.categoryIds.includes(filterCategory as number)) &&
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-4 space-y-4">
             <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Produtos ({filteredProducts.length})</h3>
                    <button onClick={handleOpenAddModal} className="flex items-center gap-1 text-sm py-1 px-3 rounded-full text-white bg-blue-600 hover:bg-blue-700">
                        <PlusCircleIcon className="w-4 h-4"/> Novo
                    </button>
                </div>
                <div className="flex gap-2 mb-2">
                    <div className="relative flex-grow">
                        <input type="text" id="search-product-man" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder=" " className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                        <label htmlFor="search-product-man" className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Buscar produto...</label>
                    </div>
                    <select value={filterCategory} onChange={e => setFilterCategory(e.target.value === 'all' ? 'all' : Number(e.target.value))} className="p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                        <option value="all">Todas as Categorias</option>
                        {state.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300 max-h-96 overflow-y-auto scrollbar-hide">
                    {filteredProducts.map(p => (
                        <li key={p.id} onClick={() => handleOpenEditModal(p)} className="p-2 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-700 rounded cursor-pointer">
                            <div className="flex items-center gap-3">
                                <img src={p.imageUrl} alt={p.name} className="w-8 h-8 rounded object-cover bg-slate-200"/>
                                <div>
                                    <p>{p.name}</p>
                                    <p className="text-xs text-slate-500">R$ {p.price.toFixed(2)}</p>
                                </div>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); setConfirmDelete({id: p.id, name: p.name})}} className="p-1 text-red-500 hover:text-red-700 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50" title="Excluir Produto"><TrashIcon className="w-4 h-4" /></button>
                        </li>
                    ))}
                </ul>
            </div>
            {isModalOpen && <ProductFormModal product={editingProduct} onClose={() => setIsModalOpen(false)} />}
            {confirmDelete && <ConfirmationModal message={`Tem certeza que deseja excluir o produto "${confirmDelete.name}"?`} onConfirm={handleConfirmDelete} onCancel={() => setConfirmDelete(null)} />}
        </div>
    );
};

export default ProductManager;
