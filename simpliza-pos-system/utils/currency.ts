/**
 * Formats a string of digits into a Brazilian Real (BRL) currency string.
 * Example: "12345" becomes "123,45"
 * @param digits - A string containing only numbers.
 * @returns A formatted currency string or an empty string if input is invalid.
 */
export const formatCurrency = (digits: string): string => {
    if (!digits) return '';
    const numberValue = parseInt(digits, 10) / 100;
    return numberValue.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};

/**
 * Parses a formatted currency string back into a float number.
 * Handles both comma and period as decimal separators.
 * Example: "R$ 123,45" becomes 123.45
 * @param value - The formatted currency string.
 * @returns The parsed number.
 */
export const parseCurrency = (value: string): number => {
    if (!value) return 0;
    const numberString = value.replace(/[^\d,.]/g, '').replace(',', '.');
    const parsed = parseFloat(numberString);
    return isNaN(parsed) ? 0 : parsed;
};
