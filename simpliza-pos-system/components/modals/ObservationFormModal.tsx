import React, { useState, useEffect, FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { Observation } from '../../types';

interface ObservationFormModalProps {
    observation: Observation | null;
    onClose: () => void;
}

const ObservationFormModal: React.FC<ObservationFormModalProps> = ({ observation, onClose }) => {
    const { dispatch } = useApp();
    const [name, setName] = useState('');

    useEffect(() => {
        if (observation) {
            setName(observation.name);
        } else {
            setName('');
        }
    }, [observation]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        const observationData = {
            id: observation ? observation.id : Date.now(),
            name: name.trim(),
        };

        if (observation) {
            dispatch({ type: 'UPDATE_OBSERVATION', payload: observationData });
        } else {
            dispatch({ type: 'ADD_OBSERVATION', payload: observationData });
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
            <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-sm">
                <h3 className="p-4 text-xl font-bold border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">
                    {observation ? 'Editar Observação' : 'Nova Observação'}
                </h3>
                <div className="p-4 space-y-4 relative">
                    <input type="text" id="obs-name" value={name} onChange={e => setName(e.target.value)} placeholder=" " required className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                    <label htmlFor="obs-name" className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-7 z-10 origin-[0] start-6 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Texto da observação</label>
                </div>
                <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                    <button type="button" onClick={onClose} className="w-full py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
                    <button type="submit" className="w-full py-2 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition">Salvar</button>
                </div>
            </form>
        </div>
    );
};

export default ObservationFormModal;
