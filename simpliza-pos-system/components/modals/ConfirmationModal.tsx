import React from 'react';

interface ConfirmationModalProps {
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmText?: string;
    confirmColorClass?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    message,
    onConfirm,
    onCancel,
    confirmText = 'Confirmar',
    confirmColorClass = 'bg-red-600 hover:bg-red-700'
}) => (
    <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-sm">
            <div className="p-6 text-center">
                <p className="text-slate-800 dark:text-white text-lg">{message}</p>
            </div>
            <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
                <button onClick={onCancel} className="w-full py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
                <button onClick={onConfirm} className={`w-full py-2 rounded-lg text-white transition ${confirmColorClass}`}>{confirmText}</button>
            </div>
        </div>
    </div>
);

export default ConfirmationModal;
