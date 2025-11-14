import React, { useState, useEffect } from 'react';
import { formatCurrency } from '../../utils/currency';

interface CurrencyInputProps {
    id: string;
    value: string; // The value is always stored as a string of digits (e.g., "12345" for 123.45)
    onChange: (digits: string) => void;
    onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
    placeholder?: string;
    required?: boolean;
    autoFocus?: boolean;
}

const CurrencyInput: React.FC<CurrencyInputProps> = ({ id, value, onChange, ...props }) => {
    const [displayValue, setDisplayValue] = useState(formatCurrency(value));

    useEffect(() => {
        // Update display value only if the underlying digit value changes from outside
        setDisplayValue(formatCurrency(value));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const digits = e.target.value.replace(/\D/g, '');
        onChange(digits);
    };

    return (
        <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400">R$</span>
            <input
                id={id}
                type="text"
                inputMode="numeric"
                value={displayValue}
                onChange={handleChange}
                className="w-full p-2 pl-10 border rounded-md bg-slate-50 dark:bg-slate-700 dark:border-slate-600 dark:text-white text-right"
                {...props}
            />
        </div>
    );
};

export default CurrencyInput;
