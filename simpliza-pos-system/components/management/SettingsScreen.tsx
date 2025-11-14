import React from 'react';
import { useApp } from '../../context/AppContext';
import { ProductLayout } from '../../types';
import { ViewGridIcon, ViewListIcon } from '../Icons';
import PrinterManager from './PrinterManager';
import Toggle from '../ui/Toggle';
import NumberInput from '../ui/NumberInput';

const SettingsScreen: React.FC = () => {
    const { state, dispatch } = useApp();

    const handleServiceFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value);
        dispatch({ type: 'SET_SERVICE_FEE', payload: { percentage: isNaN(value) ? 0 : value }});
    };
    
    const handleTableCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value);
        dispatch({ type: 'SET_NUMBER_OF_TABLES', payload: { count: isNaN(value) ? 1 : value }});
    };
    
    const handleComandaCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value);
        dispatch({ type: 'SET_NUMBER_OF_COMANDAS', payload: { count: isNaN(value) ? 1 : value }});
    };

    const handleLayoutChange = (layout: ProductLayout) => {
        dispatch({ type: 'SET_PRODUCT_LAYOUT', payload: { layout } });
    };
    
    return (
        <div className="p-4 space-y-4">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2 text-slate-800 dark:text-white">Visualização</h3>
                <div className="space-y-2">
                    <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                        <span className="font-medium text-slate-700 dark:text-slate-300 mb-2 block">Layout do Cardápio</span>
                        <div className="flex gap-2">
                            <button onClick={() => handleLayoutChange('card')} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors ${state.productLayout === 'card' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40' : 'dark:border-slate-600'}`}>
                                <ViewGridIcon className="w-5 h-5" /><span>Card</span>
                            </button>
                            <button onClick={() => handleLayoutChange('list')} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors ${state.productLayout === 'list' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40' : 'dark:border-slate-600'}`}>
                               <ViewListIcon className="w-5 h-5" /><span>Lista</span>
                            </button>
                        </div>
                    </div>
                    <Toggle label="Tema Escuro" enabled={state.isDarkMode} onToggle={() => dispatch({ type: 'TOGGLE_DARK_MODE' })} />
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2 text-slate-800 dark:text-white">Impressão e Fluxo</h3>
                 <div className="space-y-2">
                    <Toggle label="Agrupar itens na via de produção" enabled={state.groupItemsOnProductionSlip} onToggle={() => dispatch({ type: 'TOGGLE_GROUP_ITEMS_ON_SLIP' })} />
                    <Toggle label="Imprimir fichas de item ao pagar" enabled={state.slipPrintingEnabled} onToggle={() => dispatch({ type: 'TOGGLE_SLIP_PRINTING' })} />
                    <Toggle label="Permanecer no menu após adicionar" enabled={state.stayOnMenuAfterAdd} onToggle={() => dispatch({ type: 'TOGGLE_STAY_ON_MENU' })} />
                    <Toggle label="Perguntar p/ imprimir via no balcão" enabled={state.askForProductionPrintOnBalcao} onToggle={() => dispatch({ type: 'TOGGLE_ASK_FOR_PRODUCTION_PRINT' })} />
                 </div>
            </div>
            
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2 text-slate-800 dark:text-white">Operação</h3>
                 <div className="space-y-2">
                    <Toggle label="Perguntar nº de pessoas na abertura" enabled={state.askForGuestCount} onToggle={() => dispatch({ type: 'TOGGLE_ASK_FOR_GUEST_COUNT' })} />
                    <Toggle label="Permitir pagamento parcial em mesas" enabled={state.allowPartialPayments} onToggle={() => dispatch({ type: 'TOGGLE_ALLOW_PARTIAL_PAYMENTS' })} />
                    <NumberInput id="num-tables" label="Número de Mesas" value={state.numberOfTables} onChange={handleTableCountChange} />
                    <NumberInput id="num-comandas" label="Número de Comandas" value={state.numberOfComandas} onChange={handleComandaCountChange} />
                    <NumberInput id="service-fee" label="Taxa de Serviço (%)" value={state.serviceFeePercentage} onChange={handleServiceFeeChange} />
                 </div>
            </div>

            <PrinterManager />
        </div>
    );
};

export default SettingsScreen;