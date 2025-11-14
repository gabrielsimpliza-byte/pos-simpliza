import React, { useState, useEffect, FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import ImageInput from '../ui/ImageInput';
import { parseCurrency } from '../../utils/currency';
import CurrencyInput from '../ui/CurrencyInput';

interface ProductFormModalProps {
    product: Product | null;
    onClose: () => void;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({ product, onClose }) => {
    const { state, dispatch } = useApp();
    const [name, setName] = useState('');
    const [priceDigits, setPriceDigits] = useState('');
    const [description, setDescription] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [categoryIds, setCategoryIds] = useState<number[]>([]);
    const [printable, setPrintable] = useState(false);
    const [printerId, setPrinterId] = useState<number | undefined>(state.printers[0]?.id);
    const [availableAddonIds, setAvailableAddonIds] = useState<number[]>([]);
    const [availableObservationIds, setAvailableObservationIds] = useState<number[]>([]);

    useEffect(() => {
        if (product) {
            setName(product.name);
            setPriceDigits(Math.round(product.price * 100).toString());
            setDescription(product.description || '');
            setImageUrl(product.imageUrl || '');
            setCategoryIds(product.categoryIds || []);
            setPrintable(product.printable || false);
            setPrinterId(product.printerId);
            setAvailableAddonIds(product.availableAddonIds || []);
            setAvailableObservationIds(product.availableObservationIds || []);
        } else {
            setName('');
            setPriceDigits('');
            setDescription('');
            setImageUrl('');
            setCategoryIds([]);
            setPrintable(false);
            setPrinterId(state.printers[0]?.id);
            setAvailableAddonIds([]);
            setAvailableObservationIds([]);
        }
    }, [product, state.printers]);
    
    const handleToggle = (setter: React.Dispatch<React.SetStateAction<number[]>>, id: number) => {
        setter(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !priceDigits || categoryIds.length === 0) {
            alert("Por favor, preencha o nome, o preço e selecione ao menos uma categoria.");
            return;
        }
        
        const productData: Product = {
            id: product ? product.id : Date.now(),
            name,
            price: parseCurrency(priceDigits) / 100,
            categoryIds, description, imageUrl, printable,
            printerId: printable ? printerId : undefined,
            availableAddonIds, availableObservationIds,
        };
        
        if (product) {
            dispatch({ type: 'UPDATE_PRODUCT', payload: { product: productData } });
        } else {
            dispatch({ type: 'ADD_PRODUCT', payload: productData });
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-50 p-4">
            <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
                 <h3 className="p-4 text-xl font-bold border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">
                    {product ? 'Editar Produto' : 'Novo Produto'}
                </h3>
                <div className="p-4 space-y-4 overflow-y-auto scrollbar-hide">
                    {/* Form Fields */}
                    <div className="relative"><input type="text" id="product-name" value={name} onChange={(e) => setName(e.target.value)} placeholder=" " required className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/><label htmlFor="product-name" className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Nome do produto</label></div>
                    <div><label htmlFor="product-price" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Preço</label><CurrencyInput id="product-price" value={priceDigits} onChange={setPriceDigits} required /></div>
                    <div className="relative"><textarea id="product-desc" value={description} onChange={e => setDescription(e.target.value)} placeholder=" " className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white" rows={2}/><label htmlFor="product-desc" className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Descrição</label></div>
                    <ImageInput imageUrl={imageUrl} setImageUrl={setImageUrl} label="Imagem do Produto" />
                    
                    {/* Category Selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Categorias</label>
                        <div className="max-h-40 overflow-y-auto space-y-2 rounded-md border p-3 bg-slate-50 dark:bg-slate-700/50 dark:border-slate-600">
                            {state.categories.map(cat => (<label key={cat.id} className="flex items-center space-x-3 cursor-pointer p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-600/50"><input type="checkbox" checked={categoryIds.includes(cat.id)} onChange={() => handleToggle(setCategoryIds, cat.id)} className="form-checkbox h-5 w-5 text-blue-600 rounded" /><span className="text-slate-700 dark:text-slate-300">{cat.name}</span></label>))}
                        </div>
                    </div>
                    
                    <div className="border-t border-slate-200 dark:border-slate-700 my-2"></div>
                    
                    {/* Addons & Observations */}
                    <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Adicionais</label><div className="space-y-2 max-h-32 overflow-y-auto pr-2">{state.addons.map(addon => (<div key={addon.id} onClick={() => handleToggle(setAvailableAddonIds, addon.id)} className={`flex items-center justify-between p-2 rounded-lg border-2 cursor-pointer transition ${availableAddonIds.includes(addon.id) ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40' : 'dark:border-slate-600'}`}><span>{addon.name}</span><span className="font-semibold">+ R$ {addon.price.toFixed(2)}</span></div>))}</div></div>
                    <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Observações</label><div className="space-y-2 max-h-32 overflow-y-auto pr-2">{state.observations.map(obs => (<div key={obs.id} onClick={() => handleToggle(setAvailableObservationIds, obs.id)} className={`p-2 rounded-lg border-2 cursor-pointer transition ${availableObservationIds.includes(obs.id) ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40' : 'dark:border-slate-600'}`}><span>{obs.name}</span></div>))}</div></div>

                    <div className="border-t border-slate-200 dark:border-slate-700 my-2"></div>

                    {/* Printer Settings */}
                    <label className="flex items-center space-x-3 cursor-pointer"><input type="checkbox" checked={printable} onChange={(e) => setPrintable(e.target.checked)} className="form-checkbox h-5 w-5 text-blue-600 rounded" /><span>Imprimir na produção?</span></label>
                    {printable && (<select value={printerId} onChange={(e) => setPrinterId(Number(e.target.value))} required className="w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white">{state.printers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>)}
                </div>
                <div className="p-4 mt-auto bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-700 flex gap-4">
                    <button type="button" onClick={onClose} className="w-full py-2 px-4 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
                    <button type="submit" className="w-full py-2 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition">Salvar</button>
                </div>
            </form>
        </div>
    );
};

export default ProductFormModal;
