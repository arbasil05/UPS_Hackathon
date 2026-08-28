import React, { useState } from 'react';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Building2,
  Lock,
  ArrowRight,
  Plus,
  AlertCircle,
  FileText,
  Calendar,
  Clock,
  Zap,
  Info
} from 'lucide-react';
import { savedPaymentMethods, customerPaymentSummary } from '../data/mockCustomerPayments';
import { initialInvoices, customerProfile } from '../data/mockInvoices';
import PaymentReceiptModal from './PaymentReceiptModal';
import './MakePaymentView.css';

export default function MakePaymentView({ preSelectedInvoiceId, onPaymentComplete }) {
  // Get all unpaid / pending / overdue invoices
  const unpaidInvoices = initialInvoices.filter(inv => inv.status !== 'PAID');

  // Selected Invoices State
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState(() => {
    if (preSelectedInvoiceId) return [preSelectedInvoiceId];
    return unpaidInvoices.slice(0, 2).map(inv => inv.id);
  });

  const [paymentMode, setPaymentMode] = useState('selected'); // 'selected', 'full', 'custom'
  const [customAmount, setCustomAmount] = useState('1000.00');

  // Payment Method State
  const [selectedMethodId, setSelectedMethodId] = useState(savedPaymentMethods[0].id);
  const [isAddingNewMethod, setIsAddingNewMethod] = useState(false);

  // New Method Form
  const [newMethodType, setNewMethodType] = useState('ACH');
  const [newBankName, setNewBankName] = useState('');
  const [newAccountNum, setNewAccountNum] = useState('');
  const [newRoutingNum, setNewRoutingNum] = useState('');

  // Processing & Receipt States
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedPayment, setCompletedPayment] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val || 0);
  };

  // Toggle invoice checkbox
  const handleToggleInvoice = (invId) => {
    setSelectedInvoiceIds(prev =>
      prev.includes(invId) ? prev.filter(id => id !== invId) : [...prev, invId]
    );
  };

  // Calculate settlement amount
  const calculateSubtotal = () => {
    if (paymentMode === 'full') return customerPaymentSummary.outstandingBalance;
    if (paymentMode === 'custom') return parseFloat(customAmount) || 0;

    return unpaidInvoices
      .filter(inv => selectedInvoiceIds.includes(inv.id))
      .reduce((sum, inv) => sum + inv.amount, 0);
  };

  const selectedMethod = savedPaymentMethods.find(m => m.id === selectedMethodId) || savedPaymentMethods[0];
  const isCard = selectedMethod.type.includes('Card');
  const processingFee = isCard ? calculateSubtotal() * 0.025 : 0.00;
  const totalCharge = calculateSubtotal() + processingFee;

  const handleAuthorizePayment = (e) => {
    e.preventDefault();
    if (totalCharge <= 0) return;

    setIsProcessing(true);

    // Simulate gateway roundtrip
    setTimeout(() => {
      const receipt = {
        id: `TXN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        receiptNumber: `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        invoiceNumber: selectedInvoiceIds.length === 1 ? selectedInvoiceIds[0] : `${selectedInvoiceIds.length} Statements Combined`,
        paymentDate: new Date().toISOString().split('T')[0],
        amount: totalCharge,
        method: `${selectedMethod.type} (${selectedMethod.name})`,
        status: 'COMPLETED',
        authCode: `AUTH-${Math.floor(100000 + Math.random() * 900000)}-OK`,
        clearingTrace: `TRC-UPS-${Math.floor(100000000 + Math.random() * 900000000)}`
      };

      setIsProcessing(false);
      setCompletedPayment(receipt);
      setIsReceiptOpen(true);

      if (onPaymentComplete) {
        onPaymentComplete(selectedInvoiceIds, totalCharge);
      }
    }, 1200);
  };

  return (
    <div className="make-payment-container">
      {/* Contextual Header */}
      <div className="make-payment-header-card">
        <div>
          <h2 className="mp-title">Make an Enterprise Payment</h2>
          <p className="mp-subtitle">Authorize electronic clearing via verified ACH Direct Debit, Corporate Card, or Fedwire</p>
        </div>

        <div className="mp-balance-badge">
          <span className="mp-bal-label">Outstanding Balance Due</span>
          <span className="mp-bal-val">{formatCurrency(customerPaymentSummary.outstandingBalance)}</span>
        </div>
      </div>

      <form onSubmit={handleAuthorizePayment} className="make-payment-grid">
        {/* Left Column: Select Statements & Method */}
        <div className="mp-left-col">
          {/* 1. Invoices / Amount Selection */}
          <div className="mp-card">
            <div className="mp-card-header">
              <div className="step-badge">1</div>
              <div>
                <h3 className="mp-card-title">Select Invoices to Settle</h3>
                <p className="mp-card-sub">Choose specific pending statements or pay full balance</p>
              </div>
            </div>

            <div className="mp-mode-tabs">
              <button
                type="button"
                className={`mp-mode-tab ${paymentMode === 'selected' ? 'active' : ''}`}
                onClick={() => setPaymentMode('selected')}
              >
                Select Invoices ({selectedInvoiceIds.length})
              </button>
              <button
                type="button"
                className={`mp-mode-tab ${paymentMode === 'full' ? 'active' : ''}`}
                onClick={() => setPaymentMode('full')}
              >
                Pay Full Balance ({formatCurrency(customerPaymentSummary.outstandingBalance)})
              </button>
              <button
                type="button"
                className={`mp-mode-tab ${paymentMode === 'custom' ? 'active' : ''}`}
                onClick={() => setPaymentMode('custom')}
              >
                Custom Amount
              </button>
            </div>

            {paymentMode === 'selected' && (
              <div className="unpaid-invoices-list">
                {unpaidInvoices.map((inv) => {
                  const isChecked = selectedInvoiceIds.includes(inv.id);
                  return (
                    <label key={inv.id} className={`inv-select-row ${isChecked ? 'row-selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleInvoice(inv.id)}
                        className="inv-checkbox"
                      />
                      <div className="inv-meta-left">
                        <span className="inv-code-bold">{inv.invoiceNumber}</span>
                        <span className="inv-desc-sub">{inv.description}</span>
                        <span className="inv-date-sub">Due: <strong className={inv.status === 'OVERDUE' ? 'text-overdue' : ''}>{inv.dueDate}</strong></span>
                      </div>
                      <div className="inv-amt-right">
                        <span className="inv-amt-bold">{formatCurrency(inv.amount)}</span>
                        <span className={`status-pill pill-${inv.status.toLowerCase()}`}>{inv.status}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            {paymentMode === 'custom' && (
              <div className="custom-amt-box">
                <label className="field-label">Enter Custom Payment Amount (USD)</label>
                <div className="custom-input-wrapper">
                  <DollarSign size={18} className="custom-dollar-icon" />
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="custom-amt-input"
                    required
                  />
                </div>
                <span className="custom-hint">Payment will be credited towards oldest outstanding statements first.</span>
              </div>
            )}
          </div>

          {/* 2. Select Payment Method */}
          <div className="mp-card">
            <div className="mp-card-header">
              <div className="step-badge">2</div>
              <div>
                <h3 className="mp-card-title">Select Settlement Method</h3>
                <p className="mp-card-sub">Choose a verified corporate funding source</p>
              </div>
            </div>

            <div className="methods-list">
              {savedPaymentMethods.map((method) => {
                const isSelected = selectedMethodId === method.id;
                return (
                  <label key={method.id} className={`method-select-card ${isSelected ? 'method-selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={isSelected}
                      onChange={() => setSelectedMethodId(method.id)}
                      className="method-radio"
                    />
                    <div className="method-icon-circle">
                      <CreditCard size={18} />
                    </div>
                    <div className="method-info">
                      <div className="method-name-row">
                        <span className="method-name">{method.name}</span>
                        {method.isDefault && <span className="default-badge">Default</span>}
                      </div>
                      <span className="method-sub">
                        {method.type} •••• {method.accountEnding} ({method.status})
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Summary & Authorization */}
        <div className="mp-right-col">
          <div className="mp-summary-card">
            <h3 className="summary-title">Settlement Summary</h3>

            <div className="summary-breakdown">
              <div className="sum-row">
                <span>Invoices Total:</span>
                <span>{formatCurrency(calculateSubtotal())}</span>
              </div>
              <div className="sum-row">
                <span className="flex items-center gap-1">
                  ACH / Clearing Fee:
                  {isCard && <span className="text-xs text-muted">(2.5% card fee)</span>}
                </span>
                <span>{processingFee === 0 ? 'FREE ($0.00)' : formatCurrency(processingFee)}</span>
              </div>
              <div className="sum-row sum-total">
                <span>Total Charge:</span>
                <span className="total-val-highlight">{formatCurrency(totalCharge)}</span>
              </div>
            </div>

            {/* Payer Account Info */}
            <div className="summary-payer-box">
              <div className="payer-row">
                <Building2 size={15} className="text-primary" />
                <span><strong>Account:</strong> {customerProfile.companyName}</span>
              </div>
              <div className="payer-row">
                <ShieldCheck size={15} className="text-success" />
                <span><strong>Method:</strong> {selectedMethod.name}</span>
              </div>
            </div>

            {/* Security Guarantee */}
            <div className="security-notice-box">
              <Lock size={14} className="text-muted flex-shrink-0" />
              <p>
                256-bit encrypted SSL clearing. NACHA Automated Clearing House compliant. Funds debit within 24 hours.
              </p>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              className="btn-pay-now"
              disabled={isProcessing || totalCharge <= 0}
            >
              {isProcessing ? (
                <>
                  <div className="spinner-border" />
                  <span>Authorizing Settlement...</span>
                </>
              ) : (
                <>
                  <Lock size={16} />
                  <span>Authorize Payment of {formatCurrency(totalCharge)}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Payment Success Receipt Modal */}
      <PaymentReceiptModal
        payment={completedPayment}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
    </div>
  );
}
