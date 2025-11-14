import React, { useState, FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { Printer } from '../../types';
import { TrashIcon } from '../Icons';
import ConfirmationModal from '../modals/ConfirmationModal';

const PrinterManager: React.FC = () => {
    const { state, dispatch } = useApp();
    const [newPrinterName, setNewPrinterName] = useState('');
    const [confirmDelete, setConfirmDelete] = useState<Printer | null>(null);

    const handleAddPrinter = (e: FormEvent) => {
        e.preventDefault();
        if (newPrinterName.trim()) {
            dispatch({ type: 'ADD_PRINTER', payload: { name: newPrinterName.trim() } });
            setNewPrinterName('');
        }
    };

    const handleConfirmDelete = () => {
        if (!confirmDelete) return;
        dispatch({ type: 'DELETE_PRINTER', payload: { printerId: confirmDelete.id } });
        setConfirmDelete(null);
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2 text-slate-800 dark:text-white">Impressoras</h3>
            <form onSubmit={handleAddPrinter} className="flex gap-2 mb-2">
                <div className="relative flex-grow">
                    <input type="text" id="printer-name" value={newPrinterName} onChange={e => setNewPrinterName(e.target.value)} placeholder=" " required className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                    <label htmlFor="printer-name" className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Nome (Ex: Cozinha)</label>
                </div>
                <button type="submit" className="py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700">Adicionar</button>
            </form>
             <ul className="space-y-1 text-slate-600 dark:text-slate-300 max-h-96 overflow-y-auto scrollbar-hide">
                {state.printers.map(printer => (
                    <li key={printer.id} className="p-2 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-700 rounded">
                       <span>{printer.name}</span>
                        <button onClick={() => setConfirmDelete(printer)} className="p-1 text-red-500 hover:text-red-700 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50" title="Excluir Impressora"><TrashIcon className="w-4 h-4" /></button>
                    </li>
                ))}
            </ul>
            {confirmDelete && <ConfirmationModal message={`Tem certeza que deseja excluir a impressora "${confirmDelete.name}"?`} onConfirm={handleConfirmDelete} onCancel={() => setConfirmDelete(null)} />}
        </div>
    );
};

export default PrinterManager;
