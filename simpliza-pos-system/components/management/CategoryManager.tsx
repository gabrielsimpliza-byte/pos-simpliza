import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Category } from '../../types';
import { TrashIcon, PlusCircleIcon } from '../Icons';
import ConfirmationModal from '../modals/ConfirmationModal';
import CategoryFormModal from '../modals/CategoryFormModal';

const CategoryManager: React.FC = () => {
    const { state, dispatch } = useApp();
    const [confirmDelete, setConfirmDelete] = useState<{ id: number; name: string } | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [reorderMode, setReorderMode] = useState(false);

    const handleOpenAddModal = () => {
        setEditingCategory(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (category: Category) => {
        setEditingCategory(category);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!confirmDelete) return;
        dispatch({ type: 'DELETE_CATEGORY', payload: { categoryId: confirmDelete.id } });
        setConfirmDelete(null);
    };

    const handleReorder = (dragIndex: number, hoverIndex: number) => {
        dispatch({ type: 'REORDER_CATEGORIES', payload: { dragIndex, hoverIndex } });
    };

    const filteredCategories = state.categories.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-4 space-y-4">
            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Categorias ({filteredCategories.length})</h3>
                    <div className="flex items-center gap-2">
                         <button onClick={() => setReorderMode(!reorderMode)} className={`text-sm py-1 px-3 rounded-full ${reorderMode ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>
                            {reorderMode ? 'Concluir' : 'Reorganizar'}
                        </button>
                        <button onClick={handleOpenAddModal} className="flex items-center gap-1 text-sm py-1 px-3 rounded-full text-white bg-blue-600 hover:bg-blue-700">
                            <PlusCircleIcon className="w-4 h-4"/> Nova
                        </button>
                    </div>
                </div>
                 <div className="relative mb-2">
                    <input type="text" id="search-category" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder=" " className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                    <label htmlFor="search-category" className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Buscar categoria...</label>
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300 max-h-96 overflow-y-auto scrollbar-hide">
                    {filteredCategories.map((c) => {
                       const originalIndex = state.categories.findIndex(cat => cat.id === c.id);
                       return (
                        <li key={c.id} onClick={() => !reorderMode && handleOpenEditModal(c)} className={`p-2 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-700 rounded ${!reorderMode && 'cursor-pointer'}`}>
                            <div className="flex items-center gap-3">
                                <img src={c.imageUrl} alt={c.name} className="w-8 h-8 rounded object-contain bg-slate-200 p-1"/>
                                <span>{c.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                {reorderMode ? (
                                    <div className="flex items-center">
                                        <button onClick={(e) => { e.stopPropagation(); handleReorder(originalIndex, originalIndex - 1); }} disabled={originalIndex === 0} className="p-1 rounded-full disabled:opacity-30">↑</button>
                                        <button onClick={(e) => { e.stopPropagation(); handleReorder(originalIndex, originalIndex + 1); }} disabled={originalIndex === state.categories.length - 1} className="p-1 rounded-full disabled:opacity-30">↓</button>
                                    </div>
                                ) : (
                                    <button onClick={(e) => { e.stopPropagation(); setConfirmDelete({id: c.id, name: c.name})}} className="p-1 text-red-500 hover:text-red-700 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50" title="Excluir Categoria"><TrashIcon className="w-4 h-4" /></button>
                                )}
                            </div>
                        </li>
                    )})}
                </ul>
            </div>
            {isModalOpen && <CategoryFormModal category={editingCategory} onClose={() => setIsModalOpen(false)} />}
            {confirmDelete && <ConfirmationModal message={`Tem certeza que deseja excluir a categoria "${confirmDelete.name}"? Esta ação removerá a categoria de todos os produtos.`} onConfirm={handleConfirmDelete} onCancel={() => setConfirmDelete(null)} />}
        </div>
    );
};

export default CategoryManager;
