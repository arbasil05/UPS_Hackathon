import React, { useEffect } from 'react';
import { X, CheckCircle2, Building2, Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import './PaymentReceiptModal.css';

export default function PaymentReceiptModal({ payment, isOpen, onClose }) {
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

  if (!isOpen || !payment) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val || 0);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="receipt-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="receipt-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Receipt Header Banner */}
        <div className="receipt-header-banner">
          <div className="receipt-success-badge">
            <CheckCircle2 size={24} className="text-success" />
            <div>
              <h3 className="receipt-title">Payment Settlement Receipt</h3>
              <p className="receipt-sub">Electronic Clearing Confirmation • UPS Smart Portal</p>
            </div>
          </div>
          <button type="button" className="receipt-close-btn" onClick={onClose} aria-label="Close receipt">
            <X size={20} />
          </button>
        </div>

        {/* Amount Hero Box */}
        <div className="receipt-hero-amount">
          <span className="hero-label">Amount Cleared & Settled</span>
          <span className="hero-amount-val">{formatCurrency(payment.amount, 'INR')}</span>
          <span className="hero-status-pill">
            <span className="dot-paid" />
            Settled Successfully
          </span>
        </div>

        {/* Receipt Body Details */}
        <div className="receipt-body-content">
          {/* Metadata Grid */}
          <div className="receipt-meta-grid">
            <div className="r-meta-item">
              <span className="r-label">Transaction Reference</span>
              <span className="r-val font-mono">{payment.transactionId || payment.id}</span>
            </div>
            <div className="r-meta-item">
              <span className="r-label">Settlement Date</span>
              <span className="r-val">{formatDate(payment.createdAt)}</span>
            </div>
            <div className="r-meta-item">
              <span className="r-label">Applied Invoice</span>
              <span className="r-val font-mono">INV-{payment.invoiceId || payment.invoiceNumber}</span>
            </div>
            <div className="r-meta-item">
              <span className="r-label">Payment Method</span>
              <span className="r-val">System</span>
            </div>
            <div className="r-meta-item">
              <span className="r-label">Status</span>
              <span className="r-val font-mono">{payment.status}</span>
            </div>
          </div>

          {/* Customer & Account Details */}
          <div className="receipt-account-card">
            <div className="r-acc-header">
              <Building2 size={16} className="text-primary" />
              <span>Remittance Payer Account</span>
            </div>
            <div className="r-acc-body">
              <p><strong>Payer Contact:</strong> {user?.name || 'Customer'} ({user?.email})</p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="receipt-modal-footer">
          <button type="button" className="receipt-btn-sec" onClick={handlePrint}>
            <Printer size={15} />
            <span>Print Receipt</span>
          </button>
          <button type="button" className="receipt-btn-primary" onClick={onClose}>
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
}
