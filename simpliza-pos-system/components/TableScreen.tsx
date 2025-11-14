import React, { useMemo, useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Table, TableStatus, SalesView, SalesMode } from '../types';
import { StorefrontIcon, TableIcon, TicketIcon, CheckIcon, UserIcon, ClockIcon, SettingsIcon, LinkIcon } from './Icons';
import GuestCountModal from './modals/GuestCountModal';
import ForceOpenRegisterModal from './modals/ForceOpenRegisterModal';

interface TableScreenProps {
  onSelect: (mode: 'tables' | 'comandas', tableId: number) => void;
  onSelectBalcao: () => void;
  setActiveView: () => void;
  activeSalesView: SalesView;
  onSalesViewChange: (view: SalesView) => void;
}

const statusConfig = {
    [TableStatus.Free]: { 
        icon: (props: any) => <CheckIcon {...props} />,
        bg: 'bg-green-500/10 dark:bg-green-500/20',
        text: 'text-green-600 dark:text-green-300',
    },
    [TableStatus.Occupied]: { 
        icon: (props: any) => <ClockIcon {...props} />,
        bg: 'bg-orange-500/10 dark:bg-orange-500/20',
        text: 'text-orange-600 dark:text-orange-400',
    },
    [TableStatus.AwaitingPayment]: { 
        icon: (props: any) => <UserIcon {...props} />,
        bg: 'bg-yellow-500/10 dark:bg-yellow-500/20',
        text: 'text-yellow-600 dark:text-yellow-400',
    },
};

const SalesCard: React.FC<{ item: Table; onClick: () => void; type: 'mesa' | 'comanda' }> = ({ item, onClick, type }) => {
  const { state } = useApp();
  const config = statusConfig[item.status];
  
  const isComanda = type === 'comanda';
  const linkedTable = isComanda && item.linkedTableId ? state.tables.find(t => t.id === item.linkedTableId) : null;
  const linkedComandasCount = !isComanda ? (item.linkedComandaIds?.length || 0) : 0;
  
  const backgroundClass = isComanda 
    ? 'bg-blue-100 dark:bg-blue-900/40' 
    : config.bg;

  const nameClass = 'font-bold text-sm text-slate-800 dark:text-white truncate pr-2';
  
  const totalAlreadyPaid = useMemo(() => item.partialPayments?.reduce((sum, p) => sum + p.amount, 0) || 0, [item.partialPayments]);
  const remainingTotal = item.order.total - totalAlreadyPaid;

  return (
    <div
      onClick={onClick}
      className={`rounded-lg shadow-md p-2 flex flex-col justify-between cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${backgroundClass}`}
    >
      <div className="flex justify-between items-start">
        <h3 className={nameClass}>{item.name}</h3>
        <div className="flex items-center gap-1.5">
            {(item.guestCount ?? 0) > 0 && (
                <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400" title={`${item.guestCount} pessoas`}>
                    <UserIcon className="w-3 h-3"/>
                    <span>{item.guestCount}</span>
                </div>
            )}
            {config.icon({ className: `w-4 h-4 flex-shrink-0 ${config.text}` })}
        </div>
      </div>
      <div className="mt-1 text-left">
        <div className="flex items-center justify-between">
            <p className={`text-xs font-semibold ${config.text}`}>{item.status}</p>
            {linkedTable && (
                <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400" title={`Vinculada à ${linkedTable.name}`}>
                    <LinkIcon className="w-3 h-3"/>
                    <span>{linkedTable.id}</span>
                </div>
            )}
            {linkedComandasCount > 0 && (
                 <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400" title={`${linkedComandasCount} comandas vinculadas`}>
                    <TicketIcon className="w-3 h-3"/>
                    <span>{linkedComandasCount}</span>
                </div>
            )}
        </div>
        <p className="text-slate-700 dark:text-slate-200 font-bold text-base mt-0.5">
          {totalAlreadyPaid > 0 ? `Restante: R$ ${remainingTotal.toFixed(2)}` : `R$ ${item.order.total.toFixed(2)}`}
        </p>
        {totalAlreadyPaid > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
                Pago R$ {totalAlreadyPaid.toFixed(2)} / Total R$ {item.order.total.toFixed(2)}
            </p>
        )}
      </div>
    </div>
  );
};

