const PDFDocument = require('pdfkit');

/**
 * Helper to resolve currency symbol based on ISO code or string.
 * @param {string} currency 
 * @returns {string}
 */
const getCurrencySymbol = (currency) => {
  if (!currency) return '₹';
  const currUpper = String(currency).toUpperCase().trim();
  if (currUpper === 'USD' || currUpper === '$') return '$';
  if (currUpper === 'INR' || currUpper === '₹' || currUpper === 'RS') return '₹';
  if (currUpper === 'EUR' || currUpper === '€') return '€';
  if (currUpper === 'GBP' || currUpper === '£') return '£';
  return currency;
};

/**
 * Format monetary values cleanly using dynamic currency symbol ($ or ₹) and appropriate Numbering System.
 * @param {string|number} amount 
 * @param {string} currency
 * @returns {string}
 */
const formatMoney = (amount, currency = 'INR') => {
  const val = parseFloat(amount || 0);
  const symbol = getCurrencySymbol(currency);
  const locale = (symbol === '$') ? 'en-US' : 'en-IN';
  const formatted = val.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return `${symbol}${formatted}`;
};

/**
 * Format dates cleanly (e.g. 28 Aug 2026).
 * @param {Date|string} date 
 * @returns {string}
 */
const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  if (isNaN(d.getTime())) return 'N/A';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

/**
 * Draw a styled status badge (PAID, PENDING, OVERDUE).
 */
const drawStatusBadge = (doc, status, x, y) => {
  const statusUpper = (status || 'PENDING').toUpperCase();
  let bg = '#F1F5F9';
  let text = '#475569';
  let border = '#CBD5E1';

  if (statusUpper === 'PAID') {
    bg = '#DCFCE7';
    text = '#15803D';
    border = '#BBF7D0';
  } else if (statusUpper === 'PENDING') {
    bg = '#FEF3C7';
    text = '#B45309';
    border = '#FDE68A';
  } else if (statusUpper === 'OVERDUE' || statusUpper === 'FAILED') {
    bg = '#FEE2E2';
    text = '#B91C1C';
    border = '#FCA5A5';
  }

  const badgeWidth = 72;
  const badgeHeight = 18;

  doc
    .roundedRect(x, y, badgeWidth, badgeHeight, 4)
    .fillAndStroke(bg, border);

  doc
    .fontSize(8)
    .font('Helvetica-Bold')
    .fillColor(text)
    .text(statusUpper, x, y + 4.5, {
      width: badgeWidth,
      align: 'center'
    });
};

/**
 * Draw the table header row.
 */
const drawTableHeader = (doc, y) => {
  // Background container for table header
  doc
    .roundedRect(45, y - 4, 505, 24, 3)
    .fillAndStroke('#F8FAFC', '#E2E8F0');

  doc
    .fontSize(8)
    .font('Helvetica-Bold')
    .fillColor('#475569');

  doc.text('DESCRIPTION', 55, y + 3, { width: 230, align: 'left' });
  doc.text('QTY', 290, y + 3, { width: 50, align: 'center' });
  doc.text('UNIT PRICE', 345, y + 3, { width: 95, align: 'right' });
  doc.text('AMOUNT', 445, y + 3, { width: 95, align: 'right' });
};

/**
 * Draw page footer.
 */
const drawFooter = (doc, pageNum = 1) => {
  const bottomY = 745;

  doc
    .moveTo(45, bottomY - 15)
    .lineTo(550, bottomY - 15)
    .lineWidth(0.5)
    .stroke('#E2E8F0');

  doc
    .fontSize(9)
    .font('Helvetica-Bold')
    .fillColor('#475569')
    .text('Thank you for your business!', 45, bottomY, { align: 'center', width: 505 });

  doc
    .fontSize(8)
    .font('Helvetica')
    .fillColor('#94A3B8')
    .text('Questions about this invoice? Please contact support@smartbilling.io', 45, bottomY + 14, { align: 'center', width: 505 });
};

