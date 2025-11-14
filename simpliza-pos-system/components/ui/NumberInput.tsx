import React from 'react';

interface NumberInputProps {
    label: string;
    id: string;
    value: number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    min?: number;
    max?: number;
}

const NumberInput: React.FC<NumberInputProps> = ({ label, id, value, onChange, min = 0, max = 99 }) => (
    <div className="relative">
        <input
            type="number"
            id={id}
            value={value}
            onChange={onChange}
            min={min}
            max={max}
            placeholder=" "
            className="peer block w-full p-4 border rounded-md bg-slate-100 dark:bg-slate-700/50 dark:border-slate-600 dark:text-white"
        />
        <label htmlFor={id} className="absolute text-sm text-slate-700 dark:text-slate-300 duration-300 transform -translate-y-4 scale-75 top-5 left-4 z-10 origin-[0] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">
            {label}
        </label>
    </div>
);

export default NumberInput;
