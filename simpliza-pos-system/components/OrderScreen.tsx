import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { OrderItem, Table, SalesMode, TableStatus, Payment } from '../types';
import { ChevronLeftIcon, PlusCircleIcon, TrashIcon, ArrowRightIcon, CheckCircleIcon, PrintIcon, LinkIcon, UnlinkIcon, UserIcon } from './Icons';

// Import all the new modal components
import PrintBillModal from './modals/PrintBillModal';
import KitchenPrintModal from './modals/KitchenPrintModal';
import CheckoutModal from './modals/CheckoutModal';
import CustomerReceiptModal from './modals/CustomerReceiptModal';
import TransferModal from './modals/TransferModal';
import RenameComandaModal from './modals/RenameComandaModal';
import LinkComandaModal from './modals/LinkComandaModal';
import AskPrintProductionModal from './modals/AskPrintProductionModal';
import PrintSlipsModal from './modals/PrintSlipsModal';

type PrintJob = {
    title: string;
    items: OrderItem[];
};

const SuccessToast: React.FC<{ message: string }> = ({ message }) => (
    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/70 modal-backdrop text-white p-6 rounded-2xl flex flex-col items-center z-[200] animate-fade-in shadow-lg">
        <CheckCircleIcon className="w-16 h-16 text-green-400 mb-4" />
        <span className="text-lg font-semibold">{message}</span>
    </div>
);

interface OrderScreenProps {
  mode: SalesMode;
  id: number;
  onBack: () => void;
  onAddItem: (screen: 'menu', mode: SalesMode, id: number) => void;
}

