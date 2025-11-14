import React, { useState, FormEvent } from 'react';

interface RenameComandaModalProps {
  currentName: string;
  onSave: (newName: string) => void;
  onClose: () => void;
}

const RenameComandaModal: React.FC<RenameComandaModalProps> = ({ currentName, onSave, onClose }) => {
  const [newName, setNewName] = useState(currentName);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onSave(newName.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 modal-backdrop flex items-center justify-center z-[100] p-4">
      <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl w-full max-w-sm">
        <h3 className="p-4 font-bold text-lg border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">Renomear Comanda</h3>
        <div className="p-4 relative">
          <input
            id="comanda-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
            autoFocus
            onFocus={(e) => e.target.select()}
            placeholder=" "
            className="peer w-full p-2 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
          />
          <label htmlFor="comanda-name" className="absolute text-sm text-slate-700 dark:text-slate-300 duration-300 transform -translate-y-4 scale-75 top-7 z-10 origin-[0] start-6 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Nome da Comanda</label>
        </div>
        <div className="p-4 flex gap-4 bg-slate-50/80 dark:bg-slate-900/80 rounded-b-2xl">
          <button type="button" onClick={onClose} className="w-full py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition">Cancelar</button>
          <button type="submit" className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition">Salvar</button>
        </div>
      </form>
    </div>
  );
};

export default RenameComandaModal;
