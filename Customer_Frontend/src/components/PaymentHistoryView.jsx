import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Search,
  FileText
} from 'lucide-react';
import { paymentClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import PaymentReceiptModal from './PaymentReceiptModal';
import './PaymentHistoryView.css';

export default function PaymentHistoryView({ onMakePaymentClick }) {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  React.useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await paymentClient.get('/payments');
        if (response.success) {
          setHistory(response.payments || response.data || []);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const handleOpenReceipt = (pmt) => {
    setSelectedPayment(pmt);
    setIsReceiptOpen(true);
  };

  const filteredHistory = useMemo(() => {
    return history.filter(p => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        (p.transactionId && p.transactionId.toLowerCase().includes(q)) ||
        (p.invoiceId && p.invoiceId.toString().includes(q));

      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;

      return matchesSearch && matchesStatus;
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
              placeholder="Search transaction ID or invoice #..."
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
              <option value="SUCCESS">Settled / Completed</option>
              <option value="PROCESSING">Processing</option>
            </select>
          </div>
        </div>
      </div>

      {/* Payment History Table Card */}
      <div className="history-table-card">
        {isLoading ? (
           <div className="h-empty-state">
             <h3>Loading payment history...</h3>
           </div>
        ) : error ? (
           <div className="h-empty-state" style={{ color: 'var(--danger-color)' }}>
             <h3>Error Loading Payments</h3>
             <p>{error}</p>
           </div>
        ) : filteredHistory.length === 0 ? (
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
                    <th className="text-right">Amount</th>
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
                        <span className="h-mono-id">{pmt.transactionId}</span>
                      </td>
                      <td>
                        <div className="h-inv-meta">
                          <span className="h-inv-code">INV-{pmt.invoiceId}</span>
                        </div>
                      </td>
                      <td>
                        <span className="h-date">{formatDate(pmt.createdAt)}</span>
                      </td>
                      <td>
                        <span className="h-method-text">System</span>
                      </td>
                      <td className="text-right">
                        <span className="h-amount-bold">+{formatCurrency(pmt.amount, 'INR')}</span>
                      </td>
                      <td>
                        <span className={`status-pill ${pmt.status === 'SUCCESS' ? 'pill-settled' : 'pill-processing'}`}>
                          <span className={`badge-dot ${pmt.status === 'SUCCESS' ? 'dot-paid' : 'dot-pending'}`} />
                          {pmt.status}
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
                      <span className="h-mono-id">{pmt.transactionId}</span>
                      <h4 className="m-h-inv">INV-{pmt.invoiceId}</h4>
                    </div>
                    <div className="m-h-amt-col">
                      <span className="h-amount-bold">+{formatCurrency(pmt.amount, 'INR')}</span>
                      <span className={`status-pill ${pmt.status === 'SUCCESS' ? 'pill-settled' : 'pill-processing'} text-xs`}>{pmt.status}</span>
                    </div>
                  </div>

                  <div className="m-h-meta-row">
                    <span>Date: {formatDate(pmt.createdAt)}</span>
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
