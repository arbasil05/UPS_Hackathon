import React, { useEffect } from 'react';
import { X, Download, Shield, CheckCircle2, Clock, AlertCircle, CreditCard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import './InvoiceModal.css';

export default function InvoiceModal({ invoice, isOpen, onClose, onDownloadPDF, onPayInvoice }) {
  const { user } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !invoice) return null;

  const totalAmount = invoice.totalAmount !== undefined ? invoice.totalAmount : invoice.amount;
  const scopeDesc = invoice.items?.[0]?.description || invoice.description || 'Invoice Billing Statement';

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="modal-status-badge badge-paid">
            <CheckCircle2 size={14} />
            Paid
          </span>
        );
      case 'PENDING':
        return (
          <span className="modal-status-badge badge-pending">
            <Clock size={14} />
            Payment Pending
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="modal-status-badge badge-overdue">
            <AlertCircle size={14} />
            Overdue - Action Required
          </span>
        );
      default:
        return <span className="modal-status-badge">{status}</span>;
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-invoice-title">
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-header-left">
            <div className="modal-shield">
              <Shield size={22} />
            </div>
            <div>
              <h2 id="modal-invoice-title" className="modal-title">
                Invoice {invoice.invoiceNumber}
              </h2>
              <p className="modal-subtitle">Official Billing Statement</p>
            </div>
          </div>
          <div className="modal-header-right">
            {getStatusBadge(invoice.status)}
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close invoice details"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="modal-body">
          {/* Key Meta Grid */}
          <div className="meta-grid">
            <div className="meta-card">
              <span className="meta-label">Billed Account</span>
              <span className="meta-value">{user?.name || 'Customer'}</span>
              <span className="meta-sub">{user?.email}</span>
            </div>
            <div className="meta-card">
              <span className="meta-label">Issue Date</span>
              <span className="meta-value">{formatDate(invoice.issueDate)}</span>
            </div>
            <div className="meta-card">
              <span className="meta-label">Payment Due Date</span>
              <span className={`meta-value ${invoice.status === 'OVERDUE' ? 'val-overdue' : ''}`}>
                {formatDate(invoice.dueDate)}
              </span>
            </div>
            <div className="meta-card highlight-card">
              <span className="meta-label">Total Amount Due</span>
              <span className="meta-value val-highlight">{formatCurrency(totalAmount, 'INR')}</span>
              <span className="meta-sub">INR Currency</span>
            </div>
          </div>

          {/* Description Section */}
          <div className="scope-section">
            <h4 className="section-heading">Service Summary / Scope of Work</h4>
            <p className="scope-text">{scopeDesc}</p>
          </div>

          {/* Line Items Table */}
          <div className="items-section">
            <h4 className="section-heading">Itemized Invoice Breakdown</h4>
            <div className="items-table-wrapper">
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Item Description</th>
                    <th className="th-right">Quantity</th>
                    <th className="th-right">Unit Price</th>
                    <th className="th-right">Tax Rate (%)</th>
                    <th className="th-right">Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(invoice.items && invoice.items.length > 0) ? (
                    invoice.items.map((item, idx) => {
                      const qty = Number(item.quantity || 1);
                      const price = Number(item.unitPrice || 0);
                      const lineTotal = qty * price;

                      return (
                        <tr key={idx}>
                          <td className="item-tracking">{item.description}</td>
                          <td className="td-right">{qty}</td>
                          <td className="td-right">{formatCurrency(price, 'INR')}</td>
                          <td className="td-right">{item.taxRate !== undefined ? `${item.taxRate}%` : '0%'}</td>
                          <td className="td-right td-total">{formatCurrency(lineTotal, 'INR')}</td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td className="item-tracking">{scopeDesc}</td>
                      <td className="td-right">1</td>
                      <td className="td-right">{formatCurrency(invoice.subtotal || totalAmount, 'INR')}</td>
                      <td className="td-right">8%</td>
                      <td className="td-right td-total">{formatCurrency(totalAmount, 'INR')}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals & Payment Info */}
          <div className="summary-bottom-grid">
            <div className="remittance-info">
              <h5 className="sub-heading">Account Reference</h5>
              <p className="remit-detail"><strong>Customer ID:</strong> CUST-{invoice.customerId}</p>
              <p className="remit-detail"><strong>Account Email:</strong> {user?.email}</p>
            </div>

            <div className="totals-box">
              <div className="totals-row">
                <span>Subtotal</span>
                <span>{formatCurrency(invoice.subtotal || totalAmount, 'INR')}</span>
              </div>
              <div className="totals-row">
                <span>Taxes</span>
                <span>{formatCurrency(invoice.taxAmount || 0, 'INR')}</span>
              </div>
              <div className="totals-row final-due">
                <span>Total Balance Due</span>
                <span className="due-amount">{formatCurrency(totalAmount, 'INR')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="modal-footer">
          <button type="button" className="btn-modal-close" onClick={onClose}>
            Close
          </button>
          
          {invoice.status !== 'PAID' && onPayInvoice && (
            <button
              type="button"
              className="btn-modal-pay"
              onClick={() => onPayInvoice(invoice.id)}
            >
              <CreditCard size={16} />
              <span>Pay This Invoice ({formatCurrency(totalAmount, 'INR')})</span>
            </button>
          )}

          {/* Individual PDF download action for this invoice */}
          <button
            type="button"
            id="modal-download-pdf-btn"
            className="btn-modal-download"
            onClick={() => onDownloadPDF(invoice)}
          >
            <Download size={16} />
            <span>Download Invoice PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
