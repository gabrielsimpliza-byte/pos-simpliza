import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Observation } from '../../types';
import { TrashIcon, PlusCircleIcon } from '../Icons';
import ConfirmationModal from '../modals/ConfirmationModal';
import ObservationFormModal from '../modals/ObservationFormModal';

const ObservationManager: React.FC = () => {
    const { state, dispatch } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingObservation, setEditingObservation] = useState<Observation | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<Observation | null>(null);

    const handleOpenAddModal = () => {
        setEditingObservation(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (observation: Observation) => {
        setEditingObservation(observation);
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!confirmDelete) return;
        dispatch({ type: 'DELETE_OBSERVATION', payload: { observationId: confirmDelete.id } });
        setConfirmDelete(null);
    };

    return (
        <div className="p-4">
            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Observações ({state.observations.length})</h3>
                    <button onClick={handleOpenAddModal} className="flex items-center gap-1 text-sm py-1 px-3 rounded-full text-white bg-blue-600 hover:bg-blue-700">
                        <PlusCircleIcon className="w-4 h-4"/> Nova
                    </button>
                </div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-300 max-h-96 overflow-y-auto scrollbar-hide">
                    {state.observations.map(obs => (
                        <li key={obs.id} onClick={() => handleOpenEditModal(obs)} className="p-2 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-700 rounded cursor-pointer">
                            <p>{obs.name}</p>
                            <button onClick={(e) => { e.stopPropagation(); setConfirmDelete(obs)}} className="p-1 text-red-500 hover:text-red-700 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50" title="Excluir Observação"><TrashIcon className="w-4 h-4" /></button>
                        </li>
                    ))}
                </ul>
            </div>
            {isModalOpen && <ObservationFormModal observation={editingObservation} onClose={() => setIsModalOpen(false)} />}
            {confirmDelete && <ConfirmationModal message={`Tem certeza que deseja excluir a observação "${confirmDelete.name}"?`} onConfirm={handleConfirmDelete} onCancel={() => setConfirmDelete(null)} />}
        </div>
    );
};

export default ObservationManager;
