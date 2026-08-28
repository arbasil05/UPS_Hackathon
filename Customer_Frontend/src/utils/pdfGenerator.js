import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { customerProfile } from '../data/mockInvoices';

export const generateInvoicePDF = (invoice) => {
  const doc = new jsPDF();

  // Primary colors
  const primaryBlue = [59, 130, 246]; // #3B82F6
  const darkNavy = [15, 23, 42]; // #0F172A
  const textMuted = [100, 116, 139]; // #64748B
  const borderLight = [226, 232, 240];

  // Header Banner
  doc.setFillColor(...darkNavy);
  doc.rect(0, 0, 210, 35, 'F');

  // UPS Branding Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('UPS SMART BILLING PORTAL', 14, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('UNITED PARCEL SERVICE - ENTERPRISE BILLING SERVICES', 14, 25);

  // Status Pill in Header
  const statusX = 160;
  let statusBg = [34, 197, 94]; // Green for PAID
  if (invoice.status === 'PENDING') statusBg = [245, 158, 11];
  if (invoice.status === 'OVERDUE') statusBg = [239, 68, 68];

  doc.setFillColor(...statusBg);
  doc.roundedRect(statusX, 10, 36, 12, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.status, statusX + 18, 17.5, { align: 'center' });

  // Invoice Meta Section
  doc.setTextColor(...darkNavy);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`INVOICE: ${invoice.invoiceNumber}`, 14, 48);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...textMuted);
  doc.text(`Issue Date: ${invoice.issueDate}`, 14, 55);
  doc.text(`Payment Due Date: ${invoice.dueDate}`, 14, 61);
  if (invoice.paymentDate) {
    doc.text(`Paid on: ${invoice.paymentDate}`, 14, 67);
  }

  // Customer & Account Details Box
  doc.setDrawColor(...borderLight);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(110, 42, 86, 32, 2, 2, 'FD');

  doc.setTextColor(...darkNavy);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('BILLED TO:', 116, 49);
  doc.setFont('helvetica', 'normal');
  doc.text(customerProfile.companyName, 116, 55);
  doc.setTextColor(...textMuted);
  doc.text(`Attn: ${customerProfile.name}`, 116, 60);
  doc.text(`Account #: ${customerProfile.accountNumber}`, 116, 65);
  doc.text(`Tax ID: ${customerProfile.taxId}`, 116, 70);

  // Description / Service info
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkNavy);
  doc.text('Service Scope / Description:', 14, 82);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...textMuted);
  doc.text(invoice.description, 14, 88);

  // Table of line items
  const tableData = (invoice.items || []).map(item => [
    item.trackingNumber || 'N/A',
    item.service || 'UPS Standard Commercial',
    item.route || 'Standard Transit',
    item.weight || '-',
    `$${(item.baseRate || 0).toFixed(2)}`,
    `$${((item.fuelSurcharge || 0) + (item.customsFee || 0) + (item.handling || 0) + (item.customsBrokerage || 0) + (item.peakSurcharge || 0) + (item.customs || 0)).toFixed(2)}`,
    `$${(item.total || invoice.amount).toFixed(2)}`
  ]);

  if (tableData.length === 0) {
    tableData.push([
      '1Z' + invoice.invoiceNumber.replace(/[^0-9]/g, '').padEnd(16, '0'),
      invoice.description,
      'Standard Transit',
      '-',
      `$${invoice.amount.toFixed(2)}`,
      '$0.00',
      `$${invoice.amount.toFixed(2)}`
    ]);
  }

  doc.autoTable({
    startY: 96,
    head: [['Tracking #', 'UPS Service', 'Route', 'Weight', 'Base Rate', 'Surcharges', 'Line Total']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: darkNavy,
      textColor: [255, 255, 255],
      fontSize: 8.5,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 8,
      textColor: darkNavy
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 38 },
      1: { cellWidth: 40 },
      2: { cellWidth: 26 },
      3: { cellWidth: 16 },
      4: { cellWidth: 20, halign: 'right' },
      5: { cellWidth: 22, halign: 'right' },
      6: { cellWidth: 24, halign: 'right' }
    }
  });

  const finalY = doc.lastAutoTable.finalY + 12;

  // Summary Totals Table Box
  const summaryX = 120;
  doc.setDrawColor(...borderLight);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(summaryX, finalY, 76, 32, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...textMuted);
  doc.text('Subtotal:', summaryX + 6, finalY + 8);
  doc.text(`$${(invoice.subtotal || invoice.amount).toFixed(2)}`, summaryX + 70, finalY + 8, { align: 'right' });

  doc.text('Taxes & Duties (0% exempt):', summaryX + 6, finalY + 15);
  doc.text('$0.00', summaryX + 70, finalY + 15, { align: 'right' });

  doc.setDrawColor(...borderLight);
  doc.line(summaryX + 6, finalY + 19, summaryX + 70, finalY + 19);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...darkNavy);
  doc.text('Total Balance Due:', summaryX + 6, finalY + 26);
  doc.text(`$${invoice.amount.toFixed(2)}`, summaryX + 70, finalY + 26, { align: 'right' });

  // Payment Instructions & Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkNavy);
  doc.text('Payment Instructions & Remittance:', 14, finalY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...textMuted);
  doc.text(`Method: ${customerProfile.paymentMethod.type}`, 14, finalY + 14);
  doc.text(`Account Identifier: *******${customerProfile.paymentMethod.last4}`, 14, finalY + 19);
  doc.text('For billing inquiries, contact enterprise-billing@ups.com or call 1-800-742-5877.', 14, finalY + 25);

  // Footer Note
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('This is an electronically generated official billing document from UPS Smart Billing Portal. No signature required.', 105, 285, { align: 'center' });

  // Save the PDF
  doc.save(`${invoice.invoiceNumber}.pdf`);
};
