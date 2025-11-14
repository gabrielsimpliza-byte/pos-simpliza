import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Table, SalesMode, Payment } from '../../types';
import { TrashIcon, QrCodeIcon } from '../Icons';

interface CheckoutModalProps {
  table: Table;
  onClose: () => void;
  onConfirmPaymentOnly: (payments: Payment[]) => void;
  onConfirmAndPrint: (payments: Payment[]) => void;
  onConfirmPartialPayment?: (payments: Payment[]) => void;
  allowPartialPayments?: boolean;
  mode: SalesMode;
  id: number;
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({ table, onClose, onConfirmPaymentOnly, onConfirmAndPrint, onConfirmPartialPayment, allowPartialPayments, mode, id }) => {
  const { dispatch } = useApp();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [currentMethod, setCurrentMethod] = useState<string | null>(null);
  const [currentAmount, setCurrentAmount] = useState('');
  const [currentNsu, setCurrentNsu] = useState('');
  const [localGuestCount, setLocalGuestCount] = useState(table.guestCount || 1);
  const amountInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalGuestCount(table.guestCount || 1);
  }, [table.guestCount]);

  const handleGuestCountChange = (newCount: number) => {
    const count = Math.max(1, newCount);
    setLocalGuestCount(count);
    if (table.guestCount !== count) {
        dispatch({
            type: 'SET_GUEST_COUNT',
            payload: { mode, id, count }
        });
    }
  };

  const totalAlreadyPaid = useMemo(() => table.partialPayments?.reduce((sum, p) => sum + p.amount, 0) || 0, [table.partialPayments]);
  const currentTotal = table.order.total - totalAlreadyPaid;
  const totalPerPerson = localGuestCount > 0 ? currentTotal / localGuestCount : 0;

  const totalPaidInModal = useMemo(() => payments.reduce((sum, p) => sum + p.amount, 0), [payments]);
  const remainingAmount = useMemo(() => currentTotal - totalPaidInModal, [currentTotal, totalPaidInModal]);
  const changeDue = useMemo(() => (remainingAmount < 0 ? Math.abs(remainingAmount) : 0), [remainingAmount]);

  const paymentMethods = ['Dinheiro', 'Crédito', 'Débito', 'PIX'];

  useEffect(() => {
    if (remainingAmount > 0.001) {
      setCurrentAmount(remainingAmount.toFixed(2));
    } else {
      setCurrentAmount('');
    }
  }, [remainingAmount]);

  useEffect(() => {
    if (currentMethod && amountInputRef.current) {
        amountInputRef.current.focus();
        amountInputRef.current.select();
    }
  }, [currentMethod]);

  const handleAddPayment = () => {
    const amount = parseFloat(currentAmount);
    if (!currentMethod || isNaN(amount) || amount <= 0) {
      alert("Por favor, selecione um método e insira um valor válido.");
      return;
    }

    if (currentMethod !== 'Dinheiro' && amount > remainingAmount + 0.001) {
        alert("O valor do pagamento não pode ser maior que o valor restante para este método.");
        return;
    }
    
    setPayments([...payments, { method: currentMethod, amount, nsu: currentNsu }]);
    setCurrentMethod(null);
    setCurrentAmount('');
    setCurrentNsu('');
  };

  const handleRemovePayment = (indexToRemove: number) => {
    setPayments(payments.filter((_, index) => index !== indexToRemove));
  };

  const isConfirmDisabled = remainingAmount > 0.001;

  return (
    <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-50 p-4">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Fechamento de Conta</h3>
          <p className="text-slate-500 dark:text-slate-400">{table.name}</p>
        </header>
        
        <main className="flex-grow p-6 space-y-4 overflow-y-auto scrollbar-hide">
          <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg space-y-2">
            <div className="flex justify-between items-center text-lg">
              <span className="text-slate-600 dark:text-slate-300">Total a Pagar:</span>
              <span className="font-bold text-slate-800 dark:text-white">R$ {currentTotal.toFixed(2)}</span>
            </div>
             <div className="flex justify-between items-center text-sm pt-1">
                <label htmlFor="guest-count-checkout" className="font-medium text-slate-700 dark:text-slate-300">Dividir por pessoas:</label>
                <div className="flex items-center gap-1">
                    <button type="button" onClick={() => handleGuestCountChange(localGuestCount - 1)} className="px-2 py-0 bg-slate-200 dark:bg-slate-600 rounded-md font-bold">-</button>
                    <input id="guest-count-checkout" type="number" min="1" value={localGuestCount} onChange={(e) => handleGuestCountChange(Number(e.target.value))} className="w-10 text-center font-semibold bg-transparent"/>
                    <button type="button" onClick={() => handleGuestCountChange(localGuestCount + 1)} className="px-2 py-0 bg-slate-200 dark:bg-slate-600 rounded-md font-bold">+</button>
                </div>
            </div>
            {totalPerPerson > 0 && (
                <div className="flex justify-between items-center text-sm text-slate-500 dark:text-slate-400">
                    <span>(Valor por pessoa:</span>
                    <span className="font-semibold">R$ {totalPerPerson.toFixed(2)})</span>
                </div>
            )}
            <div className="flex justify-between items-center text-lg">
              <span className="text-slate-600 dark:text-slate-300">Pago (nesta sessão):</span>
              <span className="font-bold text-green-600 dark:text-green-400">R$ {totalPaidInModal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-xl font-bold">
              <span className="text-slate-600 dark:text-slate-300">Restante:</span>
              <span className="text-orange-600 dark:text-orange-400">R$ {remainingAmount > 0.001 ? remainingAmount.toFixed(2) : '0.00'}</span>
            </div>
            {changeDue > 0 && (
                <div className="flex justify-between items-center text-xl font-bold border-t border-slate-200 dark:border-slate-600 pt-2 mt-2">
                    <span className="text-slate-600 dark:text-slate-300">Troco:</span>
                    <span className="text-blue-600 dark:text-blue-400">R$ {changeDue.toFixed(2)}</span>
                </div>
            )}
          </div>

          {payments.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Pagamentos Adicionados:</p>
              {payments.map((p, index) => (
                <div key={index} className="flex items-center justify-between bg-slate-50 dark:bg-slate-700 p-2 rounded-md animate-fade-in">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-white">{p.method}</p>
                    {p.nsu && <p className="text-xs text-slate-500 dark:text-slate-400">NSU: {p.nsu}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800 dark:text-white">R$ {p.amount.toFixed(2)}</span>
                    <button onClick={() => handleRemovePayment(index)} className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full" title="Remover Pagamento">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
        
        <footer className="p-4 bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
          {isConfirmDisabled ? (
            <div className="space-y-3 animate-fade-in">
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Forma de Pagamento:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {paymentMethods.map(method => (
                    <button key={method} onClick={() => setCurrentMethod(method)} className={`p-2 border rounded-lg transition-colors duration-200 text-sm ${currentMethod === method ? 'bg-blue-600 text-white border-blue-600' : 'dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
                      {method}
                    </button>
                  ))}
                </div>
              </div>
              {currentMethod && (
                <div className="space-y-3 animate-fade-in">
                  <div className="relative"><input ref={amountInputRef} type="number" id="amount-paid" value={currentAmount} onChange={(e) => setCurrentAmount(e.target.value)} placeholder=" " className="peer block w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/><label htmlFor="amount-paid" className="absolute text-sm text-slate-700 dark:text-slate-300 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Valor a Pagar</label></div>
                  {(currentMethod === 'Crédito' || currentMethod === 'Débito') && ( <div className="relative"><input type="text" id="nsu" value={currentNsu} onChange={(e) => setCurrentNsu(e.target.value)} placeholder=" " className="peer block w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/><label htmlFor="nsu" className="absolute text-sm text-slate-700 dark:text-slate-300 duration-300 transform -translate-y-4 scale-75 top-3 z-10 origin-[0] start-2.5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">NSU (Opcional)</label></div>)}
                  {currentMethod === 'PIX' && (<div className="mt-2 p-4 bg-slate-100 dark:bg-slate-700 rounded-lg flex flex-col items-center"><QrCodeIcon className="w-24 h-24 text-slate-800 dark:text-white" /></div>)}
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button onClick={onClose} className="w-full sm:w-auto py-3 px-4 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Voltar</button>
                <div className="flex-grow flex gap-2">
                  {allowPartialPayments && onConfirmPartialPayment && totalPaidInModal > 0 && remainingAmount > 0.001 && (<button onClick={() => onConfirmPartialPayment(payments)} className="w-full py-3 px-4 rounded-lg text-white bg-orange-500 hover:bg-orange-600 transition">Pag. Parcial</button>)}
                  <button onClick={handleAddPayment} disabled={!currentMethod} className="w-full py-3 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition disabled:bg-slate-400 dark:disabled:bg-slate-600">Adicionar Pagamento</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in">
              <button onClick={onClose} className="w-full sm:w-1/3 py-3 px-4 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition order-3 sm:order-1">Cancelar</button>
              <div className="flex-grow flex flex-col sm:flex-row gap-4 order-2 sm:order-2">
                <button onClick={() => onConfirmPaymentOnly(payments)} className="w-full py-3 px-4 rounded-lg text-white bg-green-600 hover:bg-green-700 transition">Apenas Pagar</button>
                <button onClick={() => onConfirmAndPrint(payments)} className="w-full py-3 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition">Pagar e Imprimir</button>
              </div>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
};

export default CheckoutModal;
