import React, { useState, useEffect, FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { Addon } from '../../types';
import { parseCurrency } from '../../utils/currency';
import CurrencyInput from '../ui/CurrencyInput';

interface AddonFormModalProps {
    addon: Addon | null;
    onClose: () => void;
}

const AddonFormModal: React.FC<AddonFormModalProps> = ({ addon, onClose }) => {
    const { dispatch } = useApp();
    const [name, setName] = useState('');
    const [priceDigits, setPriceDigits] = useState('');

    useEffect(() => {
        if (addon) {
            setName(addon.name);
            setPriceDigits(Math.round(addon.price * 100).toString());
        } else {
            setName('');
            setPriceDigits('');
        }
    }, [addon]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !priceDigits) return;

        const addonData: Addon = {
            id: addon ? addon.id : Date.now(),
            name: name.trim(),
            price: parseCurrency(priceDigits) / 100,
        };

        if (addon) {
            dispatch({ type: 'UPDATE_ADDON', payload: addonData });
        } else {
            dispatch({ type: 'ADD_ADDON', payload: addonData });
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
            <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-sm">
                <h3 className="p-4 text-xl font-bold border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">
                    {addon ? 'Editar Adicional' : 'Novo Adicional'}
                </h3>
                <div className="p-4 space-y-4">
                    <div className="relative">
                        <input type="text" id="addon-name" value={name} onChange={e => setName(e.target.value)} placeholder=" " required className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                        <label htmlFor="addon-name" className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Nome do adicional</label>
                    </div>
                     <div>
                        <label htmlFor="addon-price" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Preço</label>
                        <CurrencyInput id="addon-price" value={priceDigits} onChange={setPriceDigits} required autoFocus />
                    </div>
                </div>
                <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                    <button type="button" onClick={onClose} className="w-full py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
                    <button type="submit" className="w-full py-2 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition">Salvar</button>
                </div>
            </form>
        </div>
    );
};

export default AddonFormModal;
