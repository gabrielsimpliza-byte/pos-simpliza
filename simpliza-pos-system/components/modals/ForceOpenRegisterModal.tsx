import React, { useState, FormEvent } from 'react';
import CurrencyInput from '../ui/CurrencyInput';
import { parseCurrency } from '../../utils/currency';

interface ForceOpenRegisterModalProps {
    onConfirm: (openingFloat: number) => void;
}

const ForceOpenRegisterModal: React.FC<ForceOpenRegisterModalProps> = ({ onConfirm }) => {
    const [amountDigits, setAmountDigits] = useState('5000'); // Default R$ 50,00

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const floatAmount = parseCurrency(amountDigits) / 100;
        if (!isNaN(floatAmount) && floatAmount >= 0) {
            onConfirm(floatAmount);
        } else {
            alert("Por favor, insira um valor válido.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 modal-backdrop flex items-center justify-center z-[100] p-4">
            <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-sm">
                <h3 className="p-4 font-bold text-lg text-slate-800 dark:text-white">Abertura de Caixa Obrigatória</h3>
                <div className="p-4 space-y-2">
                    <p className="text-sm text-slate-600 dark:text-slate-300 text-center">É necessário abrir o caixa para iniciar as vendas.</p>
                    <div className="pt-2">
                        <label htmlFor="opening-float-main" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Valor inicial (Troco)</label>
                        <CurrencyInput
                            id="opening-float-main"
                            value={amountDigits}
                            onChange={setAmountDigits}
                            required
                            autoFocus
                            onFocus={(e) => e.target.select()}
                        />
                    </div>
                </div>
                <div className="p-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                    <button type="submit" className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition">Confirmar Abertura</button>
                </div>
            </form>
        </div>
    );
};

export default ForceOpenRegisterModal;
