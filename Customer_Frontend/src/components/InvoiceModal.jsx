import React, { useEffect } from 'react';
import { X, Download, Shield, Calendar, DollarSign, Package, CheckCircle2, Clock, AlertCircle, CreditCard } from 'lucide-react';
import { customerProfile } from '../data/mockInvoices';
import './InvoiceModal.css';

export default function InvoiceModal({ invoice, isOpen, onClose, onDownloadPDF, onPayInvoice }) {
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

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val || 0);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="modal-status-badge badge-paid">
            <CheckCircle2 size={14} />
            Paid on {invoice.paymentDate || 'Recorded'}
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
              <p className="modal-subtitle">Official UPS Billing & Settlement Document</p>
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
              <span className="meta-value">{customerProfile.companyName}</span>
              <span className="meta-sub">{customerProfile.accountNumber}</span>
            </div>
            <div className="meta-card">
              <span className="meta-label">Issue Date</span>
              <span className="meta-value">{invoice.issueDate}</span>
              <span className="meta-sub">Billing Cycle Q1</span>
            </div>
            <div className="meta-card">
              <span className="meta-label">Payment Due Date</span>
              <span className={`meta-value ${invoice.status === 'OVERDUE' ? 'val-overdue' : ''}`}>
                {invoice.dueDate}
              </span>
              <span className="meta-sub">Net 30 Terms</span>
            </div>
            <div className="meta-card highlight-card">
              <span className="meta-label">Total Amount Due</span>
              <span className="meta-value val-highlight">{formatCurrency(invoice.amount)}</span>
              <span className="meta-sub">USD Currency</span>
            </div>
          </div>

          {/* Description Section */}
          <div className="scope-section">
            <h4 className="section-heading">Service Summary / Scope of Work</h4>
            <p className="scope-text">{invoice.description}</p>
          </div>

          {/* Line Items Table */}
          <div className="items-section">
            <h4 className="section-heading">Itemized Shipment Breakdown</h4>
            <div className="items-table-wrapper">
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Tracking #</th>
                    <th>UPS Service Level</th>
                    <th>Route</th>
                    <th>Weight</th>
                    <th className="th-right">Base Rate</th>
                    <th className="th-right">Surcharges / Fees</th>
                    <th className="th-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(invoice.items || []).map((item, idx) => {
                    const surcharges = (item.fuelSurcharge || 0) + (item.customsFee || 0) + (item.handling || 0) + (item.customsBrokerage || 0) + (item.peakSurcharge || 0) + (item.customs || 0);
                    return (
                      <tr key={idx}>
                        <td className="item-tracking">{item.trackingNumber}</td>
                        <td>{item.service}</td>
                        <td>{item.route}</td>
                        <td>{item.weight}</td>
                        <td className="td-right">{formatCurrency(item.baseRate)}</td>
                        <td className="td-right">{formatCurrency(surcharges)}</td>
                        <td className="td-right td-total">{formatCurrency(item.total)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals & Payment Info */}
          <div className="summary-bottom-grid">
            <div className="remittance-info">
              <h5 className="sub-heading">Remittance & Payment Method</h5>
              <p className="remit-detail"><strong>Payment Type:</strong> {customerProfile.paymentMethod.type}</p>
              <p className="remit-detail"><strong>Account Reference:</strong> *******{customerProfile.paymentMethod.last4} ({customerProfile.paymentMethod.bank})</p>
              <p className="remit-detail"><strong>Tax Identification:</strong> {customerProfile.taxId}</p>
            </div>

            <div className="totals-box">
              <div className="totals-row">
                <span>Subtotal</span>
                <span>{formatCurrency(invoice.subtotal || invoice.amount)}</span>
              </div>
              <div className="totals-row">
                <span>Taxes & Duties (Exempt)</span>
                <span>$0.00</span>
              </div>
              <div className="totals-row final-due">
                <span>Total Balance Due</span>
                <span className="due-amount">{formatCurrency(invoice.amount)}</span>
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
              <span>Pay This Invoice ({formatCurrency(invoice.amount)})</span>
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
