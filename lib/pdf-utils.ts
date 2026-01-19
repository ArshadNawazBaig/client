import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Customer, Loan } from '@/store/atoms';

export function generateLoanStatementPDF(loan: Loan, customer: Customer, currencySymbol: string) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Header - Brand
  doc.setFontSize(22);
  doc.setTextColor(0, 0, 0);
  doc.text('NorthspexLoans', 20, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Loan Statement & Transaction History', 20, 30);
  
  // Horizontal Line
  doc.setDrawColor(230);
  doc.line(20, 35, pageWidth - 20, 35);

  // Customer & Loan Summary Section
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.text('Customer Details:', 20, 45);
  doc.setFontSize(10);
  doc.text(`Name: ${customer.name}`, 20, 52);
  doc.text(`Phone: ${customer.phone}`, 20, 57);
  doc.text(`Email: ${customer.email}`, 20, 62);

  doc.setFontSize(12);
  doc.text('Loan Overview:', 120, 45);
  doc.setFontSize(10);
  doc.text(`Status: ${loan.status}`, 120, 52);
  doc.text(`Total Amount: ${currencySymbol}${loan.totalAmount}`, 120, 57);
  doc.text(`Paid Amount: ${currencySymbol}${loan.paidAmount || 0}`, 120, 62);
  doc.text(`Remaining: ${currencySymbol}${loan.remainingAmount ?? loan.amount}`, 120, 67);

  // Transaction Table
  const tableData = (loan.payments || []).map((p: any, index: number) => [
    index + 1,
    new Date(p.date).toLocaleDateString(),
    `${currencySymbol}${p.amount}`,
    'Payment'
  ]);

  if (tableData.length === 0) {
    doc.text('No payments recorded yet.', 20, 80);
  } else {
    autoTable(doc, {
      startY: 80,
      head: [['#', 'Date', 'Amount', 'Type']],
      body: tableData,
      headStyles: { fillColor: [0, 0, 0], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      margin: { left: 20, right: 20 },
    });
  }

  // Footer
  const finalY = (doc as any).lastAutoTable?.finalY || 80;
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, finalY + 20);
  doc.text('Thank you for choosing NorthspexLoans.', 20, finalY + 25);

  // Save the PDF
  const filename = `Statement_${customer.name.replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`;
  doc.save(filename);
}
