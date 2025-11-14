import React, { useState } from 'react';
import { Table, TableStatus } from '../../types';

interface LinkComandaModalProps {
    onClose: () => void;
    onConfirm: (tableId: number) => void;
    tables: Table[];
}

const LinkComandaModal: React.FC<LinkComandaModalProps> = ({ onClose, onConfirm, tables }) => {
    const [selectedTableId, setSelectedTableId] = useState<number | null>(null);
    const availableTables = tables.filter(t => t.status !== TableStatus.AwaitingPayment);

    return (
        <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-md">
                <h3 className="p-4 text-xl font-bold border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">Vincular Comanda à Mesa</h3>
                <div className="p-4">
                    <p className="mb-4 text-slate-600 dark:text-slate-300">Selecione uma mesa para vincular. Se estiver livre, será marcada como ocupada.</p>
                    {availableTables.length > 0 ? (
                        <div className="max-h-60 overflow-y-auto space-y-2 scrollbar-hide pr-2">
                            {availableTables.map(table => (
                                <button
                                    key={table.id}
                                    onClick={() => setSelectedTableId(table.id)}
                                    className={`w-full text-left p-3 rounded-lg border-2 transition ${selectedTableId === table.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/50' : 'dark:border-slate-600'}`}
                                >
                                    <div className="flex justify-between">
                                        <span>{table.name}</span>
                                        <span className={`text-xs font-semibold ${table.status === TableStatus.Free ? 'text-green-600' : 'text-orange-600'}`}>{table.status}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center py-4 text-slate-500">Nenhuma mesa disponível para vínculo.</p>
                    )}
                </div>
                <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                    <button onClick={onClose} className="w-full py-2 rounded-lg bg-slate-200 dark:bg-slate-700">Cancelar</button>
                    <button onClick={() => selectedTableId && onConfirm(selectedTableId)} disabled={!selectedTableId} className="w-full py-2 rounded-lg bg-blue-600 text-white disabled:bg-slate-400">Confirmar Vínculo</button>
                </div>
            </div>
        </div>
    );
};

export default LinkComandaModal;
