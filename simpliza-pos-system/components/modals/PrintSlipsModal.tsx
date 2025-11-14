import React from 'react';
import { OrderItem } from '../../types';
import { PrintIcon } from '../Icons';

interface PrintSlipsModalProps {
  orderItems: OrderItem[];
  tableName: string;
  onDone: () => void;
}

const PrintSlipsModal: React.FC<PrintSlipsModalProps> = ({ orderItems, tableName, onDone }) => {
  const allSlips = orderItems.flatMap(item =>
    Array.from({ length: item.quantity }, (_, i) => ({ ...item, uniqueId: `${item.id}-${i}` }))
  );

  const handlePrint = () => {
      const printContent = document.getElementById('print-area');
      if (printContent) {
        const printableContents = `<html><head><title>Imprimir Fichas</title><style>@media print{@page{size:72mm auto;margin:2mm}body{margin:0;font-family:monospace;color:#000;background:#fff}.slip{page-break-after:always;width:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;border:2px dashed #000;padding:8px;box-sizing:border-box}.slip:last-child{page-break-after:auto}.slip h4{font-size:1.1rem;margin:0;text-align:center}.slip p{font-size:.8rem;margin:0;text-align:center}}</style></head><body>${printContent.innerHTML}</body></html>`;
        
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
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[100] p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md h-[90vh] flex flex-col">
        <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white">Imprimir Fichas</h3>
          <button onClick={handlePrint} className="p-2 rounded-full text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/50" title="Imprimir Fichas">
            <PrintIcon className="w-6 h-6"/>
          </button>
        </div>
        <div id="print-area" className="flex-grow p-4 overflow-y-auto space-y-2 bg-gray-50 dark:bg-gray-900/50">
          {allSlips.map(slip => (
            <div key={slip.uniqueId} className="slip p-2 border-2 border-dashed border-gray-400 dark:border-gray-600 rounded-md text-center bg-white dark:bg-gray-800">
              <h4 className="font-bold text-lg text-gray-900 dark:text-white">{slip.product.name}</h4>
              {slip.addons?.map(addon => (<p key={addon.id} className="text-sm text-gray-700 dark:text-gray-300">+ {addon.quantity}x {addon.name}</p>))}
              {slip.observations?.map(obs => (<p key={obs.id} className="text-sm text-gray-700 dark:text-gray-300">* {obs.name}</p>))}
              {slip.notes && <p className="text-sm text-gray-600 dark:text-gray-400 italic">{slip.notes}</p>}
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{tableName}</p>
            </div>
          ))}
        </div>
        <div className="p-4 bg-gray-100 dark:bg-gray-800 border-t dark:border-gray-700">
          <button onClick={onDone} className="w-full py-3 px-4 rounded-md text-white bg-green-600 hover:bg-green-700 transition">
            Concluir Impressão
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrintSlipsModal;
