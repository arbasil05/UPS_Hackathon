import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateAdminInvoicePDF = (invoice) => {
  const doc = new jsPDF();

  // UPS Brand Colors
  const primaryNavy = [15, 23, 42]; // #0F172A
  const upsGold = [255, 177, 0];   // #FFB100
  const slateText = [51, 65, 85];  // #334155
  const borderGray = [226, 232, 240];

  // Header Banner
  doc.setFillColor(...primaryNavy);
  doc.rect(0, 0, 210, 40, 'F');

  // UPS Logo / Brand Text
  doc.setTextColor(...upsGold);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('UPS', 14, 20);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text('Smart Billing — Official Invoice Statement', 34, 20);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('United Parcel Service of America, Inc. • Global Freight & Supply Chain Solutions', 14, 30);

  // Invoice Title and Number
  doc.setTextColor(...primaryNavy);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`INVOICE: ${invoice.invoiceNumber}`, 14, 52);

  // Status Badge
  const statusColor = invoice.status === 'PAID' ? [34, 197, 94] : invoice.status === 'PENDING' ? [245, 158, 11] : [239, 68, 68];
  doc.setFillColor(...statusColor);
  doc.roundedRect(160, 45, 36, 9, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.status, 178, 51, { align: 'center' });

  // Two Column Meta Grid
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...slateText);

  // Left Column: Bill To / Customer
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO / CUSTOMER:', 14, 65);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.customer || 'Enterprise Account', 14, 72);
  doc.text(`Account ID: ${invoice.customerId || 'CUST-001'}`, 14, 78);
  doc.text('Payment Terms: Net 30 Automated ACH', 14, 84);

  // Right Column: Invoice Details
  doc.setFont('helvetica', 'bold');
  doc.text('STATEMENT DETAILS:', 120, 65);
  doc.setFont('helvetica', 'normal');
  doc.text(`Issue Date: ${invoice.issueDate}`, 120, 72);
  doc.text(`Due Date: ${invoice.dueDate}`, 120, 78);
  doc.text(`Tracking Reference: ${invoice.tracking || '1Z9999999999999901'}`, 120, 84);

  // Line Items Table
  const tableRows = (invoice.lineItems || []).map((item, index) => [
    (index + 1).toString(),
    item.desc,
    item.qty.toString(),
    `$${item.rate.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
    `$${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
  ]);

  // If no line items, fallback
  if (tableRows.length === 0) {
    tableRows.push([
      '1',
      invoice.description,
      '1',
      `$${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      `$${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
    ]);
  }

  autoTable(doc, {
    startY: 96,
    head: [['#', 'Service Description & Route Scope', 'Qty', 'Unit Rate', 'Amount (USD)']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: primaryNavy,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9
    },
    bodyStyles: {
      fontSize: 9,
      textColor: slateText
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 100 },
      2: { cellWidth: 15, halign: 'center' },
      3: { cellWidth: 30, halign: 'right' },
      4: { cellWidth: 35, halign: 'right' }
    }
  });

  const finalY = doc.lastAutoTable.finalY + 12;

  // Remittance and Totals Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(115, finalY, 81, 38, 3, 3, 'F');
  doc.setDrawColor(...borderGray);
  doc.roundedRect(115, finalY, 81, 38, 3, 3, 'D');

  doc.setFontSize(9);
  doc.setTextColor(...slateText);
  doc.text('Subtotal:', 122, finalY + 10);
  doc.text(`$${(invoice.subtotal || invoice.amount * 0.925).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 190, finalY + 10, { align: 'right' });

  doc.text('Tax & Regulatory (8%):', 122, finalY + 18);
  doc.text(`$${(invoice.tax || invoice.amount * 0.075).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 190, finalY + 18, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...primaryNavy);
  doc.text('Total Balance Due:', 122, finalY + 28);
  doc.text(`$${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 190, finalY + 28, { align: 'right' });

  // Remittance Note on Left
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...slateText);
  doc.text('ELECTRONIC REMITTANCE INSTRUCTIONS:', 14, finalY + 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Beneficiary: United Parcel Service Corporate Treasury', 14, finalY + 18);
  doc.text('Bank: JPMorgan Chase Bank, N.A., New York', 14, finalY + 24);
  doc.text('ACH / Routing: 021000021 • Account: ••••8492', 14, finalY + 30);

  // Footer Note
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('This is an official computer-generated billing statement from UPS Smart Billing Portal.', 14, 280);
  doc.text(`Generated on ${new Date().toLocaleDateString('en-US')} by Admin: Sarah Jenkins`, 14, 285);

  doc.save(`${invoice.invoiceNumber}_Official_Statement.pdf`);
};

export const generateAdminFinancialReportPDF = (reportTitle = 'Q1 Financial Summary') => {
  const doc = new jsPDF();
  const primaryNavy = [15, 23, 42];
  const upsGold = [255, 177, 0];
  const slateText = [51, 65, 85];

  doc.setFillColor(...primaryNavy);
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(...upsGold);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('UPS', 14, 18);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.text(`Financial Performance & Revenue Audit Report — ${reportTitle}`, 32, 18);

  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated on ${new Date().toLocaleDateString()} | Confidential Executive Summary`, 14, 28);

  doc.setTextColor(...primaryNavy);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Executive Financial Summary', 14, 48);

  const kpis = [
    ['Total Revenue Collected', '$2,845,920.00', '+14.8% YoY'],
    ['Total Invoices Issued', '1,284', '+86 MoM'],
    ['Paid Invoices Volume', '1,142 (88.9%)', 'Normal'],
    ['Outstanding & Overdue', '$64,320.00 (38 inv)', 'Target < 4%']
  ];

  autoTable(doc, {
    startY: 54,
    head: [['Financial Metric', 'Current Value', 'Growth Benchmark']],
    body: kpis,
    theme: 'striped',
    headStyles: { fillColor: primaryNavy, textColor: [255, 255, 255] }
  });

  doc.save(`${reportTitle.replace(/\s+/g, '_')}_Audit_Report.pdf`);
};
