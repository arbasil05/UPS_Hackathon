import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  Building2,
  FileText,
  ArrowUpDown,
  Calendar
} from 'lucide-react';
import { customerPaymentHistory, customerPaymentSummary } from '../data/mockCustomerPayments';
import PaymentReceiptModal from './PaymentReceiptModal';
import './PaymentHistoryView.css';

export default function PaymentHistoryView({ onMakePaymentClick }) {
  const [history, setHistory] = useState(customerPaymentHistory);
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val || 0);
  };

  const handleOpenReceipt = (pmt) => {
    setSelectedPayment(pmt);
    setIsReceiptOpen(true);
  };

  const filteredHistory = useMemo(() => {
    return history.filter(p => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        p.id.toLowerCase().includes(q) ||
        p.invoiceNumber.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.authCode.toLowerCase().includes(q);

      const matchesMethod = methodFilter === 'ALL' || p.method.includes(methodFilter);
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;

      return matchesSearch && matchesMethod && matchesStatus;
    });
  }, [history, searchQuery, methodFilter, statusFilter]);

  return (
    <div className="payment-history-container">
      {/* Contextual Toolbar Card */}
      <div className="history-header-card">
        <div className="history-title-row">
          <div>
            <h2 className="history-title">Payment Settlement History</h2>
            <p className="history-subtitle">Immutable records of electronic clearing house settlements, card transactions, and receipts</p>
          </div>

          <button
            type="button"
            className="btn-quick-pay"
            onClick={onMakePaymentClick}
          >
            <CreditCard size={15} />
            <span>Make a Payment</span>
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="history-filters-bar">
          <div className="h-search-wrapper">
            <Search size={15} className="h-search-icon" />
            <input
              type="text"
              placeholder="Search transaction ID, invoice #, auth code, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-search-input"
            />
          </div>

          <div className="h-filters-group">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="h-select"
              aria-label="Filter by Method"
            >
              <option value="ALL">All Payment Methods</option>
              <option value="ACH">ACH Direct Debit</option>
              <option value="Card">Corporate Card</option>
              <option value="Wire">Bank Wire</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-select"
              aria-label="Filter by Status"
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPLETED">Settled / Completed</option>
              <option value="PROCESSING">Processing</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="history-kpi-grid">
        <div className="h-kpi-card">
          <div className="h-kpi-header">
            <span className="h-kpi-label">Settled YTD</span>
            <DollarSign size={16} className="text-primary" />
          </div>
          <span className="h-kpi-val">{formatCurrency(customerPaymentSummary.totalPaidYTD)}</span>
          <span className="h-kpi-sub">Across 9 cleared statements</span>
        </div>

        <div className="h-kpi-card">
          <div className="h-kpi-header">
            <span className="h-kpi-label">Last Cleared Payment</span>
            <CheckCircle2 size={16} className="text-success" />
          </div>
          <span className="h-kpi-val">{formatCurrency(customerPaymentSummary.lastPaymentAmount)}</span>
          <span className="h-kpi-sub">Settled on {customerPaymentSummary.lastPaymentDate}</span>
        </div>

        <div className="h-kpi-card">
          <div className="h-kpi-header">
            <span className="h-kpi-label">Scheduled Auto-Debit</span>
            <Clock size={16} className="text-warning" />
          </div>
          <span className="h-kpi-val">{formatCurrency(customerPaymentSummary.scheduledAutoDebit)}</span>
          <span className="h-kpi-sub">Scheduled for {customerPaymentSummary.scheduledDate}</span>
        </div>

        <div className="h-kpi-card">
          <div className="h-kpi-header">
            <span className="h-kpi-label">Available Credit Limit</span>
            <ShieldCheck size={16} className="text-primary" />
          </div>
          <span className="h-kpi-val">{formatCurrency(customerPaymentSummary.availableCredit)}</span>
          <span className="h-kpi-sub">Of {formatCurrency(customerPaymentSummary.creditLimit)} limit</span>
        </div>
      </div>

      {/* Payment History Table Card */}
      <div className="history-table-card">
        {filteredHistory.length === 0 ? (
          <div className="h-empty-state">
            <CreditCard size={42} className="empty-icon" />
            <h3>No Settlement Records Found</h3>
            <p>No transactions match your search or filter parameters.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table (≥768px) */}
            <div className="table-responsive desktop-history-table">
              <table className="history-table" aria-label="Customer Payment History Table">
                <thead>
                  <tr>
                    <th>Transaction Ref</th>
                    <th>Invoice Statement</th>
                    <th>Settlement Date</th>
                    <th>Funding Method</th>
                    <th className="text-right">Amount (USD)</th>
                    <th>Status</th>
                    <th className="text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((pmt) => (
                    <tr
                      key={pmt.id}
                      className="history-row"
                      onClick={() => handleOpenReceipt(pmt)}
                    >
                      <td>
                        <span className="h-mono-id">{pmt.id}</span>
                      </td>
                      <td>
                        <div className="h-inv-meta">
                          <span className="h-inv-code">{pmt.invoiceNumber}</span>
                          <span className="h-inv-desc">{pmt.description}</span>
                        </div>
                      </td>
                      <td>
                        <span className="h-date">{pmt.paymentDate}</span>
                      </td>
                      <td>
                        <span className="h-method-text">{pmt.method}</span>
                      </td>
                      <td className="text-right">
                        <span className="h-amount-bold">+{formatCurrency(pmt.amount)}</span>
                      </td>
                      <td>
                        <span className="status-pill pill-settled">
                          <span className="badge-dot dot-paid" />
                          Settled
                        </span>
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn-receipt-action"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenReceipt(pmt);
                          }}
                          title="View electronic receipt"
                        >
                          <FileText size={14} />
                          <span>Receipt</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked History Cards (<768px) */}
            <div className="mobile-history-list">
              {filteredHistory.map((pmt) => (
                <div
                  key={pmt.id}
                  className="mobile-history-card"
                  onClick={() => handleOpenReceipt(pmt)}
                >
                  <div className="m-h-top">
                    <div>
                      <span className="h-mono-id">{pmt.id}</span>
                      <h4 className="m-h-inv">{pmt.invoiceNumber}</h4>
                    </div>
                    <div className="m-h-amt-col">
                      <span className="h-amount-bold">+{formatCurrency(pmt.amount)}</span>
                      <span className="status-pill pill-settled text-xs">Settled</span>
                    </div>
                  </div>

                  <p className="m-h-desc">{pmt.description}</p>

                  <div className="m-h-meta-row">
                    <span>Date: {pmt.paymentDate}</span>
                    <span>Method: {pmt.method.split('(')[0]}</span>
                  </div>

                  <button
                    type="button"
                    className="btn-receipt-action w-full justify-center"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenReceipt(pmt);
                    }}
                  >
                    <FileText size={14} />
                    <span>View Settlement Receipt</span>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Payment Receipt Modal */}
      <PaymentReceiptModal
        payment={selectedPayment}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
    </div>
  );
}
