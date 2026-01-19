'use client';

import { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { customersAtom, loansAtom, isLoadingAtom } from '@/store/atoms';
import { currencyAtom, currencySymbols } from '@/store/settingsAtom';
import { getCustomers, getLoans, createLoan, updateLoan, deleteLoan, makePayment } from '@/lib/api';
import { formatCompactNumber, cn } from '@/lib/utils';
import { generateLoanStatementPDF } from '@/lib/pdf-utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Plus, Search, DollarSign, FileDown } from 'lucide-react';

export default function LoansPage() {
  const [customers, setCustomers] = useAtom(customersAtom);
  const [loans, setLoans] = useAtom(loansAtom);
  const [, setIsLoading] = useAtom(isLoadingAtom);
  const [currency] = useAtom(currencyAtom);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLoan, setEditingLoan] = useState<{ _id: string; customer: { _id: string } | string; amount: number; interestRate: number; duration: number; status: string } | null>(null);

  // Payment State
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [selectedLoanForPayment, setSelectedLoanForPayment] = useState<{ _id: string; amount: number; remainingAmount?: number } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    customerId: '',
    amount: '',
    interestRate: '',
    duration: '',
    status: 'Active',
  });

  useEffect(() => {
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [loansData, customersData] = await Promise.all([getLoans(), getCustomers()]);
      setLoans(loansData);
      setCustomers(customersData);
    } catch {
      alert('Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      // Basic validation
      if (!formData.customerId || !formData.amount || !formData.interestRate || !formData.duration) {
        alert('Please fill all required fields');
        return;
      }

      const payload = {
        customer: formData.customerId,
        amount: Number(formData.amount),
        interestRate: Number(formData.interestRate),
        duration: Number(formData.duration),
        startDate: new Date().toISOString(),
      };

      if (editingLoan) {
        // For edits, we might not want to recalculate everything unless needed, but for now sending as is.
        // The backend `put` endpoint I wrote mainly updates status.
        // But if I send other fields, I should update them.
        // Let's assume for MVP we mainly update status or if the backend supports full update.
        // My backend PUT /api/loans/:id supports updating status, but let's check.
        // It says `loan.status = req.body.status || loan.status`. It doesn't update others.
        // So for EDIT, I will only allow Status update in the UI for now to be safe, or just status.
        
        // Actually, let's just send status for edit if that's all backend supports, 
        // OR I should update backend to support all fields. 
        // Let's update backend later if needed. For now, let's assume we can update status.
        // If I want to update amount/interest, I should delete and recreate or update backend.
        // Let's stick to status update for Edit for now to match backend code I wrote.
        
        await updateLoan(editingLoan._id, { status: formData.status as 'Active' | 'Paid' | 'Overdue' });
      } else {
        await createLoan(payload);
      }
      setIsDialogOpen(false);
      setEditingLoan(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Failed to save loan', error);
      alert('Failed to save loan');
    }
  };

  const resetForm = () => {
    setFormData({
      customerId: '',
      amount: '',
      interestRate: '',
      duration: '',
      status: 'Active',
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this loan?')) {
      try {
        await deleteLoan(id);
        fetchData();
      } catch (error) {
        console.error('Failed to delete loan', error);
      }
    }
  };

  const handlePayment = async () => {
    if (!selectedLoanForPayment || !paymentAmount) return;
    try {
      await makePayment(selectedLoanForPayment._id, Number(paymentAmount));
      setIsPaymentOpen(false);
      setPaymentAmount('');
      setSelectedLoanForPayment(null);
      fetchData();
    } catch (error) {
      console.error('Failed to make payment', error);
      alert('Failed to make payment');
    }
  };

  const handleDownload = (loan: any) => {
    const customer = typeof loan.customer === 'object' ? loan.customer : null;
    if (!customer) {
      alert('Customer data not found');
      return;
    }

    const currencySymbol = currencySymbols[currency];

    // Generate and Download PDF Statement
    generateLoanStatementPDF(loan as any, customer as any, currencySymbol);
  };

  const openPayment = (loan: { _id: string; amount: number; remainingAmount?: number }) => {
    setSelectedLoanForPayment(loan);
    setPaymentAmount('');
    setIsPaymentOpen(true);
  };

  const openEdit = (loan: { _id: string; customer: { _id: string } | string; amount: number; interestRate: number; duration: number; status: string }) => {
    setEditingLoan(loan);
    setFormData({
      customerId: typeof loan.customer === 'string' ? loan.customer : loan.customer._id, // Handle populated or not
      amount: loan.amount.toString(),
      interestRate: loan.interestRate.toString(),
      duration: loan.duration.toString(),
      status: loan.status,
    });
    setIsDialogOpen(true);
  };

  const openAdd = () => {
    setEditingLoan(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const filteredLoans = loans.filter((l) => {
    const customerName = l.customer && typeof l.customer === 'object' && 'name' in l.customer 
      ? l.customer.name.toLowerCase() 
      : '';
    return customerName.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Loans</h2>
        <Button onClick={openAdd}>
          <Plus className="mr-2 h-4 w-4" /> New Loan
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingLoan ? 'Edit Loan Status' : 'Create New Loan'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            
            {/* Customer Select - Only show for new loans or read-only for edit */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Customer</Label>
              <div className="col-span-3">
                <Select 
                  disabled={!!editingLoan}
                  value={formData.customerId} 
                  onValueChange={(val) => setFormData({ ...formData, customerId: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Amount */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="amount" className="text-right">Amount ({currencySymbols[currency]})</Label>
              <Input
                id="amount"
                type="number"
                disabled={!!editingLoan}
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="col-span-3"
              />
            </div>

            {/* Interest Rate */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="interest" className="text-right">Interest (%)</Label>
              <Input
                id="interest"
                type="number"
                disabled={!!editingLoan}
                value={formData.interestRate}
                onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                className="col-span-3"
              />
            </div>

            {/* Duration */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="duration" className="text-right">Duration (Months)</Label>
              <Input
                id="duration"
                type="number"
                disabled={!!editingLoan}
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="col-span-3"
              />
            </div>

             {/* Status - Editable always */}
             <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Status</Label>
              <div className="col-span-3">
                 <Select 
                  value={formData.status} 
                  onValueChange={(val) => setFormData({ ...formData, status: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

          </div>
          <DialogFooter>
            <Button onClick={handleSave}>{editingLoan ? 'Update Status' : 'Create Loan'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make a Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Loan Amount</Label>
              <div className="col-span-3 font-medium">
                {selectedLoanForPayment && currencySymbols[currency]}
                {selectedLoanForPayment?.amount}
              </div>
            </div>
            
             <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Balance</Label>
              <div className="col-span-3 font-medium text-red-500">
                {selectedLoanForPayment && currencySymbols[currency]}
                {selectedLoanForPayment?.remainingAmount ?? selectedLoanForPayment?.amount}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="payment" className="text-right">Payment ({currencySymbols[currency]})</Label>
              <Input
                id="payment"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handlePayment}>Confirm Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="northspex-card border-none">
        <CardHeader>
           <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by customer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-indigo-500"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-slate-50 border-slate-100">
                <TableHead className="text-slate-500">Customer</TableHead>
                <TableHead className="text-slate-500">Amount</TableHead>
                <TableHead className="text-slate-500">Balance</TableHead>
                <TableHead className="text-slate-500">Total Payable</TableHead>
                <TableHead className="text-slate-500">EMI</TableHead>
                <TableHead className="text-slate-500">Status</TableHead>
                <TableHead className="text-right text-slate-500">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLoans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-4 text-slate-500">
                    No loans found
                  </TableCell>
                </TableRow>
              ) : (
                filteredLoans.map((loan) => (
                  <TableRow key={loan._id} className="hover:bg-slate-50 border-slate-100">
                    <TableCell className="font-medium text-slate-900">
                      {loan.customer && typeof loan.customer === 'object' && 'name' in loan.customer 
                        ? loan.customer.name 
                        : 'Unknown'}
                    </TableCell>
                    <TableCell className="text-slate-600">{currencySymbols[currency]}{formatCompactNumber(loan.amount)}</TableCell>
                    <TableCell className="text-amber-600 font-medium">{currencySymbols[currency]}{formatCompactNumber(loan.remainingAmount ?? loan.amount)}</TableCell>
                    <TableCell className="text-slate-600">{currencySymbols[currency]}{formatCompactNumber(loan.totalAmount)}</TableCell>
                    <TableCell className="text-slate-600">{currencySymbols[currency]}{formatCompactNumber(loan.monthlyEMI)}/mo</TableCell>
                    <TableCell>
                      <Badge variant={loan.status === 'Active' ? 'default' : loan.status === 'Paid' ? 'secondary' : 'destructive'} className="rounded-md">
                        {loan.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="icon" onClick={() => openPayment(loan)} title="Make Payment" className="border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700">
                        <DollarSign className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => handleDownload(loan)} title="Download Statement" className="border-sky-200 text-sky-600 hover:bg-sky-50 hover:text-sky-700">
                        <FileDown className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(loan)} className="hover:bg-indigo-50 hover:text-indigo-600">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(loan._id)} className="hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
