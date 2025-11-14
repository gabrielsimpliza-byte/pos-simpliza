import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Addon } from '../../types';
import { TrashIcon, PlusCircleIcon } from '../Icons';
import ConfirmationModal from '../modals/ConfirmationModal';
import AddonFormModal from '../modals/AddonFormModal';

const AddonManager: React.FC = () => {
    const { state, dispatch } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAddon, setEditingAddon] = useState<Addon | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<Addon | null>(null);

    const handleOpenAddModal = () => {
        setEditingAddon(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (addon: Addon) => {
        setEditingAddon(addon);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!confirmDelete) return;
        dispatch({ type: 'DELETE_ADDON', payload: { addonId: confirmDelete.id } });
        setConfirmDelete(null);
    };

    return (
        <div className="p-4">
            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Adicionais ({state.addons.length})</h3>
                    <button onClick={handleOpenAddModal} className="flex items-center gap-1 text-sm py-1 px-3 rounded-full text-white bg-blue-600 hover:bg-blue-700">
                        <PlusCircleIcon className="w-4 h-4"/> Novo
                    </button>
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300 max-h-96 overflow-y-auto scrollbar-hide">
                    {state.addons.map(addon => (
                        <li key={addon.id} onClick={() => handleOpenEditModal(addon)} className="p-2 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-700 rounded cursor-pointer">
                            <div>
                                <p>{addon.name}</p>
                                <p className="text-xs text-slate-500">R$ {addon.price.toFixed(2)}</p>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); setConfirmDelete(addon)}} className="p-1 text-red-500 hover:text-red-700 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50" title="Excluir Adicional"><TrashIcon className="w-4 h-4" /></button>
                        </li>
                    ))}
                </ul>
            </div>
            {isModalOpen && <AddonFormModal addon={editingAddon} onClose={() => setIsModalOpen(false)} />}
            {confirmDelete && <ConfirmationModal message={`Tem certeza que deseja excluir o adicional "${confirmDelete.name}"?`} onConfirm={handleConfirmDelete} onCancel={() => setConfirmDelete(null)} />}
        </div>
    );
};

export default AddonManager;
