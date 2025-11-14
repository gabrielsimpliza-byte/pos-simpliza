import React, { useState, FormEvent } from 'react';

interface GuestCountModalProps {
    onClose: () => void;
    onConfirm: (count: number) => void;
}

const GuestCountModal: React.FC<GuestCountModalProps> = ({ onClose, onConfirm }) => {
    const [count, setCount] = useState('2');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const numCount = parseInt(count, 10);
        if (!isNaN(numCount) && numCount > 0) {
            onConfirm(numCount);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
            <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-sm">
                <h3 className="p-4 font-bold text-lg border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">Número de Pessoas</h3>
                <div className="p-4 relative">
                    <input
                        id="guest-count"
                        type="number"
                        value={count}
                        onChange={(e) => setCount(e.target.value)}
                        required
                        autoFocus
                        onFocus={(e) => e.target.select()}
                        min="1"
                        className="peer w-full p-4 text-center text-2xl font-bold border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                    />
                </div>
                <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                    <button type="button" onClick={onClose} className="w-full py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
                    <button type="submit" className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition">Confirmar</button>
                </div>
            </form>
        </div>
    );
};

export default GuestCountModal;
