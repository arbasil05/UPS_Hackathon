import React, { useState, useEffect, useRef } from 'react';
import {
  CreditCard, Lock, ArrowRight, Building2, CheckCircle2,
  AlertTriangle, Clock, Smartphone, Landmark, RefreshCcw, ReceiptText, History, Search
} from 'lucide-react';
import { billingClient, paymentClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import './MakePaymentView.css';

// ─── Payment Method Config ─────────────────────────────────────────────────────
const PAYMENT_METHODS = [
  {
    id: 'UPI',
    name: 'UPI',
    sub: 'Pay via any UPI app (GPay, PhonePe, Paytm)',
    Icon: Smartphone,
    isDefault: true
  },
  {
    id: 'CARD',
    name: 'Credit / Debit Card',
    sub: 'Visa, Mastercard, Rupay',
    Icon: CreditCard,
    isDefault: false
  },
  {
    id: 'NET_BANKING',
    name: 'Net Banking',
    sub: 'All major banks supported',
    Icon: Landmark,
    isDefault: false
  },
];

// ─── Flow steps ────────────────────────────────────────────────────────────────
// INVOICE_SELECT → METHOD_SELECT → REVIEW → PROCESSING → SUCCESS | FAILED
const STEP = {
  INVOICE_SELECT: 'INVOICE_SELECT',
  METHOD_SELECT:  'METHOD_SELECT',
  REVIEW:         'REVIEW',
  PROCESSING:     'PROCESSING',
  SUCCESS:        'SUCCESS',
  FAILED:         'FAILED',
};

const MAX_POLL_ATTEMPTS = 20;   // 20 × 2s = 40s max
const POLL_INTERVAL_MS  = 2000;

export default function MakePaymentView({ preSelectedInvoiceId, onPaymentComplete }) {
  const { user } = useAuth();

  // ── State ───────────────────────────────────────────────────────────────────
  const [step, setStep] = useState(STEP.INVOICE_SELECT);
  const [unpaidInvoices,   setUnpaidInvoices]   = useState([]);
  const [searchQuery,      setSearchQuery]      = useState('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(preSelectedInvoiceId ? Number(preSelectedInvoiceId) : null);
  const [selectedMethod,   setSelectedMethod]   = useState('UPI');
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(true);
  const [invoiceError,     setInvoiceError]     = useState(null);
  const [paymentResult,    setPaymentResult]    = useState(null); // { status, transactionId, invoiceId }
  const [paymentError,     setPaymentError]     = useState(null);

  // ── Polling ref – survives renders, gets cleared on unmount ─────────────────
  const pollRef = useRef(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // ── Fetch all payable invoices (PENDING + OVERDUE, all pages) ───────────────
  useEffect(() => {
    const fetchAllPayable = async () => {
      setIsLoadingInvoices(true);
      setInvoiceError(null);
      try {
        const allPayable = [];
        for (const status of ['PENDING', 'OVERDUE']) {
          let page = 1, totalPages = 1;
          while (page <= totalPages) {
            const res = await billingClient.get(`/invoices?status=${status}&page=${page}&limit=50`);
            if (!res.success) throw new Error(res.message || `Failed to fetch ${status} invoices`);
            allPayable.push(...(res.data || []));
            totalPages = res.pagination?.totalPages || 1;
            page++;
          }
        }
        // OVERDUE first, then PENDING; within each group by due date asc
        allPayable.sort((a, b) => {
          if (a.status !== b.status) return a.status === 'OVERDUE' ? -1 : 1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        });
        if (!isMounted.current) return;
        setUnpaidInvoices(allPayable);

        if (preSelectedInvoiceId) {
          setSelectedInvoiceId(Number(preSelectedInvoiceId));
        } else if (allPayable.length > 0) {
          setSelectedInvoiceId(allPayable[0].id);
        }
      } catch (err) {
        if (isMounted.current) setInvoiceError(err.message || 'Failed to load payable invoices.');
      } finally {
        if (isMounted.current) setIsLoadingInvoices(false);
      }
    };
    fetchAllPayable();
  }, [preSelectedInvoiceId]);

  const filteredInvoices = unpaidInvoices.filter(inv => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return inv.invoiceNumber?.toLowerCase().includes(q) || `INV-${inv.id}`.toLowerCase().includes(q);
  });

  const selectedInvoice = unpaidInvoices.find(inv => inv.id === selectedInvoiceId);
  const amountDue = selectedInvoice ? parseFloat(selectedInvoice.totalAmount || 0) : 0;
  const selectedMethodInfo = PAYMENT_METHODS.find(m => m.id === selectedMethod);

  // ── Payment submission ──────────────────────────────────────────────────────
  const handleConfirmPay = async () => {
    if (!selectedInvoiceId || !selectedInvoice) return;
    setPaymentError(null);
    setStep(STEP.PROCESSING);

    try {
      // 1. POST /invoices/:id/pay — returns 202 with { success, invoiceId, status: 'PROCESSING' }
      const res = await billingClient.post(`/invoices/${selectedInvoiceId}/pay`, {});
      if (!res.success) throw new Error(res.message || 'Payment initiation failed');

      // 2. Poll GET /invoices/:id for status change to PAID
      //    Also check payment service for final transactionId once PAID
      let attempts = 0;
      if (pollRef.current) clearInterval(pollRef.current);

      pollRef.current = setInterval(async () => {
        if (!isMounted.current) {
          clearInterval(pollRef.current);
          return;
        }
        attempts++;

        try {
          const invoiceCheck = await billingClient.get(`/invoices/${selectedInvoiceId}`);

          if (!isMounted.current) return;

          if (invoiceCheck.success && invoiceCheck.data?.status === 'PAID') {
            // Invoice is confirmed PAID — stop polling
            clearInterval(pollRef.current);
            pollRef.current = null;

            // Try to fetch the matching payment record for transactionId
            let transactionId = null;
            try {
              const paymentsRes = await paymentClient.get(
                `/payments?search=${selectedInvoiceId}&status=SUCCESS`
              );
              const match = paymentsRes?.payments?.find(
                p => p.invoiceId === selectedInvoiceId && p.status === 'SUCCESS'
              );
              transactionId = match?.transactionId || null;
            } catch (_) {
              // transactionId is cosmetic — don't block success on this
            }

            setPaymentResult({
              status: 'SUCCESS',
              invoiceId: selectedInvoiceId,
              transactionId,
            });
            setStep(STEP.SUCCESS);
            return;
          }

          // Check for FAILED payment via payment service
          try {
            const paymentsRes = await paymentClient.get(
              `/payments?search=${selectedInvoiceId}&status=FAILED`
            );
            const failedMatch = paymentsRes?.payments?.find(
              p => p.invoiceId === selectedInvoiceId && p.status === 'FAILED'
            );
            if (failedMatch) {
              clearInterval(pollRef.current);
              pollRef.current = null;
              setPaymentError('Your payment was declined by the payment gateway. Please try again.');
              setStep(STEP.FAILED);
              return;
            }
          } catch (_) {
            // Payment service check is secondary — keep polling
          }

          // Max attempts reached — timeout
          if (attempts >= MAX_POLL_ATTEMPTS) {
            clearInterval(pollRef.current);
            pollRef.current = null;
            setPaymentError('Payment is being processed. Please check Payment History to confirm.');
            setStep(STEP.FAILED);
          }
        } catch (pollErr) {
          clearInterval(pollRef.current);
          pollRef.current = null;
          if (isMounted.current) {
            setPaymentError('Connection error while checking payment status. Check Payment History.');
            setStep(STEP.FAILED);
          }
        }
      }, POLL_INTERVAL_MS);

    } catch (err) {
      if (isMounted.current) {
        setPaymentError(err.message || 'Payment initiation failed. Please try again.');
        setStep(STEP.FAILED);
      }
    }
  };

  const handleRetry = () => {
    setPaymentError(null);
    setPaymentResult(null);
    setStep(STEP.INVOICE_SELECT);
  };

  // ─── Render helpers ──────────────────────────────────────────────────────────
  const StatusPill = ({ status }) => {
    const isOverdue = status === 'OVERDUE';
    return (
      <span style={{
        fontSize: '0.7rem', fontWeight: '600',
        padding: '0.15rem 0.5rem', borderRadius: '999px',
        background: isOverdue ? 'var(--danger-bg)' : 'var(--warning-bg)',
        color: isOverdue ? 'var(--danger-color)' : 'var(--warning-color)',
        border: `1px solid ${isOverdue ? 'var(--danger-border)' : 'var(--warning-border)'}`,
        display: 'inline-flex', alignItems: 'center', gap: '0.25rem'
      }}>
        {isOverdue ? <AlertTriangle size={10} /> : <Clock size={10} />}
        {status}
      </span>
    );
  };

  // ─── LOADING ─────────────────────────────────────────────────────────────────
  if (isLoadingInvoices) {
    return (
      <div className="make-payment-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '40vh' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Loading payable invoices...</p>
      </div>
    );
  }

  // ─── SUCCESS ─────────────────────────────────────────────────────────────────
  if (step === STEP.SUCCESS) {
    return (
      <div className="make-payment-container">
        <div className="make-payment-header-card">
          <div>
            <h2 className="mp-title">Payment Confirmed</h2>
            <p className="mp-subtitle">Your payment has been successfully processed</p>
          </div>
        </div>
        <div className="mp-card" style={{ maxWidth: '560px', margin: '0 auto', textAlign: 'center', gap: '1.5rem', padding: '2.5rem' }}>
          <CheckCircle2 size={64} style={{ color: 'var(--success-color)', display: 'block', margin: '0 auto' }} />
          <div>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Payment Successful!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Your payment of <strong>{formatCurrency(amountDue, 'INR')}</strong> for invoice{' '}
              <strong>{selectedInvoice?.invoiceNumber}</strong> has been settled.
            </p>
          </div>
          {paymentResult?.transactionId && (
            <div style={{
              background: 'var(--surface-elevated)', border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem',
              fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'left'
            }}>
              <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Transaction ID:</span>
              <span style={{ fontFamily: 'monospace', marginLeft: '0.5rem', color: 'var(--text-primary)' }}>
                {paymentResult.transactionId}
              </span>
            </div>
          )}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn-pay-now"
              style={{ width: 'auto', padding: '0 1.25rem', gap: '0.5rem', background: 'var(--surface-elevated)', color: 'var(--text-primary)', boxShadow: 'none', border: '1px solid var(--border-color)' }}
              onClick={handleRetry}
            >
              <ReceiptText size={15} />
              Pay Another Invoice
            </button>
            <button
              type="button"
              className="btn-pay-now"
              style={{ width: 'auto', padding: '0 1.25rem', gap: '0.5rem' }}
              onClick={() => onPaymentComplete && onPaymentComplete('payment-history')}
            >
              <History size={15} />
              View Payment History
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── FAILED ───────────────────────────────────────────────────────────────────
  if (step === STEP.FAILED) {
    return (
      <div className="make-payment-container">
        <div className="make-payment-header-card">
          <div>
            <h2 className="mp-title">Payment Unsuccessful</h2>
            <p className="mp-subtitle">Your payment could not be completed</p>
          </div>
        </div>
        <div className="mp-card" style={{ maxWidth: '560px', margin: '0 auto', textAlign: 'center', gap: '1.5rem', padding: '2.5rem' }}>
          <AlertTriangle size={64} style={{ color: 'var(--danger-color)', display: 'block', margin: '0 auto' }} />
          <div>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Payment Failed</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{paymentError}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn-pay-now"
              style={{ width: 'auto', padding: '0 1.25rem', gap: '0.5rem' }}
              onClick={handleRetry}
            >
              <RefreshCcw size={15} />
              Try Again
            </button>
            <button
              type="button"
              className="btn-pay-now"
              style={{ width: 'auto', padding: '0 1.25rem', gap: '0.5rem', background: 'var(--surface-elevated)', color: 'var(--text-primary)', boxShadow: 'none', border: '1px solid var(--border-color)' }}
              onClick={() => onPaymentComplete && onPaymentComplete('payment-history')}
            >
              <History size={15} />
              Check Payment History
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── PROCESSING ───────────────────────────────────────────────────────────────
  if (step === STEP.PROCESSING) {
    return (
      <div className="make-payment-container">
        <div className="make-payment-header-card">
          <div>
            <h2 className="mp-title">Processing Payment</h2>
            <p className="mp-subtitle">Please wait while your payment is being authorized</p>
          </div>
        </div>
        <div className="mp-card" style={{ maxWidth: '560px', margin: '0 auto', textAlign: 'center', gap: '2rem', padding: '2.5rem' }}>
          <div className="spinner-border" style={{ width: '56px', height: '56px', borderWidth: '4px', margin: '0 auto', borderColor: 'rgba(59,130,246,0.2)', borderTopColor: 'var(--primary-color)', animation: 'spin 0.8s linear infinite' }} />
          <div>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Authorizing {formatCurrency(amountDue, 'INR')}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Your payment via <strong>{selectedMethodInfo?.name}</strong> is being processed by our payment gateway.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.75rem' }}>
              This may take up to 30 seconds. Do not close or reload this page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ─── REVIEW ────────────────────────────────────────────────────────────────────
  if (step === STEP.REVIEW) {
    return (
      <div className="make-payment-container">
        <div className="make-payment-header-card">
          <div>
            <h2 className="mp-title">Review & Confirm</h2>
            <p className="mp-subtitle">Verify the payment details before authorizing</p>
          </div>
        </div>

        <div className="make-payment-grid">
          <div className="mp-left-col">
            <div className="mp-card">
              <div className="mp-card-header">
                <div className="step-badge">3</div>
                <div>
                  <h3 className="mp-card-title">Payment Summary</h3>
                  <p className="mp-card-sub">Please review before confirming</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {/* Invoice row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'var(--surface-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Invoice</span>
                    <span style={{ fontFamily: 'monospace', fontWeight: '700', color: 'var(--text-primary)' }}>{selectedInvoice?.invoiceNumber}</span>
                    <StatusPill status={selectedInvoice?.status} />
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', display: 'block' }}>Due Date</span>
                    <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>{formatDate(selectedInvoice?.dueDate)}</span>
                  </div>
                </div>

                {/* Payment method row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--surface-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div className="method-icon-circle">
                    {selectedMethodInfo && <selectedMethodInfo.Icon size={18} />}
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', display: 'block' }}>Payment Method</span>
                    <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{selectedMethodInfo?.name}</span>
                  </div>
                </div>

                {/* Payer row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--surface-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <Building2 size={18} style={{ color: 'var(--primary-color)', flexShrink: 0 }} />
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', display: 'block' }}>Authorizing As</span>
                    <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{user?.name || 'Customer'}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                style={{ background: 'none', border: 'none', color: 'var(--primary-color)', fontSize: '0.85rem', cursor: 'pointer', textAlign: 'left', padding: '0', textDecoration: 'underline' }}
                onClick={() => setStep(STEP.METHOD_SELECT)}
              >
                ← Change payment method
              </button>
            </div>
          </div>

          <div className="mp-right-col">
            <div className="mp-summary-card">
              <h3 className="summary-title">Confirm Payment</h3>
              <div className="summary-breakdown">
                <div className="sum-row">
                  <span>Invoice Amount:</span>
                  <span>{formatCurrency(selectedInvoice?.subtotal, 'INR')}</span>
                </div>
                <div className="sum-row">
                  <span>Tax (GST 18%):</span>
                  <span>{formatCurrency(selectedInvoice?.taxAmount, 'INR')}</span>
                </div>
                <div className="sum-row sum-total">
                  <span>Total Due:</span>
                  <span className="total-val-highlight">{formatCurrency(amountDue, 'INR')}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn-pay-now"
                onClick={handleConfirmPay}
              >
                <Lock size={16} />
                <span>Confirm &amp; Pay {formatCurrency(amountDue, 'INR')}</span>
                <ArrowRight size={16} />
              </button>

              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '-0.5rem' }}>
                Secured by UPS Smart Billing Gateway
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── METHOD SELECT ────────────────────────────────────────────────────────────
  if (step === STEP.METHOD_SELECT) {
    return (
      <div className="make-payment-container">
        <div className="make-payment-header-card">
          <div>
            <h2 className="mp-title">Select Payment Method</h2>
            <p className="mp-subtitle">Choose how you'd like to settle this invoice</p>
          </div>
        </div>

        <div className="make-payment-grid">
          <div className="mp-left-col">
            <div className="mp-card">
              <div className="mp-card-header">
                <div className="step-badge">2</div>
                <div>
                  <h3 className="mp-card-title">Payment Method</h3>
                  <p className="mp-card-sub">Select a payment instrument</p>
                </div>
              </div>

              <div className="methods-list">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.Icon;
                  const isSelected = selectedMethod === method.id;
                  return (
                    <label key={method.id} className={`method-select-card ${isSelected ? 'method-selected' : ''}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        className="method-radio"
                        checked={isSelected}
                        onChange={() => setSelectedMethod(method.id)}
                      />
                      <div className="method-icon-circle">
                        <Icon size={18} />
                      </div>
                      <div className="method-info">
                        <div className="method-name-row">
                          <span className="method-name">{method.name}</span>
                          {method.isDefault && <span className="default-badge">Recommended</span>}
                        </div>
                        <span className="method-sub">{method.sub}</span>
                      </div>
                    </label>
                  );
                })}
              </div>

              <button
                type="button"
                style={{ background: 'none', border: 'none', color: 'var(--primary-color)', fontSize: '0.85rem', cursor: 'pointer', textAlign: 'left', padding: '0', textDecoration: 'underline' }}
                onClick={() => setStep(STEP.INVOICE_SELECT)}
              >
                ← Back to invoice selection
              </button>
            </div>
          </div>

          <div className="mp-right-col">
            <div className="mp-summary-card">
              <h3 className="summary-title">Settlement Summary</h3>
              <div className="summary-breakdown">
                <div className="sum-row">
                  <span>Invoice:</span>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{selectedInvoice?.invoiceNumber}</span>
                </div>
                <div className="sum-row sum-total">
                  <span>Total Due:</span>
                  <span className="total-val-highlight">{formatCurrency(amountDue, 'INR')}</span>
                </div>
              </div>
              <button
                type="button"
                className="btn-pay-now"
                disabled={!selectedMethod}
                onClick={() => setStep(STEP.REVIEW)}
              >
                <span>Continue to Review</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── INVOICE SELECT (default step) ──────────────────────────────────────────
  return (
    <div className="make-payment-container">
      <div className="make-payment-header-card">
        <div>
          <h2 className="mp-title">Make a Payment</h2>
          <p className="mp-subtitle">Select an outstanding invoice to settle</p>
        </div>
      </div>

      <div className="make-payment-grid">
        <div className="mp-left-col">
          <div className="mp-card">
            <div className="mp-card-header">
              <div className="step-badge">1</div>
              <div>
                <h3 className="mp-card-title">Select Invoice to Settle</h3>
                <p className="mp-card-sub">{filteredInvoices.length} outstanding invoice{filteredInvoices.length !== 1 ? 's' : ''} found</p>
              </div>
            </div>

            <div style={{ padding: '0 1.5rem 1rem 1.5rem' }}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  placeholder="Search by invoice number..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '0.6rem 1rem 0.6rem 2.2rem', 
                    borderRadius: 'var(--radius-md)', 
                    border: '1px solid var(--border-color)', 
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }} 
                />
              </div>
            </div>

            <div className="unpaid-invoices-list">
              {invoiceError ? (
                <div style={{ padding: '1rem', color: 'var(--danger-color)', background: 'var(--danger-bg)', borderRadius: '6px' }}>
                  {invoiceError}
                </div>
              ) : unpaidInvoices.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <CheckCircle2 size={36} style={{ marginBottom: '0.75rem', color: 'var(--success-color)', display: 'block', margin: '0 auto 0.75rem' }} />
                  <p style={{ fontWeight: '600', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>No outstanding invoices to pay.</p>
                  <p style={{ fontSize: '0.85rem' }}>All your invoices are currently settled.</p>
                </div>
              ) : filteredInvoices.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <p style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>No matches found</p>
                  <p style={{ fontSize: '0.85rem' }}>Try adjusting your search query.</p>
                </div>
              ) : (
                filteredInvoices.map((inv) => {
                  const isChecked = selectedInvoiceId === inv.id;
                  const amt = inv.totalAmount;
                  return (
                    <label key={inv.id} className={`inv-select-row ${isChecked ? 'row-selected' : ''}`}>
                      <input
                        type="radio"
                        name="selectedInvoice"
                        checked={isChecked}
                        onChange={() => setSelectedInvoiceId(inv.id)}
                        className="inv-checkbox"
                      />
                      <div className="inv-meta-left">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span className="inv-code-bold">{inv.invoiceNumber || `INV-${inv.id}`}</span>
                          <StatusPill status={inv.status} />
                        </div>
                        <span className="inv-date-sub">Due: {formatDate(inv.dueDate)}</span>
                      </div>
                      <div className="inv-amt-right">
                        <span className="inv-amt-bold">{formatCurrency(amt, 'INR')}</span>
                      </div>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="mp-right-col">
          <div className="mp-summary-card">
            <h3 className="summary-title">Settlement Summary</h3>
            <div className="summary-breakdown">
              <div className="sum-row sum-total">
                <span>Total Due:</span>
                <span className="total-val-highlight">{formatCurrency(amountDue, 'INR')}</span>
              </div>
              {selectedInvoice && (
                <div className="sum-row" style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  <span>Invoice:</span>
                  <span style={{ fontFamily: 'monospace' }}>{selectedInvoice.invoiceNumber}</span>
                </div>
              )}
            </div>

            <div className="summary-payer-box">
              <div className="payer-row">
                <Building2 size={15} style={{ color: 'var(--primary-color)' }} />
                <span><strong>Paying as:</strong> {user?.name || 'Customer'}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn-pay-now"
              disabled={!selectedInvoiceId || filteredInvoices.length === 0}
              onClick={() => setStep(STEP.METHOD_SELECT)}
            >
              <span>Select Payment Method</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
