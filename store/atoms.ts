import { atom } from 'jotai';

// Types (should eventually be in a types file)
export interface Customer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
}

export interface Loan {
  _id: string;
  customer: Customer | string; // Populated or ID
  amount: number;
  interestRate: number;
  duration: number;
  totalAmount: number;
  monthlyEMI: number;
  status: 'Active' | 'Paid' | 'Overdue';
  remainingAmount?: number;
  paidAmount?: number;
  payments?: { amount: number; date: string }[];
  startDate: string;
  createdAt: string;
}

// Atom for list of customers
export const customersAtom = atom<Customer[]>([]);

// Atom for list of loans
export const loansAtom = atom<Loan[]>([]);

// Atom for loading state
export const isLoadingAtom = atom<boolean>(false);

// Atom for selected customer (for details view)
export const selectedCustomerAtom = atom<Customer | null>(null);