const OrderScreen: React.FC<OrderScreenProps> = ({ mode, id, onBack, onAddItem }) => {
  const { state, dispatch } = useApp();
  
  // Modal visibility states
  const [modal, setModal] = useState<'checkout' | 'printSlips' | 'kitchenPrint' | 'printBill' | 'askProduction' | 'customerReceipt' | 'rename' | 'link' | 'transfer' | null>(null);

  // Data for modals
  const [printJobs, setPrintJobs] = useState<PrintJob[]>([]);
  const [reprintItem, setReprintItem] = useState<OrderItem | null>(null);
  const [paymentDetailsForReceipt, setPaymentDetailsForReceipt] = useState<Payment[]>([]);
  const [itemToTransfer, setItemToTransfer] = useState<OrderItem | null>(null);
  
  // UI feedback state
  const [successMessage, setSuccessMessage] = useState('');

  const table = useMemo(() => {
    if (mode === 'tables') return state.tables.find(t => t.id === id);
    if (mode === 'comandas') return state.comandas.find(c => c.id === id);
    if (mode === 'balcao') return state.balcaoOrder;
    return undefined;
  }, [state, mode, id]);

  const unprintedItems = useMemo(() => table?.order.items.filter(item => !item.printed) || [], [table?.order.items]);

  const displayTableName = useMemo(() => {
      if (!table) return '';
      if (mode === 'comandas' && table.linkedTableId) {
          const linkedTable = state.tables.find(t => t.id === table.linkedTableId);
          return `${table.name} (Mesa: ${linkedTable?.name || '...'})`;
      }
      return table.name;
  }, [table, mode, state.tables]);
  
  const totalAlreadyPaid = useMemo(() => table?.partialPayments?.reduce((sum, p) => sum + p.amount, 0) || 0, [table?.partialPayments]);
  const remainingTotal = (table?.order.total || 0) - totalAlreadyPaid;

  if (!table) return null;
  
  const isLocked = mode === 'tables' && table.status === TableStatus.AwaitingPayment;

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 1500);
  };

  const finishPaymentAndNavigate = () => {
    showSuccess("Pagamento Confirmado!");
    if (mode !== 'balcao') {
        setTimeout(onBack, 1500);
    }
  };
  
  const handleRemoveItem = (itemId: number) => {
    dispatch({ type: 'REMOVE_ITEM_FROM_ORDER', payload: { mode, id, itemId } });
  };
  
  const handleUpdateNotes = (itemId: number, currentNotes: string) => {
      const newNotes = prompt("Editar observação:", currentNotes);
      if (newNotes !== null && newNotes !== currentNotes) {
          dispatch({ type: 'UPDATE_ITEM_NOTES', payload: { mode, id, itemId, notes: newNotes } });
      }
  };

  // #region Print & Payment Flow
  
  const completePayment = (payments: Payment[]) => {
    setModal(null);
    dispatch({ type: 'PROCESS_PAYMENT', payload: { mode, id, payments } });
    finishPaymentAndNavigate();
  };
  
  const proceedToCustomerReceipt = () => {
    setModal('customerReceipt');
  };
  
  const proceedToSlips = () => {
    if (state.slipPrintingEnabled) {
      setModal('printSlips');
    } else {
      proceedToCustomerReceipt();
    }
  };

  const startProductionPrint = () => {
    if (!table) return;
    setModal(null); // Close ask modal

    const itemsToPrint = table.order.items.filter(item => item.product.printable);
    const processedItems = state.groupItemsOnProductionSlip
        ? itemsToPrint
        : itemsToPrint.flatMap(item => Array.from({ length: item.quantity }, () => ({ ...item, quantity: 1 })));

    const jobsByPrinter = processedItems.reduce((acc, item) => {
      if (item.product.printerId) {
        if (!acc[item.product.printerId]) {
          const printer = state.printers.find(p => p.id === item.product.printerId);
          acc[item.product.printerId] = { title: printer ? printer.name.toUpperCase() : 'PRODUÇÃO', items: [] };
        }
        acc[item.product.printerId].items.push(item);
      }
      return acc;
    }, {} as { [key: number]: { title: string, items: OrderItem[] } });

    const jobs = Object.values(jobsByPrinter);
    if (jobs.length > 0) {
      setPrintJobs(jobs);
      setModal('kitchenPrint');
    } else {
      proceedToSlips(); // No printable items, skip.
    }
  };

  const handlePayAndPrint = (payments: Payment[]) => {
    setModal(null);
    setPaymentDetailsForReceipt(payments);

    if (!table || table.order.items.length === 0) {
        dispatch({ type: 'PROCESS_PAYMENT', payload: { mode, id, payments } });
        finishPaymentAndNavigate();
        return;
    }

    if (mode === 'balcao' && state.askForProductionPrintOnBalcao && table.order.items.some(i => i.product.printable)) {
        setModal('askProduction');
    } else {
        proceedToSlips();
    }
  };

  const handlePayOnly = (payments: Payment[]) => {
    setModal(null);
    dispatch({ type: 'PROCESS_PAYMENT', payload: { mode, id, payments } });
    finishPaymentAndNavigate();
  };

  const handleConfirmPartialPayment = (payments: Payment[]) => {
    dispatch({ type: 'ADD_PARTIAL_PAYMENT', payload: { tableId: id, payments }});
    setModal(null);
    showSuccess("Pagamento registrado!");
  };

  // #endregion

  const handleTransferConfirm = (toId: number) => {
    if (itemToTransfer && (mode === 'tables' || mode === 'comandas')) {
        dispatch({ type: 'TRANSFER_ITEM', payload: { mode, fromId: id, toId, itemId: itemToTransfer.id } });
    }
    setModal(null);
    setItemToTransfer(null);
  };

  const handleSendToKitchen = () => {
    const itemsToPrint = unprintedItems.filter(item => item.product.printable);
    if (itemsToPrint.length === 0) return;
    
    const processedItems = state.groupItemsOnProductionSlip 
        ? itemsToPrint
        : itemsToPrint.flatMap(item => Array.from({ length: item.quantity }, () => ({ ...item, quantity: 1 })));

    const jobsByPrinter = processedItems.reduce((acc, item) => {
      if (item.product.printerId) {
        if (!acc[item.product.printerId]) {
          const printer = state.printers.find(p => p.id === item.product.printerId);
          acc[item.product.printerId] = { title: printer ? printer.name.toUpperCase() : 'PRODUÇÃO', items: [] };
        }
        acc[item.product.printerId].items.push(item);
      }
      return acc;
    }, {} as { [key: number]: { title: string, items: OrderItem[] } });
    
    const jobs = Object.values(jobsByPrinter);
    if (jobs.length > 0) {
        setPrintJobs(jobs);
        setModal('kitchenPrint');
    }
  };
  
  const handleReprintItem = (item: OrderItem) => {
      const itemsToReprint = state.groupItemsOnProductionSlip ? [item] : Array.from({ length: item.quantity }, () => ({ ...item, quantity: 1 }));
      setReprintItem(item);
      setPrintJobs([{ title: 'REIMPRESSÃO', items: itemsToReprint }]);
      setModal('kitchenPrint');
  };
  
  const handleConfirmPrintBill = () => {
      if(mode === 'tables') dispatch({ type: 'LOCK_TABLE', payload: { id } });
      setModal(null);
      showSuccess("Conta impressa!");
  }

  const handleFinishKitchenPrinting = () => {
      setModal(null);
      setPrintJobs([]);
      if (!reprintItem) { // Only mark as printed if it's not a reprint
        dispatch({ type: 'MARK_ITEMS_AS_PRINTED', payload: { mode, id } });
        showSuccess("Enviado com sucesso!");
      }
      setReprintItem(null);
  };

  const handleSaveNewName = (newName: string) => {
    if (mode === 'comandas') dispatch({ type: 'UPDATE_COMANDA_NAME', payload: { id: table.id, name: newName } });
    setModal(null);
  }
  
  const handleLinkComanda = (tableId: number) => {
    dispatch({ type: 'LINK_COMANDA_TO_TABLE', payload: { comandaId: id, tableId } });
    setModal(null);
  }

  const handleUnlinkComanda = () => {
    if (window.confirm("Tem certeza que deseja desvincular esta comanda da mesa?")) {
        dispatch({ type: 'UNLINK_COMANDA_FROM_TABLE', payload: { comandaId: id } });
    }
  }

  return (
    <div className="h-full w-full bg-slate-100 dark:bg-slate-900 flex flex-col">
      <header className="sticky top-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-4 shadow-sm flex items-center z-20 border-b border-slate-200 dark:border-slate-700">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" title="Voltar">
          <ChevronLeftIcon className="w-6 h-6 text-slate-800 dark:text-white" />
        </button>
        <div className="flex-grow">
          {mode === 'comandas' ? (
            <button onClick={() => setModal('rename')} className="text-left group">
              <h1 className="text-xl font-bold text-slate-800 dark:text-white group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">{displayTableName}</h1>
            </button>
          ) : (
            <h1 className="text-xl font-bold text-slate-800 dark:text-white">{displayTableName}</h1>
          )}
          {table.guestCount && (
            <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <UserIcon className="w-4 h-4"/> {table.guestCount} pessoas
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
            {mode === 'comandas' && (
                table.linkedTableId ? (
                     <button onClick={handleUnlinkComanda} className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50" title="Desvincular da Mesa">
                        <UnlinkIcon className="w-6 h-6"/>
                    </button>
                ) : (
                    <button onClick={() => setModal('link')} className="p-2 rounded-full text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/50" title="Vincular à Mesa">
                        <LinkIcon className="w-6 h-6"/>
                    </button>
                )
            )}
            <div className="relative">
                <button onClick={handleSendToKitchen} disabled={unprintedItems.length === 0 || isLocked} className="p-2 rounded-full text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/50 disabled:text-slate-400 dark:disabled:text-slate-600 disabled:cursor-not-allowed" title="Enviar para Cozinha">
                    <PrintIcon className="w-6 h-6"/>
                </button>
                {unprintedItems.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                        {unprintedItems.length}
                    </span>
                )}
            </div>
        </div>
      </header>
      
      {isLocked && (
        <div className="sticky top-16 z-10 bg-yellow-400 dark:bg-yellow-600 text-yellow-900 dark:text-yellow-100 p-2 text-center text-sm font-semibold">
          Mesa bloqueada. Aguardando pagamento.
        </div>
      )}

      <main className="flex-grow overflow-y-auto p-4 space-y-3 scrollbar-hide">
        {table.order.items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-500 dark:text-slate-400">Nenhum item na comanda.</p>
          </div>
        ) : (
          table.order.items.map(item => {
            const productSubtotal = item.product.price * item.quantity;
            const addonsSubtotal = item.addons?.reduce((sum, addon) => sum + (addon.price * addon.quantity * item.quantity), 0) || 0;
            const itemSubtotal = productSubtotal + addonsSubtotal;
            
            return (
              <div key={item.id} className={`bg-white dark:bg-slate-800 rounded-xl shadow p-3 flex items-center gap-4 transition-opacity ${item.printed ? 'opacity-60' : ''}`}>
                <img src={item.product.imageUrl} alt={item.product.name} className="w-16 h-16 rounded-lg object-cover bg-slate-200 flex-shrink-0" />
                <div className="flex-grow">
                  <p className="font-bold text-slate-800 dark:text-white flex items-center">
                      {item.quantity}x {item.product.name}
                      {item.printed && <span title="Enviado para produção"><CheckCircleIcon className="w-4 h-4 text-green-500 ml-2 flex-shrink-0"/></span>}
                  </p>
                  {item.addons && item.addons.length > 0 && (
                      <ul className="text-xs text-slate-500 dark:text-slate-400 pl-4 list-inside">
                          {item.addons.map(addon => <li key={addon.id}>+ {addon.quantity}x {addon.name}</li>)}
                      </ul>
                  )}
                  {item.observations && item.observations.length > 0 && (
                      <ul className="text-xs text-slate-500 dark:text-slate-400 pl-4 list-disc list-inside">
                          {item.observations.map(obs => <li key={obs.id}>{obs.name}</li>)}
                      </ul>
                  )}
                  {item.notes && <p onClick={() => !isLocked && handleUpdateNotes(item.id, item.notes)} className={`text-sm text-slate-500 dark:text-slate-400 italic ${!isLocked && 'cursor-pointer'}`}>Obs: {item.notes}</p>}
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-semibold">R$ {itemSubtotal.toFixed(2)}</p>
                </div>
                <div className="flex flex-col items-center gap-1 ml-2">
                  {item.printed && item.product.printable && (
                      <button onClick={() => handleReprintItem(item)} className="p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700" title="Reimprimir item">
                          <PrintIcon className="w-5 h-5"/>
                      </button>
                  )}
                  {(mode === 'tables' || mode === 'comandas') && (
                    <button onClick={() => { setItemToTransfer(item); setModal('transfer'); }} disabled={isLocked} className="p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed" title="Transferir item">
                        <ArrowRightIcon className="w-5 h-5"/>
                    </button>
                  )}
                  <button onClick={() => handleRemoveItem(item.id)} disabled={isLocked} className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 disabled:text-slate-400 disabled:cursor-not-allowed" title="Remover item">
                      <TrashIcon className="w-5 h-5"/>
                  </button>
                </div>
              </div>
            )
          })
        )}
      </main>

      <footer className="sticky bottom-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-4 border-t border-slate-200 dark:border-slate-700 shadow-lg z-10 space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-lg font-medium text-slate-600 dark:text-slate-300">{totalAlreadyPaid > 0 ? 'Restante:' : 'Total'}</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white">R$ {remainingTotal.toFixed(2)}</span>
        </div>
        {totalAlreadyPaid > 0 && (
          <div className="flex justify-between items-center text-sm mt-1 text-green-600 dark:text-green-400">
              <span>Já Pago:</span>
              <span>R$ {totalAlreadyPaid.toFixed(2)}</span>
          </div>
        )}
        {isLocked ? (
             <div className="flex gap-4 pt-2">
                 <button onClick={() => dispatch({ type: 'UNLOCK_TABLE', payload: { id } })} className="w-full py-3 px-4 rounded-lg text-white bg-orange-500 hover:bg-orange-600 transition">
                    Liberar Mesa
                 </button>
                <button onClick={() => setModal('checkout')} className="w-full py-3 px-4 rounded-lg text-white bg-green-600 hover:bg-green-700 transition">
                    Fechar Conta
                </button>
            </div>
        ) : (
             <div className="space-y-4 pt-2">
                <div className="flex gap-2">
                    {mode !== 'balcao' && (
                        <button onClick={() => setModal('printBill')} disabled={table.order.items.length === 0} className="w-auto p-3 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition disabled:opacity-50" title="Imprimir Conta">
                            <PrintIcon className="w-6 h-6"/>
                        </button>
                    )}
                    <button onClick={() => onAddItem('menu', mode, id)} className="flex-grow flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition">
                        <PlusCircleIcon className="w-6 h-6"/> Adicionar Item
                    </button>
                </div>
                <button onClick={() => setModal('checkout')} disabled={remainingTotal < 0.001} className="w-full py-3 px-4 rounded-lg text-white bg-green-600 hover:bg-green-700 transition disabled:bg-slate-400 dark:disabled:bg-slate-600">
                    Fechar Conta
                </button>
            </div>
        )}
      </footer>

      {/* Render modals based on state */}
      {modal === 'checkout' && <CheckoutModal table={table} mode={mode} id={id} onClose={() => setModal(null)} onConfirmPaymentOnly={handlePayOnly} onConfirmAndPrint={handlePayAndPrint} onConfirmPartialPayment={mode === 'tables' ? handleConfirmPartialPayment : undefined} allowPartialPayments={state.allowPartialPayments && mode === 'tables'} />}
      {modal === 'printSlips' && <PrintSlipsModal orderItems={table.order.items} tableName={displayTableName} onDone={proceedToCustomerReceipt} />}
      {modal === 'kitchenPrint' && <KitchenPrintModal jobs={printJobs} tableName={displayTableName} onDone={reprintItem ? () => { setModal(null); setReprintItem(null); } : (mode === 'balcao' ? proceedToSlips : handleFinishKitchenPrinting)} onCancel={() => { setModal(null); setPrintJobs([]); setReprintItem(null); }} isReprint={!!reprintItem} />}
      {modal === 'printBill' && <PrintBillModal table={table} mode={mode} id={id} onClose={() => setModal(null)} onConfirmPrint={handleConfirmPrintBill} serviceFeePercentage={state.serviceFeePercentage} displayTableName={displayTableName}/>}
      {modal === 'transfer' && itemToTransfer && (mode === 'tables' || mode === 'comandas') && <TransferModal item={itemToTransfer} mode={mode} fromId={id} destinations={mode === 'tables' ? state.tables : state.comandas} onClose={() => { setModal(null); setItemToTransfer(null); }} onConfirm={handleTransferConfirm} />}
      {modal === 'rename' && <RenameComandaModal currentName={table.name} onSave={handleSaveNewName} onClose={() => setModal(null)} />}
      {modal === 'askProduction' && <AskPrintProductionModal onConfirm={startProductionPrint} onCancel={() => { setModal(null); proceedToSlips(); }} />}
      {modal === 'customerReceipt' && <CustomerReceiptModal table={table} payments={paymentDetailsForReceipt} onDone={() => completePayment(paymentDetailsForReceipt)} displayTableName={displayTableName} />}
      {modal === 'link' && <LinkComandaModal onClose={() => setModal(null)} onConfirm={handleLinkComanda} tables={state.tables} />}
      
      {successMessage && <SuccessToast message={successMessage} />}
    </div>
  );
};

export default OrderScreen;
