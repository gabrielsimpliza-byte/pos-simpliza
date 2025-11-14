import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CashRegister } from '../types';
import OpenRegisterModal from './modals/OpenRegisterModal';
import CloseRegisterModal from './modals/CloseRegisterModal';

const CashRegisterScreen: React.FC = () => {
    const { state, dispatch } = useApp();
    const [isOpening, setIsOpening] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [viewingRegister, setViewingRegister] = useState<CashRegister | null>(null);

    const currentRegister = state.cashRegisters.find(cr => cr.id === state.currentCashRegisterId);

    const handleOpenRegister = (openingFloat: number) => {
        dispatch({ type: 'OPEN_CASH_REGISTER', payload: { openingFloat } });
        setIsOpening(false);
    };
    
    const handleCloseRegister = (counted: { countedCash: number; countedCredit: number; countedDebit: number; countedPix: number }) => {
        dispatch({ type: 'CLOSE_CASH_REGISTER', payload: counted });
        setIsClosing(false);
    };
    
    const ValueRow: React.FC<{ label: string; value: number; color?: string; isBold?: boolean }> = ({ label, value, color, isBold }) => (
        <div className={`flex justify-between items-center py-1.5 ${isBold ? 'font-bold' : ''}`}>
            <span className="text-slate-600 dark:text-slate-300">{label}</span>
            <span className={color || 'text-slate-800 dark:text-white'}>R$ {value.toFixed(2).replace('.', ',')}</span>
        </div>
    );

    const renderRegisterDetails = (register: CashRegister) => {
        const isClosed = register.status === 'closed';
        const expectedTotalCash = register.openingFloat + register.expectedCash;

        return (
            <div className="p-4 space-y-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                 <h3 className="text-lg font-semibold border-b pb-2 mb-2 text-slate-800 dark:text-white">
                    {isClosed ? `Caixa Fechado - ${new Date(register.id).toLocaleDateString()}` : "Caixa Atual"}
                </h3>
                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                    <p>Abertura: {new Date(register.openingTime).toLocaleString()}</p>
                    {isClosed && register.closingTime && <p>Fechamento: {new Date(register.closingTime).toLocaleString()}</p>}
                    <ValueRow label="Fundo de Caixa (Troco)" value={register.openingFloat} />
                    <div className="pt-2 border-t mt-2"><h4 className="font-semibold text-slate-700 dark:text-slate-200">Valores Esperados</h4></div>
                    <ValueRow label="(+) Vendas em Dinheiro" value={register.expectedCash} color="text-green-600 dark:text-green-400" />
                    <ValueRow label="(=) Total em Dinheiro" value={expectedTotalCash} isBold />
                    <ValueRow label="(+) Vendas em Crédito" value={register.expectedCredit} color="text-green-600 dark:text-green-400" />
                    <ValueRow label="(+) Vendas em Débito" value={register.expectedDebit} color="text-green-600 dark:text-green-400" />
                    <ValueRow label="(+) Vendas em PIX" value={register.expectedPix} color="text-green-600 dark:text-green-400" />
                    <div className="pt-2 border-t mt-2">
                        <ValueRow label="Total de Vendas no Caixa" value={register.totalSales} isBold />
                    </div>

                    {isClosed && (
                         <>
                            <div className="pt-2 border-t mt-2"><h4 className="font-semibold text-slate-700 dark:text-slate-200">Valores Conferidos</h4></div>
                            <ValueRow label="Dinheiro Conferido" value={register.countedCash!} />
                            <ValueRow label="Crédito Conferido" value={register.countedCredit!} />
                            <ValueRow label="Débito Conferido" value={register.countedDebit!} />
                            <ValueRow label="PIX Conferido" value={register.countedPix!} />

                            <div className="pt-2 border-t mt-2"><h4 className="font-semibold text-slate-700 dark:text-slate-200">Diferenças</h4></div>
                            <ValueRow label="Diferença Dinheiro" value={register.cashDifference!} color={register.cashDifference! >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'} />
                            <ValueRow label="Diferença Crédito" value={register.creditDifference!} color={register.creditDifference! === 0 ? 'text-slate-500' : 'text-red-500 dark:text-red-400'} />
                            <ValueRow label="Diferença Débito" value={register.debitDifference!} color={register.debitDifference! === 0 ? 'text-slate-500' : 'text-red-500 dark:text-red-400'} />
                            <ValueRow label="Diferença PIX" value={register.pixDifference!} color={register.pixDifference! === 0 ? 'text-slate-500' : 'text-red-500 dark:text-red-400'} />
                            <div className="pt-2 border-t mt-2">
                                <ValueRow label="Diferença Total" value={register.totalDifference!} color={register.totalDifference! >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'} isBold />
                            </div>
                         </>
                    )}
                </div>
                 {!isClosed && (
                    <button onClick={() => setIsClosing(true)} className="w-full py-3 mt-4 rounded-lg bg-red-600 hover:bg-red-700 text-white transition">
                        Fechar Caixa
                    </button>
                )}
            </div>
        )
    };
    
    if (viewingRegister) {
        return <div className="p-4">
            <button onClick={() => setViewingRegister(null)} className="mb-4 py-2 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition">&larr; Voltar para o Histórico</button>
            {renderRegisterDetails(viewingRegister)}
        </div>
    }

    return (
        <div className="p-4 space-y-4">
            {currentRegister ? (
                renderRegisterDetails(currentRegister)
            ) : (
                <div className="p-6 text-center bg-white dark:bg-slate-800 rounded-lg shadow">
                    <p className="mb-4 text-slate-600 dark:text-slate-300">Nenhum caixa aberto no momento.</p>
                    <button onClick={() => setIsOpening(true)} className="py-3 px-6 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition">
                        Abrir Novo Caixa
                    </button>
                </div>
            )}
            
            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2 text-slate-800 dark:text-white">Histórico de Caixas</h3>
                 <ul className="space-y-2 max-h-96 overflow-y-auto scrollbar-hide">
                    {state.cashRegisters.filter(cr => cr.status === 'closed').length > 0 ? (
                        state.cashRegisters.filter(cr => cr.status === 'closed').reverse().map(cr => (
                            <li key={cr.id} onClick={() => setViewingRegister(cr)} className="p-3 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer border dark:border-slate-700">
                                <div>
                                    <p className="font-semibold text-slate-700 dark:text-slate-200">Caixa de {new Date(cr.openingTime).toLocaleDateString()}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(cr.openingTime).toLocaleTimeString()} - {cr.closingTime ? new Date(cr.closingTime).toLocaleTimeString() : ''}</p>
                                </div>
                                <span className={`font-semibold px-2 py-1 rounded-full text-sm ${cr.totalDifference === 0 ? 'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300' : cr.totalDifference! > 0 ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300'}`}>
                                    {cr.totalDifference! > 0 ? '+' : ''}R$ {cr.totalDifference?.toFixed(2).replace('.', ',')}
                                </span>
                            </li>
                        ))
                    ) : (
                        <p className="text-center py-4 text-slate-500 dark:text-slate-400">Nenhum caixa foi fechado ainda.</p>
                    )}
                </ul>
            </div>

            {isOpening && <OpenRegisterModal onClose={() => setIsOpening(false)} onConfirm={handleOpenRegister} />}
            {isClosing && currentRegister && <CloseRegisterModal onClose={() => setIsClosing(false)} onConfirm={handleCloseRegister} register={currentRegister} />}
        </div>
    );
};

export default CashRegisterScreen;
