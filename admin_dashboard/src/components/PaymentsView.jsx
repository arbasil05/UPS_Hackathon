import React, { useState } from 'react';
import {
  CreditCard,
  CheckCircle,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  Building2,
  FileText
} from 'lucide-react';
import { settlementLedgerData } from '../data/mockAdminData';
import './PaymentsView.css';

export default function PaymentsView() {
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [expandedTxId, setExpandedTxId] = useState(null);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2
    }).format(val);
  };

  const toggleExpand = (id) => {
    setExpandedTxId(prev => prev === id ? null : id);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SETTLED':
        return (
          <span className="status-pill pill-settled">
            <CheckCircle size={13} />
            Settled
          </span>
        );
      case 'PENDING':
        return (
          <span className="status-pill pill-pending">
            <Clock size={13} />
            In-Transit
          </span>
        );
      case 'FAILED':
        return (
          <span className="status-pill pill-failed">
            <AlertTriangle size={13} />
            Failed
          </span>
        );
      default:
        return <span className="status-pill">{status}</span>;
    }
  };

  const filteredTransactions = settlementLedgerData.transactions.filter(s => {
    const q = search.toLowerCase().trim();
    const matchesSearch = !q ||
      s.customer.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      s.invoiceNumber.toLowerCase().includes(q) ||
      s.routingTrace.toLowerCase().includes(q);

    const matchesMethod = methodFilter === 'ALL' || s.method.includes(methodFilter);
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;

    return matchesSearch && matchesMethod && matchesStatus;
  });

  return (
    <div className="payments-ledger-container">
      {/* Contextual Toolbar Header */}
      <div className="payments-toolbar-card">
        <div className="view-title-group">
          <h2 className="view-title">Payment Settlement & Clearing Ledger</h2>
          <p className="view-subtitle">Electronic clearing house reconciliation, wire confirmations, and gateway telemetry</p>
        </div>

        <div className="payments-filters-row">
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              placeholder="Search by transaction ID, invoice, customer, or trace..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="p-search-input"
            />
          </div>

          <div className="p-select-group">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="p-select"
              aria-label="Filter by Method"
            >
              <option value="ALL">All Clearing Methods</option>
              <option value="ACH">ACH Direct Debit</option>
              <option value="SWIFT">SWIFT / Fedwire</option>
              <option value="Corporate">Corporate Card</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-select"
              aria-label="Filter by Status"
            >
              <option value="ALL">All Clearing Statuses</option>
              <option value="SETTLED">Settled</option>
              <option value="PENDING">In-Transit</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Top 4 Summary KPI Cards */}
      <div className="payments-kpi-grid">
        <div className="p-kpi-box">
          <div className="p-kpi-header">
            <span className="p-label">Total Settled Volume</span>
            <DollarSign size={16} className="text-primary" />
          </div>
          <span className="p-val">{formatCurrency(settlementLedgerData.summary.totalSettled)}</span>
          <span className="p-sub text-success">+11.4% MTD clearance velocity</span>
        </div>

        <div className="p-kpi-box">
          <div className="p-kpi-header">
            <span className="p-label">Pending In-Transit</span>
            <Clock size={16} className="text-warning" />
          </div>
          <span className="p-val">{formatCurrency(settlementLedgerData.summary.pendingSettlement)}</span>
          <span className="p-sub">Estimated 24-48h automated clearing</span>
        </div>

        <div className="p-kpi-box">
          <div className="p-kpi-header">
            <span className="p-label">Failed Clearances</span>
            <AlertTriangle size={16} className="text-danger" />
          </div>
          <span className="p-val text-danger">{settlementLedgerData.summary.failedTransactions} Exceptions</span>
          <span className="p-sub">Auto-retry queue scheduled</span>
        </div>

        <div className="p-kpi-box">
          <div className="p-kpi-header">
            <span className="p-label">Today's Collections</span>
            <TrendingUp size={16} className="text-success" />
          </div>
          <span className="p-val">{formatCurrency(settlementLedgerData.summary.todayCollections)}</span>
          <span className="p-sub">JPMorgan Treasury Gateway</span>
        </div>
      </div>

      {/* Settlement Ledger Table Card */}
      <div className="settlements-table-wrapper">
        <div className="table-responsive desktop-settlements-table">
          <table className="settlements-table" aria-label="Settlement Ledger">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Method</th>
                <th className="text-right">Amount (USD)</th>
                <th>Settlement Date</th>
                <th>Status</th>
                <th className="text-right">Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx) => {
                const isExpanded = expandedTxId === tx.id;
                return (
                  <React.Fragment key={tx.id}>
                    <tr
                      className={`settlement-row-main ${isExpanded ? 'row-expanded' : ''}`}
                      onClick={() => toggleExpand(tx.id)}
                    >
                      <td><span className="mono-badge">{tx.id}</span></td>
                      <td><span className="mono-sub">{tx.invoiceNumber}</span></td>
                      <td><strong className="cust-text">{tx.customer}</strong></td>
                      <td><span className="method-tag">{tx.method}</span></td>
                      <td className="text-right"><span className="amount-bold">+{formatCurrency(tx.amount)}</span></td>
                      <td><span className="date-text">{tx.settlementDate}</span></td>
                      <td>{getStatusBadge(tx.status)}</td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="expand-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(tx.id);
                          }}
                          aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
                        >
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </td>
                    </tr>

                    {/* Expandable Row Metadata */}
                    {isExpanded && (
                      <tr className="settlement-meta-row">
                        <td colSpan={8}>
                          <div className="meta-expansion-box">
                            <div className="meta-expansion-grid">
                              <div>
                                <span className="meta-k">Gateway Batch Ref:</span>
                                <span className="meta-v mono">{tx.gatewayBatch}</span>
                              </div>
                              <div>
                                <span className="meta-k">Routing Trace Code:</span>
                                <span className="meta-v mono">{tx.routingTrace}</span>
                              </div>
                              <div>
                                <span className="meta-k">Clearing Fee / Interchange:</span>
                                <span className="meta-v">{formatCurrency(tx.clearingFee)}</span>
                              </div>
                              <div>
                                <span className="meta-k">Timestamp (EST):</span>
                                <span className="meta-v">{tx.clearingTime}</span>
                              </div>
                            </div>
                            <div className="meta-notes-row">
                              <span className="meta-k">Gateway Clearing Log:</span>
                              <span className="meta-notes-text">{tx.notes}</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Settlements (<768px) */}
        <div className="mobile-settlements-list">
          {filteredTransactions.map((tx) => {
            const isExpanded = expandedTxId === tx.id;
            return (
              <div
                key={tx.id}
                className="mobile-settlement-card"
                onClick={() => toggleExpand(tx.id)}
              >
                <div className="m-set-top">
                  <div>
                    <span className="m-set-code">{tx.id}</span>
                    <strong className="m-set-cust">{tx.customer}</strong>
                  </div>
                  <div className="m-set-amt-col">
                    <span className="m-set-amount">+{formatCurrency(tx.amount)}</span>
                    {getStatusBadge(tx.status)}
                  </div>
                </div>

                <div className="m-set-meta">
                  <div className="m-meta-item">
                    <span className="m-meta-label">Invoice:</span>
                    <span className="m-meta-val mono">{tx.invoiceNumber}</span>
                  </div>
                  <div className="m-meta-item">
                    <span className="m-meta-label">Method:</span>
                    <span className="m-meta-val">{tx.method}</span>
                  </div>
                  <div className="m-meta-item">
                    <span className="m-meta-label">Date:</span>
                    <span className="m-meta-val">{tx.settlementDate}</span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="m-expansion-box">
                    <div>
                      <span className="meta-k">Batch:</span>
                      <span className="meta-v mono">{tx.gatewayBatch}</span>
                    </div>
                    <div>
                      <span className="meta-k">Trace:</span>
                      <span className="meta-v mono">{tx.routingTrace}</span>
                    </div>
                    <div>
                      <span className="meta-k">Clearing Fee:</span>
                      <span className="meta-v">{formatCurrency(tx.clearingFee)}</span>
                    </div>
                    <div className="pt-1">
                      <span className="meta-k">Log:</span>
                      <span className="meta-notes-text">{tx.notes}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
