import React, { useState, useEffect, FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { Category } from '../../types';
import ImageInput from '../ui/ImageInput';

interface CategoryFormModalProps {
  category: Category | null;
  onClose: () => void;
}

const CategoryFormModal: React.FC<CategoryFormModalProps> = ({ category, onClose }) => {
    const { dispatch } = useApp();
    const [name, setName] = useState('');
    const [imageUrl, setImageUrl] = useState('');

    useEffect(() => {
        if (category) {
            setName(category.name);
            setImageUrl(category.imageUrl || '');
        } else {
            setName('');
            setImageUrl('');
        }
    }, [category]);
    
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        
        const categoryData: Category = {
            id: category ? category.id : Date.now(),
            name: name.trim(),
            imageUrl,
        };
        
        if (category) {
            dispatch({ type: 'UPDATE_CATEGORY', payload: categoryData });
        } else {
            dispatch({ type: 'ADD_CATEGORY', payload: categoryData });
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
            <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-md">
                <h3 className="p-4 text-xl font-bold border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">
                    {category ? 'Editar Categoria' : 'Adicionar Categoria'}
                </h3>
                <div className="p-4 space-y-4">
                    <div className="relative">
                        <input type="text" id="category-name" value={name} onChange={(e) => setName(e.target.value)} placeholder=" " required className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                        <label htmlFor="category-name" className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Nome da categoria</label>
                    </div>
                    <ImageInput imageUrl={imageUrl} setImageUrl={setImageUrl} label="Imagem da Categoria" />
                </div>
                <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                    <button type="button" onClick={onClose} className="w-full py-2 px-4 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
                    <button type="submit" className="w-full py-2 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition">Salvar</button>
                </div>
            </form>
        </div>
    );
};

export default CategoryFormModal;
