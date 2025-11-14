import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DashboardIcon, BoxIcon, SettingsIcon, TableIcon, LogoutIcon, CashRegisterIcon } from './Icons';
import ConfirmationModal from './modals/ConfirmationModal';
import Dashboard from './management/Dashboard';
import CategoryManager from './management/CategoryManager';
import ProductManager from './management/ProductManager';
import AddonManager from './management/AddonManager';
import ObservationManager from './management/ObservationManager';
import SettingsScreen from './management/SettingsScreen';
import CashRegisterScreen from './CashRegisterScreen';

interface ManagementScreenProps {
  setActiveView: () => void;
}

type ActiveTab = 'dashboard' | 'cardapio' | 'caixa' | 'ajustes';
type ActiveCardapioTab = 'produtos' | 'categorias' | 'adicionais' | 'observacoes';

export const ManagementScreen: React.FC<ManagementScreenProps> = ({ setActiveView }) => {
    const { dispatch } = useApp();
    const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
    const [activeCardapioTab, setActiveCardapioTab] = useState<ActiveCardapioTab>('produtos');
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

    const TabButton: React.FC<{ tab: ActiveTab; label: string; icon: React.ReactNode; }> = ({ tab, label, icon }) => {
        const isActive = activeTab === tab;
        return (
            <button
                onClick={() => setActiveTab(tab)}
                className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
                    isActive ? 'text-blue-500 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400'
                }`}
            >
                {icon}
                <span className="text-xs mt-1">{label}</span>
            </button>
        );
    };
    
    const NavButton: React.FC<{ onClick: () => void; label: string; icon: React.ReactNode; }> = ({ onClick, label, icon }) => (
        <button
            onClick={onClick}
            className="flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400"
        >
            {icon}
            <span className="text-xs mt-1">{label}</span>
        </button>
    );

    const CardapioSubTab: React.FC<{ tab: ActiveCardapioTab; label: string }> = ({ tab, label }) => {
        const isActive = activeCardapioTab === tab;
        return (
            <button
                onClick={() => setActiveCardapioTab(tab)}
                className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors whitespace-nowrap flex-shrink-0 ${
                    isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                }`}
            >
                {label}
            </button>
        );
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <Dashboard />;
            case 'cardapio':
                return (
                    <div>
                        <div className="p-4 flex justify-center flex-wrap gap-2 bg-slate-100 dark:bg-slate-900 sticky top-0 z-10">
                            <CardapioSubTab tab="produtos" label="Produtos" />
                            <CardapioSubTab tab="categorias" label="Categorias" />
                            <CardapioSubTab tab="adicionais" label="Adicionais" />
                            <CardapioSubTab tab="observacoes" label="Observações" />
                        </div>
                        {activeCardapioTab === 'produtos' && <ProductManager />}
                        {activeCardapioTab === 'categorias' && <CategoryManager />}
                        {activeCardapioTab === 'adicionais' && <AddonManager />}
                        {activeCardapioTab === 'observacoes' && <ObservationManager />}
                    </div>
                );
            case 'caixa':
                return <CashRegisterScreen />;
            case 'ajustes':
                return <SettingsScreen />;
            default:
                return null;
        }
    };
    
    return (
        <div className="h-full w-full bg-slate-100 dark:bg-slate-900 flex flex-col">
            <header className="sticky top-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-4 shadow-sm flex items-center justify-between z-20 border-b border-slate-200 dark:border-slate-700">
                <h1 className="text-xl font-bold text-slate-800 dark:text-white">Gestão</h1>
                <button onClick={() => setIsLogoutModalOpen(true)} className="p-2 text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50" title="Sair">
                    <LogoutIcon className="w-6 h-6" />
                </button>
            </header>
            <main className="flex-grow overflow-y-auto scrollbar-hide">
                {renderContent()}
            </main>
            <nav className="sticky bottom-0 w-full h-16 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 shadow-lg flex z-20">
                <TabButton tab="dashboard" label="Dashboard" icon={<DashboardIcon className="w-6 h-6" />} />
                <TabButton tab="cardapio" label="Cardápio" icon={<BoxIcon className="w-6 h-6" />} />
                <TabButton tab="caixa" label="Caixa" icon={<CashRegisterIcon className="w-6 h-6" />} />
                <TabButton tab="ajustes" label="Ajustes" icon={<SettingsIcon className="w-6 h-6" />} />
                <NavButton onClick={setActiveView} label="Vendas" icon={<TableIcon className="w-6 h-6" />} />
            </nav>
             {isLogoutModalOpen && (
                <ConfirmationModal
                    message="Tem certeza que deseja sair?"
                    onConfirm={() => dispatch({ type: 'LOGOUT' })}
                    onCancel={() => setIsLogoutModalOpen(false)}
                    confirmText="Sair"
                />
            )}
        </div>
    );
};

export default ManagementScreen;
