import React, { useRef } from 'react';
import { CameraIcon, ImageIcon } from '../Icons';

interface ImageInputProps {
  imageUrl: string;
  setImageUrl: (url: string) => void;
  label: string;
}

const ImageInput: React.FC<ImageInputProps> = ({ imageUrl, setImageUrl, label }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    event.target.value = ''; // Reset input to allow selecting the same file again
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className="mt-2 flex items-center gap-4">
        <div className="h-24 w-24 rounded-md overflow-hidden bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
          {imageUrl ? (
            <img src={imageUrl} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon className="h-12 w-12 text-slate-400 dark:text-slate-500" />
          )}
        </div>
        <div className="flex flex-col gap-2">
           <button
             type="button"
             onClick={() => cameraInputRef.current?.click()}
             className="flex items-center gap-2 text-sm px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700"
           >
             <CameraIcon className="w-4 h-4" />
             Tirar Foto
           </button>
           <button
             type="button"
             onClick={() => fileInputRef.current?.click()}
             className="flex items-center gap-2 text-sm px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700"
           >
             <ImageIcon className="w-4 h-4" />
             Galeria
           </button>
        </div>
      </div>
      <input type="file" ref={cameraInputRef} className="hidden" accept="image/*" capture="environment" onChange={handleFileChange} />
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
    </div>
  );
};

export default ImageInput;
