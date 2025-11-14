import React, { useState, FormEvent } from 'react';
import { CashRegister } from '../../types';
import CurrencyInput from '../ui/CurrencyInput';
import { parseCurrency } from '../../utils/currency';

interface CloseRegisterModalProps {
    onClose: () => void;
    onConfirm: (counted: { countedCash: number; countedCredit: number; countedDebit: number; countedPix: number }) => void;
    register: CashRegister;
}

const InputField: React.FC<{ id: string; label: string, value: string, onChange: (val: string) => void, expected: number }> = ({ id, label, value, onChange, expected }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
        <CurrencyInput id={id} value={value} onChange={onChange} />
         <small 
            className="text-xs text-slate-500 dark:text-slate-400 cursor-pointer hover:text-blue-500"
            onClick={() => onChange(Math.round(expected * 100).toString())}
            title="Clique para preencher com o valor esperado"
         >
            Esperado: R$ {expected.toFixed(2).replace('.', ',')}
        </small>
    </div>
);


const CloseRegisterModal: React.FC<CloseRegisterModalProps> = ({ onClose, onConfirm, register }) => {
    const [countedCashDigits, setCountedCashDigits] = useState('');
    const [countedCreditDigits, setCountedCreditDigits] = useState('');
    const [countedDebitDigits, setCountedDebitDigits] = useState('');
    const [countedPixDigits, setCountedPixDigits] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onConfirm({
            countedCash: parseCurrency(countedCashDigits) / 100,
            countedCredit: parseCurrency(countedCreditDigits) / 100,
            countedDebit: parseCurrency(countedDebitDigits) / 100,
            countedPix: parseCurrency(countedPixDigits) / 100,
        });
    };

    return (
        <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
            <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-sm">
                <h3 className="p-4 font-bold text-lg border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">Fechar Caixa</h3>
                <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                    <p className="text-sm text-center text-slate-600 dark:text-slate-300">Informe os valores totais contados para cada forma de pagamento.</p>
                    <InputField id="counted-cash" label="Total em Dinheiro" value={countedCashDigits} onChange={setCountedCashDigits} expected={register.openingFloat + register.expectedCash} />
                    <InputField id="counted-credit" label="Total em Crédito" value={countedCreditDigits} onChange={setCountedCreditDigits} expected={register.expectedCredit} />
                    <InputField id="counted-debit" label="Total em Débito" value={countedDebitDigits} onChange={setCountedDebitDigits} expected={register.expectedDebit} />
                    <InputField id="counted-pix" label="Total em PIX" value={countedPixDigits} onChange={setCountedPixDigits} expected={register.expectedPix} />
                </div>
                <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                    <button type="button" onClick={onClose} className="w-full py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
                    <button type="submit" className="w-full py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition">Confirmar Fechamento</button>
                </div>
            </form>
        </div>
    );
};

export default CloseRegisterModal;
