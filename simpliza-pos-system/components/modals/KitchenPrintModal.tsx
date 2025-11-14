import React from 'react';
import { OrderItem } from '../../types';
import { PrintIcon } from '../Icons';

type PrintJob = {
    title: string;
    items: OrderItem[];
};

interface KitchenPrintModalProps {
  jobs: PrintJob[];
  tableName: string;
  onDone: () => void;
  onCancel: () => void;
  isReprint?: boolean;
}

const KitchenPrintModal: React.FC<KitchenPrintModalProps> = ({ jobs, tableName, onDone, onCancel, isReprint = false }) => {
    
    const handlePrint = () => {
        const printContent = document.getElementById('kitchen-print-area');
        if (printContent) {
            const printableContents = `<html><head><title>Via de Produção</title><style>
                @media print {
                    @page { size: 72mm auto; margin: 2mm; }
                    body { margin: 0; font-family: monospace; color: black; background: white; font-size: 11pt; }
                    .slip-container { width: 100%; padding: 4px; box-sizing: border-box; }
                    .slip-header { text-align: center; margin-bottom: 8px; }
                    .slip-header .reprint { font-size: 1.8rem !important; font-weight: bold; margin: 0; }
                    .slip-header .title { font-size: 1.2rem; margin: 0; text-transform: uppercase; font-weight: bold; }
                    .slip-header .table-name { font-size: 1.4rem; margin: 2px 0; font-weight: bold; }
                    .slip-header .timestamp { font-size: 0.8rem; }
                    .slip-items { border-top: 1px dashed black; padding-top: 8px; margin-top: 8px; }
                    .item-group { border-bottom: 1px solid #888; padding-bottom: 5px; margin-bottom: 5px; page-break-inside: avoid; }
                    .item-group:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
                    .product-name { margin: 0; font-weight: bold; font-size: 1.2rem; }
                    .notes { margin: 2px 0 0 0; padding-left: 16px; font-style: italic; font-size: 1rem; }
                    .print-section { page-break-after: always; }
                    .print-section:last-child { page-break-after: auto; }
                }
            </style></head><body><div class="slip-container">${printContent.innerHTML}</div></body></html>`;
          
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
        onDone();
    };
    
  return (
    <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-md h-[90vh] flex flex-col">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">{isReprint ? 'Reimpressão de Item' : 'Via de Produção'}</h3>
        </div>
        <div className="flex-grow p-2 overflow-y-auto bg-slate-100/50 dark:bg-slate-900/50">
            <div id="kitchen-print-area" className="p-2 bg-white dark:bg-slate-200 text-black">
                {jobs.map((job, index) => (
                    <div key={index} className="print-section">
                        <div className="slip-header">
                            {isReprint && <h3 className="reprint">*** REIMPRESSÃO ***</h3>}
                            <h4 className="title">{job.title}</h4>
                            <p className="table-name">{tableName}</p>
                            <p className="timestamp">{new Date().toLocaleString()}</p>
                        </div>
                        <div className="slip-items">
                            {job.items.map((item, itemIndex) => (
                                <div key={`${item.id}-${itemIndex}`} className="item-group">
                                    <p className="product-name">{item.quantity}x {item.product.name}</p>
                                    {item.addons && item.addons.map(addon => (<p key={addon.id} className="notes">+ {addon.quantity}x {addon.name}</p>))}
                                    {item.observations && item.observations.map(obs => (<p key={obs.id} className="notes">* {obs.name}</p>))}
                                    {item.notes && <p className="notes">- {item.notes}</p>}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
        <div className="p-4 bg-slate-100/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-700 flex gap-4">
          <button onClick={onCancel} className="w-full py-3 px-4 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
          <button onClick={handlePrintAndConfirm} className="w-full py-3 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition flex items-center justify-center gap-2"><PrintIcon className="w-5 h-5" /> {isReprint ? 'Reimprimir' : 'Imprimir e Enviar'}</button>
        </div>
      </div>
    </div>
  );
};

export default KitchenPrintModal;