/**
 * Generate PDF content dynamically into the provided PDFKit document.
 * 
 * @param {PDFDocument} doc The active PDFDocument instance
 * @param {Object} invoice The fetched Prisma Invoice object including relations
 */
const generateInvoicePdf = (doc, invoice) => {
  let pageNum = 1;

  // ----------------------------------------------------
  // 1. HEADER SECTION
  // ----------------------------------------------------
  // Left side: Company details
  doc
    .font('Helvetica-Bold')
    .fontSize(18)
    .fillColor('#0F172A')
    .text('Smart Billing Co.', 45, 45);

  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#64748B')
    .text('123 Innovation Way, Suite 400', 45, 68)
    .text('Metropolis, Tech State 10001', 45, 81)
    .text('support@smartbilling.io | +91 800-555-0199', 45, 94);

  // Right side: INVOICE title & number
  doc
    .font('Helvetica-Bold')
    .fontSize(22)
    .fillColor('#0F172A')
    .text('INVOICE', 350, 45, { align: 'right', width: 200 });

  doc
    .font('Helvetica-Bold')
    .fontSize(10)
    .fillColor('#475569')
    .text(`# ${invoice.invoiceNumber || 'INV-000'}`, 350, 72, { align: 'right', width: 200 });

  // Right side: Status Badge
  drawStatusBadge(doc, invoice.status, 478, 90);

  // Top Divider Line
  doc
    .moveTo(45, 120)
    .lineTo(550, 120)
    .lineWidth(1)
    .stroke('#E2E8F0');

  // ----------------------------------------------------
  // 2. BILLED TO & INVOICE DETAILS
  // ----------------------------------------------------
  let sectionY = 135;

  // Left Column: BILLED TO
  doc
    .font('Helvetica-Bold')
    .fontSize(8)
    .fillColor('#94A3B8')
    .text('BILLED TO', 45, sectionY);

  const customerName = invoice.customer?.companyName || invoice.customer?.user?.name || 'Valued Customer';
  const customerEmail = invoice.customer?.user?.email || 'N/A';
  const customerPhone = invoice.customer?.phone || null;
  const customerAddress = invoice.customer?.address || null;

  let billedToY = sectionY + 14;
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor('#0F172A')
    .text(customerName, 45, billedToY, { width: 250 });
  billedToY += 16;

  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#475569')
    .text(customerEmail, 45, billedToY, { width: 250 });
  billedToY += 13;

  if (customerPhone) {
    doc.text(`Phone: ${customerPhone}`, 45, billedToY, { width: 250 });
    billedToY += 13;
  }

  if (customerAddress) {
    doc.text(customerAddress, 45, billedToY, { width: 250 });
    billedToY += 13;
  }

  // Right Column: INVOICE DETAILS
  const metaX = 350;
  doc
    .font('Helvetica-Bold')
    .fontSize(8)
    .fillColor('#94A3B8')
    .text('INVOICE DETAILS', metaX, sectionY);

  let metaY = sectionY + 14;
  const drawMetaRow = (label, val) => {
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#64748B')
      .text(label, metaX, metaY);
    
    doc
      .font('Helvetica-Bold')
      .fontSize(9)
      .fillColor('#0F172A')
      .text(val, metaX + 80, metaY, { align: 'right', width: 120 });

    metaY += 15;
  };

  const currency = invoice.currency || 'INR';
  const currencyCode = currency.toUpperCase();
  const currencySymbol = getCurrencySymbol(currencyCode);

  drawMetaRow('Issue Date:', formatDate(invoice.issueDate));
  drawMetaRow('Due Date:', formatDate(invoice.dueDate));
  drawMetaRow('Currency:', `${currencyCode} (${currencySymbol})`);

  // ----------------------------------------------------
  // 3. ITEMS TABLE
  // ----------------------------------------------------
  let y = Math.max(billedToY, metaY) + 20;

  drawTableHeader(doc, y);
  y += 28;

  const items = invoice.items || [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const qty = item.quantity || 1;
    const unitPriceStr = item.unitPrice ? item.unitPrice.toString() : '0';
    const itemTotal = (qty * parseFloat(unitPriceStr)).toFixed(2);

    // Calculate row height based on description text length
    doc.font('Helvetica').fontSize(9);
    const descHeight = doc.heightOfString(item.description || '', { width: 230 });
    const rowHeight = Math.max(descHeight + 12, 24);

    // Check pagination requirement
    if (y + rowHeight > 680) {
      drawFooter(doc, pageNum);
      doc.addPage();
      pageNum++;
      y = 45;
      drawTableHeader(doc, y);
      y += 28;
    }

    // Alternating soft background row
    if (i % 2 === 1) {
      doc
        .rect(45, y - 4, 505, rowHeight)
        .fill('#FAF5FF'); // Subtle highlight row
    }

    // Row Content
    doc
      .font('Helvetica-Bold')
      .fontSize(9)
      .fillColor('#1E293B')
      .text(item.description || 'Line Item', 55, y + 2, { width: 230 });

    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#475569')
      .text(qty.toString(), 290, y + 2, { width: 50, align: 'center' });

    doc
      .text(formatMoney(unitPriceStr, currency), 345, y + 2, { width: 95, align: 'right' });

    doc
      .font('Helvetica-Bold')
      .fillColor('#0F172A')
      .text(formatMoney(itemTotal, currency), 445, y + 2, { width: 95, align: 'right' });

    // Subtle row bottom border
    doc
      .moveTo(45, y + rowHeight - 4)
      .lineTo(550, y + rowHeight - 4)
      .lineWidth(0.5)
      .stroke('#F1F5F9');

    y += rowHeight;
  }

  y += 10;

  // Check if totals section fits on current page
  if (y + 100 > 680) {
    drawFooter(doc, pageNum);
    doc.addPage();
    pageNum++;
    y = 45;
  }

  // ----------------------------------------------------
  // 4. TOTALS SECTION
  // ----------------------------------------------------
  const totalsX = 330;
  const totalsWidth = 220;

  // Background card for Totals
  doc
    .roundedRect(totalsX - 10, y, totalsWidth, 85, 4)
    .fillAndStroke('#F8FAFC', '#E2E8F0');

  let totalY = y + 10;

  // Subtotal
  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#64748B')
    .text('Subtotal:', totalsX, totalY);
  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor('#0F172A')
    .text(formatMoney(invoice.subtotal ? invoice.subtotal.toString() : 0, currency), totalsX + 80, totalY, { align: 'right', width: 120 });

  totalY += 16;

  // Tax
  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#64748B')
    .text('Tax:', totalsX, totalY);
  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor('#0F172A')
    .text(formatMoney(invoice.taxAmount ? invoice.taxAmount.toString() : 0, currency), totalsX + 80, totalY, { align: 'right', width: 120 });

  totalY += 18;

  // Divider Line inside Totals Card
  doc
    .moveTo(totalsX, totalY)
    .lineTo(totalsX + 200, totalY)
    .lineWidth(1)
    .stroke('#CBD5E1');

  totalY += 8;

  // TOTAL
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor('#0F172A')
    .text('TOTAL:', totalsX, totalY);

  doc
    .font('Helvetica-Bold')
    .fontSize(12)
    .fillColor('#0F172A')
    .text(formatMoney(invoice.totalAmount ? invoice.totalAmount.toString() : 0, currency), totalsX + 80, totalY, { align: 'right', width: 120 });

  // ----------------------------------------------------
  // 5. FOOTER
  // ----------------------------------------------------
  drawFooter(doc, pageNum);
};

module.exports = {
  generateInvoicePdf
};
