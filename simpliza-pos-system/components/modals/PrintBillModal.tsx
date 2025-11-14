import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Table, SalesMode } from '../../types';
import { PrintIcon } from '../Icons';

interface PrintBillModalProps {
  table: Table;
  onClose: () => void;
  onConfirmPrint: () => void;
  serviceFeePercentage: number;
  displayTableName: string;
  mode: SalesMode;
  id: number;
}

const PrintBillModal: React.FC<PrintBillModalProps> = ({ table, onClose, onConfirmPrint, serviceFeePercentage, displayTableName, mode, id }) => {
    const { dispatch } = useApp();
    const [localGuestCount, setLocalGuestCount] = useState(table.guestCount || 1);
    
    useEffect(() => {
        setLocalGuestCount(table.guestCount || 1);
    }, [table.guestCount]);

    const handleGuestCountChange = (newCount: number) => {
        const count = Math.max(1, newCount);
        setLocalGuestCount(count);
        if (table.guestCount !== count) {
            dispatch({ type: 'SET_GUEST_COUNT', payload: { mode, id, count }});
        }
    };

    const totalAlreadyPaid = table.partialPayments?.reduce((sum, p) => sum + p.amount, 0) || 0;
    const remainingAfterPartials = table.order.total - totalAlreadyPaid;
    const serviceFee = remainingAfterPartials * (serviceFeePercentage / 100);
    const finalTotal = remainingAfterPartials + serviceFee;
    const totalPerPerson = localGuestCount > 0 ? finalTotal / localGuestCount : 0;
    
    const handlePrint = () => {
        const printContent = document.getElementById('bill-print-area');
        if (printContent) {
            const printableContents = `<html><head><title>Conta</title><style>@media print{@page{size:72mm auto;margin:2mm}body{margin:0;font-family:monospace;color:#000;background:#fff;font-size:10pt}.bill-container{width:100%;padding:4px;box-sizing:border-box}.header{text-align:center;margin-bottom:5px}.header h3{font-size:1.1rem;margin:0;font-weight:700}.header h4{font-size:1rem;margin:0;font-weight:700}.header p{font-size:.8rem;margin:0}.separator{border-top:1px dashed #000;margin:5px 0}.items{padding:5px 0}.item{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:2px;page-break-inside:avoid}.item-info{display:flex;flex-direction:column;text-align:left}.item-info .unit-price{font-size:.8em;color:#333}.item-addons{font-size:.85em;padding-left:15px;color:#333}.totals div{display:flex;justify-content:space-between}.final-total{font-weight:700;font-size:1.1rem;border-top:1px dashed #000;padding-top:5px;margin-top:5px}.footer{text-align:center;margin-top:10px;font-size:.8rem}}</style></head><body><div class="bill-container">${printContent.innerHTML}</div></body></html>`;
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(printableContents);
                printWindow.document.close();
                printWindow.focus();
                printWindow.print();
                printWindow.close();
            }
        }
    }

    const handlePrintAndConfirm = () => {
        handlePrint();
        onConfirmPrint();
    };

  return (
    <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-md h-[90vh] flex flex-col">
        <h3 className="p-4 text-xl font-bold text-slate-800 dark:text-white border-b border-slate-200 dark:border-slate-700">Conferência de Conta</h3>
        <div className="flex-grow p-2 overflow-y-auto bg-slate-100/50 dark:bg-slate-900/50">
            <div className="flex justify-between items-center p-2 mb-2 bg-slate-200 dark:bg-slate-700/50 rounded-md">
                <label htmlFor="guest-count-bill" className="font-semibold text-slate-800 dark:text-white">Nº de Pessoas:</label>
                <div className="flex items-center gap-2">
                    <button type="button" onClick={() => handleGuestCountChange(localGuestCount - 1)} className="px-3 py-1 bg-slate-300 dark:bg-slate-600 rounded-md text-lg font-bold leading-none">-</button>
                    <input id="guest-count-bill" type="number" value={localGuestCount} onChange={(e) => handleGuestCountChange(Number(e.target.value))} className="w-12 text-center font-semibold text-lg bg-transparent text-slate-800 dark:text-white" min="1"/>
                    <button type="button" onClick={() => handleGuestCountChange(localGuestCount + 1)} className="px-3 py-1 bg-slate-300 dark:bg-slate-600 rounded-md text-lg font-bold leading-none">+</button>
                </div>
            </div>
            <div id="bill-print-area" className="p-2 bg-white dark:bg-slate-200 text-black">
                <div className="header"><h3>NOME DO RESTAURANTE</h3><div className="separator"></div><h4>{displayTableName}</h4><p>{new Date().toLocaleString()}</p></div>
                <div className="separator"></div>
                <div className="items">
                    {table.order.items.map(item => (<div key={item.id}><div className="item"><div className="item-info"><span>{item.quantity}x {item.product.name}</span><span className="unit-price">@ R$ {item.product.price.toFixed(2)}</span></div><span>R$ {(item.product.price * item.quantity).toFixed(2)}</span></div>{item.addons?.map(addon => (<div key={addon.id} className="item item-addons"><span>&nbsp;&nbsp;+ {addon.quantity}x {addon.name}</span><span>R$ {(addon.price * addon.quantity).toFixed(2)}</span></div>))}{item.observations?.map(obs => (<div key={obs.id} className="item item-addons"><span>&nbsp;&nbsp;* {obs.name}</span><span></span></div>))}</div>))}
                </div>
                <div className="separator"></div>
                 {totalAlreadyPaid > 0 && (<> <div className="totals"><div><span>Total Consumido</span><span>R$ {table.order.total.toFixed(2)}</span></div>{table.partialPayments?.map((p, i) => (<div key={i}><span>- Pag. Parcial ({p.method})</span><span>- R$ {p.amount.toFixed(2)}</span></div>))}</div> <div className="separator"></div> </>)}
                <div className="totals">
                    <div><span>Subtotal</span><span>R$ {remainingAfterPartials.toFixed(2)}</span></div>
                    <div><span>Serviço ({serviceFeePercentage}%)</span><span>R$ {serviceFee.toFixed(2)}</span></div>
                    <div className="final-total"><span>TOTAL</span><span>R$ {finalTotal.toFixed(2)}</span></div>
                    {totalPerPerson > 0 && (<div className="final-total"><span>VALOR POR PESSOA ({localGuestCount}p)</span><span>R$ {totalPerPerson.toFixed(2)}</span></div>)}
                </div>
                 <div className="footer"><p>*** CONTA DE CONFERÊNCIA ***</p></div>
            </div>
        </div>
        <div className="p-4 bg-slate-100/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-700 flex gap-4">
          <button onClick={onClose} className="w-full py-3 px-4 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Voltar</button>
          <button onClick={handlePrintAndConfirm} className="w-full py-3 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition flex items-center justify-center gap-2"><PrintIcon className="w-5 h-5" /> Imprimir</button>
        </div>
      </div>
    </div>
  );
};

export default PrintBillModal;
