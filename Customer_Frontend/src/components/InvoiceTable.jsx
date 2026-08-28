import React from 'react';
import { Eye, Download, FileQuestion, ArrowUpDown, CreditCard } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import './InvoiceTable.css';

export default function InvoiceTable({
  invoices = [],
  loading,
  error,
  onViewInvoice,
  onDownloadPDF,
  onPayInvoice,
  sortConfig,
  onSort
}) {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="status-badge badge-paid">
            <span className="badge-dot dot-paid"></span>
            Paid
          </span>
        );
      case 'PENDING':
        return (
          <span className="status-badge badge-pending">
            <span className="badge-dot dot-pending"></span>
            Pending
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="status-badge badge-overdue">
            <span className="badge-dot dot-overdue"></span>
            Overdue
          </span>
        );
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="invoice-table-wrapper empty-state-wrapper">
        <div className="empty-state">
          <h3 className="empty-title">Loading Invoices...</h3>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="invoice-table-wrapper empty-state-wrapper">
        <div className="empty-state">
          <h3 className="empty-title" style={{ color: 'var(--danger-color)' }}>Unable to Load Invoices</h3>
          <p className="empty-desc">{error}</p>
        </div>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="invoice-table-wrapper empty-state-wrapper">
        <div className="empty-state">
          <div className="empty-icon-circle">
            <FileQuestion size={36} />
          </div>
          <h3 className="empty-title">No Invoices Found</h3>
          <p className="empty-desc">
            No billing records match your current filter or search criteria.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="invoice-table-wrapper">
      {/* Desktop & Tablet Table View (Hidden on Mobile <768px) */}
      <div className="table-responsive desktop-table-container">
        <table className="invoice-table" aria-label="Customer Invoices Table">
          <thead>
            <tr>
              <th scope="col" className="col-inv-number">
                <button
                  type="button"
                  className="th-sort-btn"
                  onClick={() => onSort('invoiceNumber')}
                  title="Sort by Invoice Number"
                >
                  <span>Invoice #</span>
                  <ArrowUpDown size={13} className="sort-icon" />
                </button>
              </th>
              <th scope="col" className="col-date">
                <button
                  type="button"
                  className="th-sort-btn"
                  onClick={() => onSort('issueDate')}
                  title="Sort by Issue Date"
                >
                  <span>Issue Date</span>
                  <ArrowUpDown size={13} className="sort-icon" />
                </button>
              </th>
              <th scope="col" className="col-date">
                <button
                  type="button"
                  className="th-sort-btn"
                  onClick={() => onSort('dueDate')}
                  title="Sort by Due Date"
                >
                  <span>Due Date</span>
                  <ArrowUpDown size={13} className="sort-icon" />
                </button>
              </th>
              <th scope="col" className="col-amount">
                <button
                  type="button"
                  className="th-sort-btn"
                  onClick={() => onSort('totalAmount')}
                  title="Sort by Amount"
                >
                  <span>Amount</span>
                  <ArrowUpDown size={13} className="sort-icon" />
                </button>
              </th>
              <th scope="col" className="col-status">Status</th>
              <th scope="col" className="col-desc">Description / Scope</th>
              <th scope="col" className="col-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => {
              const scopeDesc = invoice.items?.[0]?.description || invoice.description || 'Invoice Billing Statement';
              const amt = invoice.totalAmount !== undefined ? invoice.totalAmount : invoice.amount;

              return (
                <tr key={invoice.id} className="invoice-row" id={`invoice-row-${invoice.id}`}>
                  <td className="cell-inv-number">
                    <span className="inv-code">{invoice.invoiceNumber}</span>
                  </td>
                  <td className="cell-date">
                    <span>{formatDate(invoice.issueDate)}</span>
                  </td>
                  <td className="cell-date">
                    <span className={invoice.status === 'OVERDUE' ? 'due-overdue' : ''}>
                      {formatDate(invoice.dueDate)}
                    </span>
                  </td>
                  <td className="cell-amount">
                    <span className="amount-value">{formatCurrency(amt, 'INR')}</span>
                  </td>
                  <td className="cell-status">
                    {getStatusBadge(invoice.status)}
                  </td>
                  <td className="cell-desc">
                    <span className="desc-text" title={scopeDesc}>
                      {scopeDesc}
                    </span>
                  </td>
                  <td className="cell-actions">
                    <div className="action-buttons-group">
                      {/* View Invoice Action */}
                      <button
                        type="button"
                        id={`view-btn-${invoice.id}`}
                        className="row-action-btn btn-view"
                        onClick={() => onViewInvoice(invoice)}
                        title={`View details for ${invoice.invoiceNumber}`}
                        aria-label={`View details for ${invoice.invoiceNumber}`}
                      >
                        <Eye size={15} />
                        <span className="action-label">View</span>
                      </button>

                      {/* Pay Now for Unpaid */}
                      {invoice.status !== 'PAID' && onPayInvoice && (
                        <button
                          type="button"
                          className="row-action-btn btn-pay-direct"
                          onClick={() => onPayInvoice(invoice.id)}
                          title={`Pay ${invoice.invoiceNumber}`}
                          aria-label={`Pay ${invoice.invoiceNumber}`}
                        >
                          <CreditCard size={14} />
                          <span className="action-label">Pay</span>
                        </button>
                      )}

                      {/* Download Invoice PDF Action */}
                      <button
                        type="button"
                        id={`download-btn-${invoice.id}`}
                        className="row-action-btn btn-download"
                        onClick={() => onDownloadPDF(invoice)}
                        title={`Download PDF for ${invoice.invoiceNumber}`}
                        aria-label={`Download PDF for ${invoice.invoiceNumber}`}
                      >
                        <Download size={15} />
                        <span className="action-label">PDF</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Invoice Cards (Visible on Mobile <768px) */}
      <div className="mobile-invoice-cards-container" aria-label="Customer Invoices Mobile List">
        {invoices.map((invoice) => {
          const scopeDesc = invoice.items?.[0]?.description || invoice.description || 'Invoice Billing Statement';
          const amt = invoice.totalAmount !== undefined ? invoice.totalAmount : invoice.amount;

          return (
            <div key={invoice.id} className="mobile-invoice-card" id={`mobile-card-${invoice.id}`}>
              {/* Header: Invoice Number, Amount, and Status Badge */}
              <div className="mobile-card-top">
                <div className="mobile-inv-primary">
                  <span className="mobile-inv-number">{invoice.invoiceNumber}</span>
                  <span className="mobile-inv-amount">{formatCurrency(amt, 'INR')}</span>
                </div>
                <div className="mobile-card-status">
                  {getStatusBadge(invoice.status)}
                </div>
              </div>

              {/* Description / Scope */}
              <p className="mobile-card-desc">{scopeDesc}</p>

              {/* Footer: Due & Issued Dates + Quick Action Buttons */}
              <div className="mobile-card-bottom">
                <div className="mobile-card-dates">
                  <span className="mobile-date-text">
                    Due <strong className={invoice.status === 'OVERDUE' ? 'due-overdue' : ''}>{formatDate(invoice.dueDate)}</strong>
                  </span>
                  <span className="mobile-date-sub">Issued: {formatDate(invoice.issueDate)}</span>
                </div>

                <div className="mobile-card-actions">
                  <button
                    type="button"
                    id={`mobile-view-btn-${invoice.id}`}
                    className="mobile-btn-action btn-view"
                    onClick={() => onViewInvoice(invoice)}
                    title={`View details for ${invoice.invoiceNumber}`}
                    aria-label={`View details for ${invoice.invoiceNumber}`}
                  >
                    <Eye size={14} />
                    <span>View</span>
                  </button>

                  {invoice.status !== 'PAID' && onPayInvoice && (
                    <button
                      type="button"
                      className="mobile-btn-action btn-pay-direct"
                      onClick={() => onPayInvoice(invoice.id)}
                      title={`Pay ${invoice.invoiceNumber}`}
                    >
                      <CreditCard size={14} />
                      <span>Pay</span>
                    </button>
                  )}

                  <button
                    type="button"
                    id={`mobile-download-btn-${invoice.id}`}
                    className="mobile-btn-action btn-download"
                    onClick={() => onDownloadPDF(invoice)}
                    title={`Download PDF for ${invoice.invoiceNumber}`}
                    aria-label={`Download PDF for ${invoice.invoiceNumber}`}
                  >
                    <Download size={14} />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
