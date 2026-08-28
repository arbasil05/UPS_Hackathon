import React, { useState, useMemo } from 'react';
import { Eye, Edit3, Download, Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, FileQuestion } from 'lucide-react';
import './RecentInvoicesTable.css';

export default function RecentInvoicesTable({
  invoices = [],
  onViewInvoice,
  onEditInvoice,
  onDownloadPDF,
  onViewMore
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortConfig, setSortConfig] = useState({ key: 'issueDate', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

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
          <span className="status-badge badge-paid">
            <span className="badge-dot dot-paid" />
            Paid
          </span>
        );
      case 'PENDING':
        return (
          <span className="status-badge badge-pending">
            <span className="badge-dot dot-pending" />
            Pending
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="status-badge badge-overdue">
            <span className="badge-dot dot-overdue" />
            Overdue
          </span>
        );
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Filter & Sort
  const filteredInvoices = useMemo(() => {
    let result = [...invoices];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(inv => {
        const custName = inv.customer?.companyName || inv.customer?.user?.name || '';
        return inv.invoiceNumber?.toLowerCase().includes(q) ||
               custName.toLowerCase().includes(q);
      });
    }

    if (statusFilter !== 'ALL') {
      result = result.filter(inv => inv.status === statusFilter);
    }

    result.sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      if (sortConfig.key === 'amount') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }
      if (typeof aVal === 'string') {
        return sortConfig.direction === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return 0;
    });

    return result;
  }, [invoices, searchQuery, statusFilter, sortConfig]);

  const totalPages = Math.ceil(filteredInvoices.length / pageSize) || 1;
  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInvoices.slice(start, start + pageSize);
  }, [filteredInvoices, currentPage, pageSize]);

  return (
    <div className="recent-invoices-card">
      <div className="table-header-toolbar">
        <div className="toolbar-left">
          <h3 className="invoices-section-title">Recent Invoices & Transactions</h3>
          <span className="invoices-count-tag">{filteredInvoices.length} Statements Found</span>
        </div>

        <div className="toolbar-right">
          {/* Search Box */}
          <div className="search-input-wrapper">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              className="table-search-input"
              placeholder="Search invoice or customer..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Status Filter */}
          <div className="filter-select-wrapper">
            <Filter size={14} className="filter-icon" />
            <select
              className="table-status-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="ALL">All Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="OVERDUE">Overdue</option>
            </select>
          </div>
        </div>
      </div>

      {paginatedInvoices.length === 0 ? (
        <div className="empty-invoices-state">
          <FileQuestion size={40} className="empty-icon" />
          <h4 className="empty-title">No Matching Invoices</h4>
          <p className="empty-desc">No billing statements match your current search or filter query.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table (≥768px) */}
          <div className="table-responsive desktop-invoices-table">
            <table className="admin-invoices-table" aria-label="Admin Invoices Table">
              <thead>
                <tr>
                  <th scope="col">Invoice #</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Issue Date</th>
                  <th scope="col">Due Date</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedInvoices.map((inv) => (
                  <tr key={inv.id} className="table-data-row">
                    <td>
                      <span className="inv-mono-code">{inv.invoiceNumber}</span>
                    </td>
                    <td>
                      <div className="cust-cell">
                        <span className="cust-primary-name">{inv.customer?.companyName || inv.customer?.user?.name || 'Unknown'}</span>
                        <span className="cust-id-tag">CUST-{inv.customerId}</span>
                      </div>
                    </td>
                    <td>
                      <span className="date-text">{new Date(inv.issueDate).toLocaleDateString()}</span>
                    </td>
                    <td>
                      <span className={`date-text ${inv.status === 'OVERDUE' ? 'text-overdue' : ''}`}>
                        {new Date(inv.dueDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td>
                      <span className="amount-cell-value">{formatCurrency(inv.totalAmount)}</span>
                    </td>
                    <td>{getStatusBadge(inv.status)}</td>
                    <td>
                      <div className="admin-actions-group">
                        <button
                          type="button"
                          className="admin-action-btn btn-view"
                          onClick={() => onViewInvoice(inv)}
                          title={`View ${inv.invoiceNumber}`}
                        >
                          <Eye size={15} />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          className="admin-action-btn btn-edit"
                          onClick={() => onEditInvoice(inv)}
                          title={`Edit ${inv.invoiceNumber}`}
                        >
                          <Edit3 size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="admin-action-btn btn-download"
                          onClick={() => onDownloadPDF(inv)}
                          title={`Download PDF for ${inv.invoiceNumber}`}
                        >
                          <Download size={14} />
                          <span>PDF</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards (<768px) */}
          <div className="mobile-invoices-cards-list">
            {paginatedInvoices.map((inv) => (
              <div key={inv.id} className="mobile-admin-inv-card">
                <div className="card-top-row">
                  <div className="card-left-ident">
                    <span className="mobile-inv-code">{inv.invoiceNumber}</span>
                    <span className="mobile-cust-name">{inv.customer?.companyName || inv.customer?.user?.name || 'Unknown'}</span>
                  </div>
                  <div className="card-right-status">
                    <span className="mobile-amount-highlight">{formatCurrency(inv.totalAmount)}</span>
                    {getStatusBadge(inv.status)}
                  </div>
                </div>

                <div className="card-bottom-row">
                  <div className="card-meta-dates">
                    <span className="due-info">Due: <strong className={inv.status === 'OVERDUE' ? 'text-overdue' : ''}>{new Date(inv.dueDate).toLocaleDateString()}</strong></span>
                    <span className="issue-info">Issued: {new Date(inv.issueDate).toLocaleDateString()}</span>
                  </div>

                  <div className="mobile-btn-actions">
                    <button
                      type="button"
                      className="m-btn btn-view"
                      onClick={() => onViewInvoice(inv)}
                    >
                      <Eye size={14} />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      className="m-btn btn-edit"
                      onClick={() => onEditInvoice(inv)}
                    >
                      <Edit3 size={14} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="m-btn btn-pdf"
                      onClick={() => onDownloadPDF(inv)}
                    >
                      <Download size={14} />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Table Pagination / View More */}
          <div className="table-pagination-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="pagination-page-indicator">
              Showing {filteredInvoices.length} recent invoices
            </span>

            {onViewMore && (
              <button
                type="button"
                className="p-nav-btn"
                onClick={onViewMore}
                style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <span>View All Invoices</span>
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
