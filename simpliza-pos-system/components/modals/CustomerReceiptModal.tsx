import React, { useMemo } from 'react';
import { Table, Payment } from '../../types';
import { PrintIcon } from '../Icons';

interface CustomerReceiptModalProps {
  table: Table;
  payments: Payment[];
  onDone: () => void;
  displayTableName: string;
}

const CustomerReceiptModal: React.FC<CustomerReceiptModalProps> = ({ table, payments, onDone, displayTableName }) => {
    
    const totalPaid = useMemo(() => payments.reduce((sum, p) => sum + p.amount, 0), [payments]);
    const changeDue = useMemo(() => (totalPaid > table.order.total ? totalPaid - table.order.total : 0), [table.order.total, totalPaid]);
    const totalPerPerson = (table.guestCount && table.guestCount > 0) ? table.order.total / table.guestCount : 0;

    const handlePrint = () => {
        const printContent = document.getElementById('receipt-print-area');
        if (printContent) {
            const printableContents = `<html><head><title>Comprovante</title><style>
                @media print {
                    @page { size: 72mm auto; margin: 2mm; }
                    body { margin: 0; font-family: monospace; color: black; background: white; font-size: 10pt; }
                    .receipt-container { width: 100%; padding: 4px; box-sizing: border-box; }
                    .header { text-align: center; margin-bottom: 5px; }
                    .header h3 { font-size: 1.1rem; margin: 0; font-weight: bold; }
                    .header h4 { font-size: 1rem; margin: 0; font-weight: bold; }
                    .header p { font-size: 0.8rem; margin: 0; }
                    .separator { border-top: 1px dashed black; margin: 5px 0; }
                    .section-title { text-align: center; font-weight: bold; margin: 5px 0; font-size: 0.9rem; }
                    .items { padding: 5px 0; }
                    .item { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2px; page-break-inside: avoid; }
                    .item-info { display: flex; flex-direction: column; text-align: left; }
                    .item-info .unit-price { font-size: 0.8em; color: #333; }
                    .item-addons { font-size: 0.85em; padding-left: 15px; color: #333; }
                    .totals div { display: flex; justify-content: space-between; }
                    .final-total { font-weight: bold; font-size: 1.1rem; border-top: 1px dashed black; padding-top: 5px; margin-top: 5px; }
                    .per-person-total { font-size: 1rem; font-weight: bold; text-align: center; margin-top: 5px; padding-top: 5px; border-top: 1px dotted #888; }
                    .footer { text-align: center; margin-top: 10px; font-size: 0.8rem; }
                }
            </style></head><body><div class="receipt-container">${printContent.innerHTML}</div></body></html>`;
          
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

  return (
    <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-md h-[90vh] flex flex-col">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">Comprovante de Venda</h3>
        </div>
        <div className="flex-grow p-2 overflow-y-auto bg-slate-100/50 dark:bg-slate-900/50">
            <div id="receipt-print-area" className="p-2 bg-white dark:bg-slate-200 text-black">
                <div className="header">
                    <h3>NOME DO RESTAURANTE</h3>
                    <div className="separator"></div>
                    <h4>{displayTableName}</h4>
                    <p>{new Date().toLocaleString()}</p>
                </div>
                <div className="separator"></div>
                <div className="items">
                    {table.order.items.map(item => (
                        <div key={item.id}>
                            <div className="item">
                                <div className="item-info">
                                    <span>{item.quantity}x {item.product.name}</span>
                                    <span className="unit-price">@ R$ {item.product.price.toFixed(2)}</span>
                                </div>
                                <span>R$ {(item.product.price * item.quantity).toFixed(2)}</span>
                            </div>
                            {item.addons && item.addons.map(addon => ( <div key={addon.id} className="item item-addons"><span>&nbsp;&nbsp;+ {addon.quantity}x {addon.name}</span><span>R$ {(addon.price * addon.quantity).toFixed(2)}</span></div>))}
                            {item.observations && item.observations.map(obs => ( <div key={obs.id} className="item item-addons"><span>&nbsp;&nbsp;* {obs.name}</span><span></span></div>))}
                        </div>
                    ))}
                </div>
                <div className="separator"></div>
                <div className="totals"><div className="final-total"><span>TOTAL</span><span>R$ {table.order.total.toFixed(2)}</span></div></div>
                {totalPerPerson > 0 && (<div className="per-person-total text-center font-bold mt-2 pt-2 border-t border-dotted border-black"><span>VALOR POR PESSOA ({table.guestCount}p): R$ {totalPerPerson.toFixed(2)}</span></div>)}
                <div className="separator"></div>
                <div className="section-title">PAGAMENTO</div>
                <div className="totals">{payments.map((p, index) => (<div key={index}><span>{p.method}</span><span>R$ {p.amount.toFixed(2)}</span></div>))}</div>
                <div className="separator"></div>
                <div className="totals">
                    <div><span>Total Pago</span><span>R$ {totalPaid.toFixed(2)}</span></div>
                    {changeDue > 0.001 && (<div><span>Troco</span><span>R$ {changeDue.toFixed(2)}</span></div>)}
                </div>
                 <div className="footer"><p>*** COMPROVANTE NÃO FISCAL ***</p><p>Obrigado pela preferência!</p></div>
            </div>
        </div>
        <div className="p-4 bg-slate-100/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-700 flex gap-4">
          <button onClick={onDone} className="w-full py-3 px-4 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Concluir</button>
          <button onClick={handlePrint} className="w-full py-3 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition flex items-center justify-center gap-2"><PrintIcon className="w-5 h-5" /> Imprimir</button>
        </div>
      </div>
    </div>
  );
};

export default CustomerReceiptModal;
