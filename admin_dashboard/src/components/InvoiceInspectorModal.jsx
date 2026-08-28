import React from 'react';
import { X, Download, Edit3, Shield, Package, Calendar, DollarSign, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import './InvoiceInspectorModal.css';

export default function InvoiceInspectorModal({
  invoice,
  isOpen,
  onClose,
  onEdit,
  onDownloadPDF
}) {
  if (!isOpen || !invoice) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="modal-status-badge badge-paid">
            <CheckCircle2 size={14} /> Paid
          </span>
        );
      case 'PENDING':
        return (
          <span className="modal-status-badge badge-pending">
            <Clock size={14} /> Pending Settlement
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="modal-status-badge badge-overdue">
            <AlertCircle size={14} /> Action Required: Overdue
          </span>
        );
      default:
        return <span className="modal-status-badge">{status}</span>;
    }
  };

  return (
    <div className="inspector-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="inspector-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="inspector-header">
          <div className="inspector-header-left">
            <div className="inspector-shield-icon">
              <Shield size={20} />
            </div>
            <div>
              <div className="modal-title-row">
                <h2 className="inspector-title">{invoice.invoiceNumber}</h2>
                {getStatusBadge(invoice.status)}
              </div>
              <p className="inspector-subtitle">Enterprise Billing Statement • {invoice.customer}</p>
            </div>
          </div>

          <button
            type="button"
            className="inspector-close-btn"
            onClick={onClose}
            aria-label="Close invoice details"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="inspector-body">
          {/* Metadata Grid */}
          <div className="inspector-meta-grid">
            <div className="meta-box">
              <span className="meta-label">Customer Account</span>
              <span className="meta-val">{invoice.customer}</span>
              <span className="meta-sub">ID: {invoice.customerId}</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">Issue Date</span>
              <span className="meta-val">{invoice.issueDate}</span>
              <span className="meta-sub">Net 30 Commercial Term</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">Due Date</span>
              <span className={`meta-val ${invoice.status === 'OVERDUE' ? 'text-overdue' : ''}`}>
                {invoice.dueDate}
              </span>
              <span className="meta-sub">{invoice.status === 'PAID' ? 'Settled on time' : 'Automated ACH scheduled'}</span>
            </div>
            <div className="meta-box">
              <span className="meta-label">Tracking Number</span>
              <span className="meta-val mono">{invoice.tracking || '1Z9999999999999901'}</span>
              <span className="meta-sub">{invoice.service}</span>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="inspector-section">
            <h4 className="section-heading">Detailed Service Manifest & Freight Breakdown</h4>
            <div className="table-responsive">
              <table className="inspector-line-items-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Service Scope & Route Description</th>
                    <th>Qty</th>
                    <th className="text-right">Unit Rate</th>
                    <th className="text-right">Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(invoice.lineItems || []).map((item, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>{item.desc}</td>
                      <td>{item.qty}</td>
                      <td className="text-right">{formatCurrency(item.rate)}</td>
                      <td className="text-right font-bold">{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals Summary Card */}
          <div className="inspector-totals-grid">
            <div className="remittance-info">
              <span className="remittance-title">Treasury Clearing Instructions</span>
              <p className="remittance-text">
                Direct all electronic ACH settlement transfers to JPMorgan Chase Bank, N.A. routing 021000021 under Master Corporate Billing Master Account #••••8492.
              </p>
            </div>

            <div className="totals-box">
              <div className="totals-row">
                <span>Subtotal Freight:</span>
                <span>{formatCurrency(invoice.subtotal || invoice.amount * 0.925)}</span>
              </div>
              <div className="totals-row">
                <span>Tax & Airport Security Fees:</span>
                <span>{formatCurrency(invoice.tax || invoice.amount * 0.075)}</span>
              </div>
              <div className="totals-row total-highlight">
                <span>Total Amount Due:</span>
                <span className="total-due-amount">{formatCurrency(invoice.amount)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="inspector-footer">
          <button
            type="button"
            className="inspector-btn btn-secondary"
            onClick={onClose}
          >
            Close
          </button>
          <button
            type="button"
            className="inspector-btn btn-edit"
            onClick={() => {
              onClose();
              if (onEdit) onEdit(invoice);
            }}
          >
            <Edit3 size={15} />
            <span>Edit Statement</span>
          </button>
          <button
            type="button"
            className="inspector-btn btn-primary"
            onClick={() => onDownloadPDF(invoice)}
          >
            <Download size={15} />
            <span>Download Official PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
