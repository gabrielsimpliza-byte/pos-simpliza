import React, { useState } from 'react';
import { SupportIcon } from './Icons';

const SupportWidget: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);

    // Using a more specific selector for the close button to avoid ambiguity
    const CloseButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
        <button
            onClick={onClick}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            aria-label="Fechar"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
    );

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-transform transform hover:scale-110 z-[100]"
                aria-label="Abrir widget de suporte"
            >
                <SupportIcon className="w-6 h-6" />
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[101] p-4 animate-fade-in">
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-md">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Suporte & Ajuda</h3>
                            <CloseButton onClick={() => setIsOpen(false)} />
                        </div>
                        <div className="p-6 space-y-4 text-slate-700 dark:text-slate-300">
                            <p>Se precisar de ajuda ou encontrar algum problema, entre em contato conosco.</p>
                            <div>
                                <h4 className="font-semibold text-slate-800 dark:text-white">Email</h4>
                                <a href="mailto:suporte@waiterpos.com" className="text-blue-500 hover:underline">suporte@waiterpos.com</a>
                            </div>
                            <div>
                                <h4 className="font-semibold text-slate-800 dark:text-white">Telefone (WhatsApp)</h4>
                                <p>+55 (11) 99999-8888</p>
                            </div>
                             <div>
                                <h4 className="font-semibold text-slate-800 dark:text-white">Horário de Atendimento</h4>
                                <p>Segunda a Sexta, das 9h às 18h.</p>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl text-right">
                            <button
                                onClick={() => setIsOpen(false)}
                                className="py-2 px-6 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition"
                            >
                                Fechar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default SupportWidget;
