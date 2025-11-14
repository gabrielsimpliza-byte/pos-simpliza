import React, { useState, FormEvent } from 'react';
import CurrencyInput from '../ui/CurrencyInput';
import { parseCurrency } from '../../utils/currency';

interface OpenRegisterModalProps {
    onClose: () => void;
    onConfirm: (openingFloat: number) => void;
}

const OpenRegisterModal: React.FC<OpenRegisterModalProps> = ({ onClose, onConfirm }) => {
    const [amountDigits, setAmountDigits] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const floatAmount = parseCurrency(amountDigits) / 100;
        onConfirm(!isNaN(floatAmount) && floatAmount >= 0 ? floatAmount : 0);
    };

    return (
        <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
            <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-sm">
                <h3 className="p-4 font-bold text-lg border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">Abrir Caixa</h3>
                <div className="p-4">
                    <label htmlFor="opening-float" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Valor inicial (Troco)</label>
                    <CurrencyInput
                        id="opening-float"
                        value={amountDigits}
                        onChange={setAmountDigits}
                        required
                        autoFocus
                        onFocus={(e) => e.target.select()}
                        placeholder="0,00"
                    />
                </div>
                <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                    <button type="button" onClick={onClose} className="w-full py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
                    <button type="submit" className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition">Confirmar Abertura</button>
                </div>
            </form>
        </div>
    );
};

export default OpenRegisterModal;
