import React, { useState } from 'react';
import { OrderItem, Table } from '../../types';

interface TransferModalProps {
  item: OrderItem;
  mode: 'tables' | 'comandas';
  fromId: number;
  destinations: Table[];
  onClose: () => void;
  onConfirm: (toId: number) => void;
}

const TransferModal: React.FC<TransferModalProps> = ({ item, mode, fromId, destinations, onClose, onConfirm }) => {
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const availableDestinations = destinations.filter(d => d.id !== fromId);
    const title = mode === 'tables' ? 'Transferir Item para Mesa' : 'Transferir Item para Comanda';
    
    return (
        <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-50 p-4">
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-md">
                <h3 className="p-4 text-xl font-bold border-b border-slate-200 dark:border-slate-700">{title}</h3>
                <div className="p-4">
                    <p className="mb-4">Transferindo <strong>{item.quantity}x {item.product.name}</strong> para:</p>
                    <div className="max-h-60 overflow-y-auto space-y-2 scrollbar-hide">
                        {availableDestinations.map(dest => (
                            <button
                                key={dest.id}
                                onClick={() => setSelectedId(dest.id)}
                                className={`w-full text-left p-3 rounded-lg border-2 transition ${selectedId === dest.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/50' : 'dark:border-slate-600'}`}
                            >
                                {dest.name}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                    <button onClick={onClose} className="w-full py-2 rounded-lg bg-slate-200 dark:bg-slate-700">Cancelar</button>
                    <button onClick={() => selectedId && onConfirm(selectedId)} disabled={!selectedId} className="w-full py-2 rounded-lg bg-blue-600 text-white disabled:bg-slate-400">Confirmar</button>
                </div>
            </div>
        </div>
    );
};

export default TransferModal;
