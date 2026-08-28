import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';
import { paymentClient } from '../api/client';
import './InvoicesView.css';

export default function PaymentsView() {
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const formatCurrency = (val, currency = 'INR') => {
    const num = typeof val === 'string' ? parseFloat(val) : Number(val);
    if (isNaN(num) || val === null || val === undefined) return '—';
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currency || 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(num);
    } catch (e) {
      return `₹${num.toFixed(2)}`;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SUCCESS':
        return (
          <span className="status-badge badge-paid">
            <span className="badge-dot dot-paid" />
            Settled / Success
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="status-badge badge-pending">
            <span className="badge-dot dot-pending" />
            Processing
          </span>
        );
      case 'FAILED':
        return (
          <span className="status-badge badge-overdue">
            <span className="badge-dot dot-overdue" />
            Failed
          </span>
        );
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  const fetchPayments = async (page = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 10);
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const res = await paymentClient.get(`/payments?${params.toString()}`);
      if (res.success) {
        setPayments(res.payments || []);
        if (res.pagination) {
          setPagination(res.pagination);
        }
      } else {
        setError(res.message || 'Failed to load payments');
      }
    } catch (err) {
      setError(err.message || 'Error connecting to Payment Service');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments(currentPage);
  }, [currentPage, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchPayments(1);
  };

  return (
    <div className="invoices-workspace-container">
      {/* Header Toolbar */}
      <div className="invoices-toolbar-card">
        <div className="toolbar-top-row">
          <div>
            <h2 className="workspace-title">Global Payment Settlement History</h2>
            <p className="workspace-subtitle">Monitor system clearing house settlements, status events, and transaction receipts</p>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="toolbar-filters-row">
          <div className="inv-search-wrapper" style={{ maxWidth: '400px' }}>
            <Search size={15} className="inv-search-icon" />
            <input
              type="text"
              placeholder="Search by transaction ID or invoice ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="inv-search-input"
            />
          </div>

          <div className="inv-filters-group">
            <div className="inv-select-wrapper">
              <Filter size={13} className="inv-select-icon" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="inv-select"
                aria-label="Filter by Payment Status"
              >
                <option value="ALL">All Statuses</option>
                <option value="SUCCESS">Success / Settled</option>
                <option value="PROCESSING">Processing</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>

            <button type="submit" className="crm-btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}>
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Main Payments Table Card */}
      <div className="invoices-table-card">
        {isLoading ? (
          <div className="invoices-empty-state">
            <h3>Loading Payment Records...</h3>
          </div>
        ) : error ? (
          <div className="invoices-empty-state" style={{ color: 'var(--danger-color)' }}>
            <h3>Error Loading Payments</h3>
            <p>{error}</p>
          </div>
        ) : payments.length === 0 ? (
          <div className="invoices-empty-state">
            <CreditCard size={42} className="empty-icon" />
            <h3>No Settlement Records Found</h3>
            <p>No payment records match your search or filter parameters.</p>
          </div>
        ) : (
          <>
            <div className="table-responsive desktop-invoices-table">
              <table className="invoices-main-table" aria-label="Global Payments Table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Transaction Ref</th>
                    <th>Invoice ID</th>
                    <th>Customer ID</th>
                    <th className="text-right">Amount (INR)</th>
                    <th>Status</th>
                    <th>Settlement Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((pmt) => (
                    <tr key={pmt.id} className="inv-table-row">
                      <td>
                        <span className="inv-mono-id">PMT-{pmt.id}</span>
                      </td>
                      <td>
                        <span className="inv-mono-code">{pmt.transactionId}</span>
                      </td>
                      <td>
                        <span className="cust-primary-name">INV-{pmt.invoiceId}</span>
                      </td>
                      <td>
                        <span className="cust-id-tag">CUST-{pmt.customerId}</span>
                      </td>
                      <td className="text-right">
                        <span className="amount-cell-value">{formatCurrency(pmt.amount, pmt.currency || 'INR')}</span>
                      </td>
                      <td>{getStatusBadge(pmt.status)}</td>
                      <td>
                        <span className="date-text">
                          {pmt.createdAt ? new Date(pmt.createdAt).toLocaleString() : 'N/A'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="invoices-pagination">
              <span className="pagination-text">
                Showing <strong>{(currentPage - 1) * pagination.limit + 1}</strong>–<strong>{Math.min(currentPage * pagination.limit, pagination.total)}</strong> of <strong>{pagination.total}</strong> payments
              </span>

              <div className="pagination-buttons">
                <button
                  type="button"
                  className="p-btn"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={16} />
                  <span>Prev</span>
                </button>
                <span className="page-current">{currentPage} / {pagination.totalPages || 1}</span>
                <button
                  type="button"
                  className="p-btn"
                  onClick={() => setCurrentPage(p => Math.min(pagination.totalPages || 1, p + 1))}
                  disabled={currentPage >= (pagination.totalPages || 1)}
                >
                  <span>Next</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
