import { atomWithStorage } from 'jotai/utils';

export type Currency = 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY' | 'PKR';

export const currencyAtom = atomWithStorage<Currency>('app-currency', 'USD');

export const currencySymbols: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  JPY: '¥',
  PKR: '₨',
};