const BalcaoView: React.FC<{ onSelectBalcao: () => void }> = ({ onSelectBalcao }) => (
    <div className="flex flex-col items-center justify-center h-full p-4 flex-grow">
        <button 
            onClick={onSelectBalcao} 
            className="flex flex-col items-center justify-center p-8 rounded-2xl bg-white dark:bg-slate-800 shadow-lg hover:shadow-xl hover:scale-105 transition-transform text-blue-500 dark:text-blue-400 w-full max-w-xs"
        >
            <StorefrontIcon className="w-16 h-16" />
            <span className="mt-4 text-xl font-bold">Venda Rápida (Balcão)</span>
        </button>
    </div>
);


const TableScreen: React.FC<TableScreenProps> = ({ onSelect, onSelectBalcao, setActiveView, activeSalesView, onSalesViewChange }) => {
  const { state, dispatch } = useApp();
  // FIX: Refined the type for guestCountTarget to only include modes that support it.
  const [guestCountTarget, setGuestCountTarget] = useState<{ mode: 'tables' | 'comandas'; id: number } | null>(null);
  const [showOpenRegisterModal, setShowOpenRegisterModal] = useState(false);

  useEffect(() => {
    // Only show the modal if the user is authenticated but no register is open.
    if (state.isAuthenticated && !state.currentCashRegisterId) {
        setShowOpenRegisterModal(true);
    } else {
        setShowOpenRegisterModal(false);
    }
  }, [state.currentCashRegisterId, state.isAuthenticated]);

  const handleOpenRegister = (openingFloat: number) => {
      dispatch({ type: 'OPEN_CASH_REGISTER', payload: { openingFloat } });
      setShowOpenRegisterModal(false);
  };

  // FIX: Changed mode type to be more specific, as 'balcao' mode doesn't trigger this flow.
  const handleSelect = (item: Table, mode: 'tables' | 'comandas') => {
    if (item.status === TableStatus.Free && state.askForGuestCount) {
        setGuestCountTarget({ mode, id: item.id });
    } else {
        onSelect(mode, item.id);
    }
  };

  const handleConfirmGuestCount = (count: number) => {
    if (guestCountTarget) {
        dispatch({
            type: 'SET_GUEST_COUNT',
            payload: { ...guestCountTarget, count },
        });
        onSelect(guestCountTarget.mode, guestCountTarget.id);
        setGuestCountTarget(null);
    }
  };

  const TabButton: React.FC<{ 
      view: SalesView;
      label: string; 
      icon: React.ReactNode;
    }> = ({ view, label, icon }) => {
        const isActive = activeSalesView === view;
        return (
            <button
            onClick={() => onSalesViewChange(view)}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-4 text-sm font-semibold transition-colors duration-300 relative ${
                isActive
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'
            }`}
            >
            {icon} {label}
            {isActive && <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500 rounded-t-full"></div>}
            </button>
        )
    };
    
  return (
    <div className="h-full flex flex-col bg-slate-100 dark:bg-slate-900">
      <header className="sticky top-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm dark:border-b dark:border-slate-700 flex z-10 shadow-sm">
        <div className="flex-grow flex">
            <TabButton view="mesas" label="Mesas" icon={<TableIcon className="w-5 h-5"/>} />
            <TabButton view="comandas" label="Comandas" icon={<TicketIcon className="w-5 h-5"/>} />
            <TabButton view="balcao" label="Balcão" icon={<StorefrontIcon className="w-5 h-5"/>} />
        </div>
        <button onClick={setActiveView} className="p-4 text-slate-500 hover:text-blue-500 dark:text-slate-400 dark:hover:text-blue-400" title="Gestão">
            <SettingsIcon className="w-6 h-6"/>
        </button>
      </header>
      <main className="flex-grow overflow-y-auto">
        {activeSalesView === 'mesas' && (
            <div className="p-1.5 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-1.5">
                {state.tables.map(item => (
                    <SalesCard key={item.id} item={item} onClick={() => handleSelect(item, 'tables')} type="mesa" />
                ))}
            </div>
        )}
        {activeSalesView === 'comandas' && (
            <div className="p-1.5 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-1.5">
                {state.comandas.map(item => (
                    <SalesCard key={item.id} item={item} onClick={() => handleSelect(item, 'comandas')} type="comanda" />
                ))}
            </div>
        )}
        {activeSalesView === 'balcao' && <BalcaoView onSelectBalcao={onSelectBalcao}/>}
      </main>
      {guestCountTarget && <GuestCountModal onClose={() => setGuestCountTarget(null)} onConfirm={handleConfirmGuestCount} />}
      {showOpenRegisterModal && <ForceOpenRegisterModal onConfirm={handleOpenRegister} />}
    </div>
  );
};

export default TableScreen;