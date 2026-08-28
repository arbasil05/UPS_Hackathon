import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Search,
  Filter,
  Plus,
  Calendar,
  DollarSign,
  Download,
  Eye,
  Edit3,
  Bell,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  X,
  Send,
  Building2,
  Trash2
} from 'lucide-react';
import { billingClient } from '../api/client';
import './InvoicesView.css';
import './CustomersView.css';

export default function InvoicesView({
  invoices = [],
  onViewInvoice,
  onEditInvoice,
  onDownloadPDF,
  refreshData
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [customerFilter, setCustomerFilter] = useState('ALL');
  const [dateType, setDateType] = useState('issueDate');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'issueDate', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 7;
  
  const [customers, setCustomers] = useState([]);
  
  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await billingClient.get('/customers');
      if (res.success) setCustomers(res.data);
    } catch (err) {
      console.error('Failed to load customers:', err);
    }
  };

  // Modals / Drawers
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // New Invoice Form State
  const [newCustomer, setNewCustomer] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newService, setNewService] = useState('UPS Next Day Air®');
  const [lineItems, setLineItems] = useState([
    { desc: 'Priority Air Cargo Logistics', qty: 1, rate: 4500.00, amount: 4500.00 }
  ]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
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

  const handleMarkPaid = async (inv) => {
    try {
      const res = await billingClient.patch(`/invoices/${inv.id}`, { status: 'PAID' });
      if (res.success) {
        showToast(`Invoice ${inv.invoiceNumber} marked as Paid.`);
        if (refreshData) refreshData();
        if (selectedInvoice && selectedInvoice.id === inv.id) {
          setSelectedInvoice({ ...selectedInvoice, status: 'PAID' });
        }
      }
    } catch (err) {
      showToast('Failed to mark invoice as paid.');
    }
  };

  const handleSendReminder = (inv) => {
    showToast(`Payment reminder dispatch sent to ${inv.customer?.companyName || 'customer'}.`);
  };

  const handleOpenInspector = (inv) => {
    setSelectedInvoice(inv);
    setIsInspectorOpen(true);
  };

  // Create Invoice Submission
  const handleAddLineItem = () => {
    setLineItems(prev => [...prev, { desc: 'Standard Ground Transport', qty: 1, rate: 1200.00, amount: 1200.00 }]);
  };

  const handleRemoveLineItem = (index) => {
    setLineItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpdateLineItem = (index, field, value) => {
    setLineItems(prev => {
      const updated = [...prev];
      updated[index][field] = value;
      if (field === 'qty' || field === 'rate') {
        const qty = parseFloat(updated[index].qty) || 0;
        const rate = parseFloat(updated[index].rate) || 0;
        updated[index].amount = qty * rate;
      }
      return updated;
    });
  };

  const calculateSubtotal = () => lineItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  const calculateTax = () => calculateSubtotal() * 0.08;
  const calculateTotal = () => calculateSubtotal() + calculateTax();

  const handleCreateInvoiceSubmit = async (e) => {
    e.preventDefault();
    if (!newCustomer) {
      showToast('Please select a customer.');
      return;
    }

    try {
      const res = await billingClient.post('/invoices', {
        customerId: parseInt(newCustomer, 10),
        dueDate: newDueDate,
        items: lineItems.map(i => ({
          description: i.desc,
          quantity: parseFloat(i.qty),
          unitPrice: parseFloat(i.rate),
          taxRate: 8 // standard 8% tax
        }))
      });

      if (res.success) {
        setIsCreateOpen(false);
        showToast(`Invoice created successfully.`);
        if (refreshData) refreshData();
      } else {
        showToast(`Error creating invoice: ${res.message || 'Unknown error'}`);
      }
    } catch (err) {
      showToast(`Error: ${err.message}`);
    }
  };

  // Filter & Sort Invoices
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

    if (customerFilter !== 'ALL') {
      result = result.filter(inv => inv.customerId === parseInt(customerFilter, 10));
    }

    if (fromDate && toDate) {
      const start = new Date(fromDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);

      result = result.filter(inv => {
        const d = new Date(inv[dateType]);
        return d >= start && d <= end;
      });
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
  }, [invoices, searchQuery, statusFilter, customerFilter, dateType, fromDate, toDate, sortConfig]);

  const totalPages = Math.ceil(filteredInvoices.length / pageSize) || 1;
  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInvoices.slice(start, start + pageSize);
  }, [filteredInvoices, currentPage, pageSize]);

  return (
    <div className="invoices-workspace-container">
      {/* Toast Alert Notification */}
      {toastMessage && (
        <div className="invoice-toast-alert" role="alert">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Primary Toolbar */}
      <div className="invoices-toolbar-card">
        <div className="toolbar-top-row">
          <div>
            <h2 className="workspace-title">Enterprise Invoice Workspace</h2>
            <p className="workspace-subtitle">Issue statements, monitor collection aging, send reminders, and track clearing</p>
          </div>

          <button
            type="button"
            className="btn-create-invoice"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus size={16} />
            <span>Create New Invoice</span>
          </button>
        </div>

        <div className="toolbar-filters-row">
          <div className="inv-search-wrapper">
            <Search size={15} className="inv-search-icon" />
            <input
              type="text"
              placeholder="Search invoice number, customer, route, or tracking..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="inv-search-input"
            />
          </div>

          <div className="inv-filters-group">
            {/* Status Filter */}
            <div className="inv-select-wrapper">
              <Filter size={13} className="inv-select-icon" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="inv-select"
                aria-label="Filter by Status"
              >
                <option value="ALL">All Statuses</option>
                <option value="PAID">Paid</option>
                <option value="PENDING">Pending</option>
                <option value="OVERDUE">Overdue</option>
              </select>
            </div>

            {/* Customer Filter */}
            <div className="inv-select-wrapper">
              <Building2 size={13} className="inv-select-icon" />
              <select
                value={customerFilter}
                onChange={(e) => {
                  setCustomerFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="inv-select"
                aria-label="Filter by Customer"
              >
                <option value="ALL">All Enterprise Accounts</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.companyName || c.user?.name}</option>
                ))}
              </select>
            </div>

            {/* Date Type */}
            <div className="inv-select-wrapper" style={{ minWidth: '130px' }}>
              <Calendar size={13} className="inv-select-icon" />
              <select
                value={dateType}
                onChange={(e) => {
                  setDateType(e.target.value);
                  setCurrentPage(1);
                }}
                className="inv-select"
                aria-label="Filter by Date Type"
              >
                <option value="issueDate">Issue Date</option>
                <option value="dueDate">Due Date</option>
              </select>
            </div>

            {/* From Date */}
            <div className="inv-select-wrapper" style={{ minWidth: '140px' }}>
              <Calendar size={13} className="inv-select-icon" />
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="inv-select"
                style={{ paddingRight: '10px' }}
                aria-label="From Date"
              />
            </div>

            {/* To Date */}
            <div className="inv-select-wrapper" style={{ minWidth: '140px' }}>
              <Calendar size={13} className="inv-select-icon" />
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  if (fromDate && e.target.value && new Date(fromDate) > new Date(e.target.value)) {
                    alert("From date cannot be later than To date.");
                    return;
                  }
                  setToDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="inv-select"
                style={{ paddingRight: '10px' }}
                aria-label="To Date"
              />
            </div>

          </div>
        </div>
      </div>

      {/* Main Invoices Table Card */}
      <div className="invoices-table-card">
        {filteredInvoices.length === 0 ? (
          <div className="invoices-empty-state">
            <FileText size={42} className="empty-icon" />
            <h3>No Billing Statements Found</h3>
            <p>No invoices match your selected search or filter criteria.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table (≥768px) */}
            <div className="table-responsive desktop-invoices-table">
              <table className="invoices-main-table" aria-label="Invoice Management Table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Customer</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th className="text-right">Amount (USD)</th>
                    <th>Status</th>
                    <th>Payment Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className="inv-table-row"
                      onClick={() => handleOpenInspector(inv)}
                    >
                      <td>
                        <span className="inv-mono-id">{inv.invoiceNumber}</span>
                      </td>
                      <td>
                        <div className="cust-meta-cell">
                          <span className="cust-name-text">{inv.customer?.companyName || inv.customer?.user?.name || 'Unknown'}</span>
                          <span className="cust-id-sub">CUST-{inv.customerId}</span>
                        </div>
                      </td>
                      <td>
                        <span className="date-sub">{new Date(inv.issueDate).toLocaleDateString()}</span>
                      </td>
                      <td>
                        <span className={`date-sub ${inv.status === 'OVERDUE' ? 'text-overdue' : ''}`}>
                          {new Date(inv.dueDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="text-right">
                        <span className="amount-highlight">{formatCurrency(inv.totalAmount)}</span>
                      </td>
                      <td>{getStatusBadge(inv.status)}</td>
                      <td>
                        <span className="payment-status-tag">{inv.status === 'PAID' ? 'Settled' : 'Pending'}</span>
                      </td>
                      <td className="text-right">
                        <div className="inv-actions-toolbar" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="act-btn btn-inspect"
                            onClick={() => handleOpenInspector(inv)}
                            title="Inspect statement drawer"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="act-btn btn-pdf"
                            onClick={() => onDownloadPDF && onDownloadPDF(inv)}
                            title="Download PDF"
                          >
                            <Download size={14} />
                          </button>
                          {inv.status !== 'PAID' && (
                            <>
                              <button
                                type="button"
                                className="act-btn btn-remind"
                                onClick={() => handleSendReminder(inv)}
                                title="Send automated reminder"
                              >
                                <Bell size={14} />
                              </button>
                              <button
                                type="button"
                                className="act-btn btn-pay"
                                onClick={() => handleMarkPaid(inv)}
                                title="Mark as Paid"
                              >
                                <CheckCircle2 size={14} />
                              </button>
                            </>
                          )}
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
                <div
                  key={inv.id}
                  className="mobile-invoice-card"
                  onClick={() => handleOpenInspector(inv)}
                >
                  <div className="m-inv-top">
                    <div>
                      <span className="inv-mono-id">{inv.invoiceNumber}</span>
                      <h4 className="m-inv-cust">{inv.customer?.companyName || inv.customer?.user?.name || 'Unknown'}</h4>
                    </div>
                    <div className="m-inv-amt-col">
                      <span className="amount-highlight">{formatCurrency(inv.totalAmount)}</span>
                      {getStatusBadge(inv.status)}
                    </div>
                  </div>

                  <div className="m-inv-meta-row mt-3">
                    <span>Due: <strong className={inv.status === 'OVERDUE' ? 'text-overdue' : ''}>{new Date(inv.dueDate).toLocaleDateString()}</strong></span>
                    <span className="payment-status-tag">{inv.status === 'PAID' ? 'Settled' : 'Pending'}</span>
                  </div>

                  <div className="m-inv-actions-row" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="m-act-btn btn-view"
                      onClick={() => handleOpenInspector(inv)}
                    >
                      <Eye size={14} />
                      <span>Inspect</span>
                    </button>
                    <button
                      type="button"
                      className="m-act-btn"
                      onClick={() => onDownloadPDF && onDownloadPDF(inv)}
                    >
                      <Download size={14} />
                      <span>PDF</span>
                    </button>
                    {inv.status !== 'PAID' && (
                      <button
                        type="button"
                        className="m-act-btn btn-pay"
                        onClick={() => handleMarkPaid(inv)}
                      >
                        <CheckCircle2 size={14} />
                        <span>Mark Paid</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="invoices-pagination">
              <span className="pagination-text">
                Showing <strong>{(currentPage - 1) * pageSize + 1}</strong>–<strong>{Math.min(currentPage * pageSize, filteredInvoices.length)}</strong> of <strong>{filteredInvoices.length}</strong> statements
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
                <span className="page-current">{currentPage} / {totalPages}</span>
                <button
                  type="button"
                  className="p-btn"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <span>Next</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Slide-Over Invoice Inspector Drawer */}
      {isInspectorOpen && selectedInvoice && (
        <div className="crm-drawer-backdrop" onClick={() => setIsInspectorOpen(false)} role="dialog" aria-modal="true">
          <div className="crm-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <div className="drawer-title-area">
                <div className="crm-avatar-large">INV</div>
                <div>
                  <div className="drawer-title-row">
                    <h3 className="drawer-company-name">{selectedInvoice.invoiceNumber}</h3>
                    {getStatusBadge(selectedInvoice.status)}
                  </div>
                  <p className="drawer-cust-id">{selectedInvoice.customer?.companyName || selectedInvoice.customer?.user?.name || 'Unknown'} • CUST-{selectedInvoice.customerId}</p>
                </div>
              </div>

              <button
                type="button"
                className="crm-drawer-close"
                onClick={() => setIsInspectorOpen(false)}
                aria-label="Close invoice drawer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="crm-drawer-body">
              {/* Timing & Payment Channel */}
              <div className="drawer-section">
                <span className="drawer-section-heading">Billing Metadata</span>
                <div className="drawer-kpi-grid">
                  <div className="drawer-kpi-box">
                    <span className="d-kpi-label">Issue Date</span>
                    <span className="d-kpi-val">{new Date(selectedInvoice.issueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="drawer-kpi-box">
                    <span className="d-kpi-label">Due Date</span>
                    <span className={`d-kpi-val ${selectedInvoice.status === 'OVERDUE' ? 'text-overdue' : ''}`}>
                      {new Date(selectedInvoice.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="drawer-kpi-box">
                    <span className="d-kpi-label">Payment Status</span>
                    <span className="d-kpi-val">{selectedInvoice.status === 'PAID' ? 'Settled' : 'Pending'}</span>
                  </div>
                </div>
              </div>

              {/* Line Items Manifest */}
              <div className="drawer-section">
                <span className="drawer-section-heading">Detailed Line Items Manifest</span>
                <div className="drawer-info-card">
                  {(selectedInvoice.items || []).map((item, idx) => (
                    <div key={idx} className="drawer-inv-item">
                      <div>
                        <span className="inv-code">{item.description}</span>
                        <span className="inv-date">Qty: {item.quantity} × {formatCurrency(item.unitPrice)}</span>
                      </div>
                      <span className="inv-amt">{formatCurrency(item.quantity * item.unitPrice)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals Breakdown */}
              <div className="drawer-section">
                <span className="drawer-section-heading">Financial Summary</span>
                <div className="drawer-info-card">
                  <div className="drawer-info-row justify-between">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(selectedInvoice.subtotal)}</span>
                  </div>
                  <div className="drawer-info-row justify-between">
                    <span>Tax (8%):</span>
                    <span>{formatCurrency(selectedInvoice.taxAmount)}</span>
                  </div>
                  <div className="drawer-info-row justify-between font-bold border-top pt-2">
                    <span>Total Balance Due:</span>
                    <span className="text-primary-amount">{formatCurrency(selectedInvoice.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="crm-drawer-footer flex-between">
              <div className="footer-actions-left">
                {selectedInvoice.status !== 'PAID' && (
                  <button
                    type="button"
                    className="act-btn-lg btn-pay"
                    onClick={() => handleMarkPaid(selectedInvoice)}
                  >
                    <CheckCircle2 size={15} />
                    <span>Mark as Paid</span>
                  </button>
                )}
                <button
                  type="button"
                  className="act-btn-lg btn-remind"
                  onClick={() => handleSendReminder(selectedInvoice)}
                >
                  <Send size={14} />
                  <span>Send Reminder</span>
                </button>
              </div>

              <button
                type="button"
                className="crm-btn-primary"
                onClick={() => onDownloadPDF && onDownloadPDF(selectedInvoice)}
              >
                <Download size={15} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Invoice Slide-Over Drawer Modal */}
      {isCreateOpen && (
        <div className="crm-drawer-backdrop" onClick={() => setIsCreateOpen(false)}>
          <div className="crm-modal-dialog max-w-680" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <h3 className="drawer-company-name">Create Enterprise Billing Statement</h3>
              <button type="button" className="crm-drawer-close" onClick={() => setIsCreateOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateInvoiceSubmit} className="crm-add-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="crm-label">Customer Account</label>
                  <select
                    value={newCustomer}
                    onChange={(e) => setNewCustomer(e.target.value)}
                    className="crm-select-full"
                  >
                    <option value="">Select a customer</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.companyName || c.user?.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="crm-label">Payment Due Date</label>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="crm-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="crm-label">Freight Logistics Service</label>
                <select
                  value={newService}
                  onChange={(e) => setNewService(e.target.value)}
                  className="crm-select-full"
                >
                  <option value="UPS Next Day Air®">UPS Next Day Air® (Avionics & High Priority)</option>
                  <option value="UPS Worldwide Saver®">UPS Worldwide Saver® (Pharma & Cold-Chain)</option>
                  <option value="UPS Worldwide Express®">UPS Worldwide Express® (High-Value Tech)</option>
                  <option value="UPS Ground Commercial">UPS Ground Commercial (Bulk Freight)</option>
                </select>
              </div>

              {/* Dynamic Line Items */}
              <div className="line-items-section">
                <div className="flex-between mb-2">
                  <label className="crm-label">Service Line Items</label>
                  <button type="button" className="btn-add-line" onClick={handleAddLineItem}>
                    <Plus size={13} />
                    <span>Add Item</span>
                  </button>
                </div>

                {lineItems.map((item, idx) => (
                  <div key={idx} className="line-item-row">
                    <input
                      type="text"
                      placeholder="Service Description"
                      value={item.desc}
                      onChange={(e) => handleUpdateLineItem(idx, 'desc', e.target.value)}
                      className="crm-input flex-2"
                      required
                    />
                    <input
                      type="number"
                      placeholder="Qty"
                      min="1"
                      value={item.qty}
                      onChange={(e) => handleUpdateLineItem(idx, 'qty', e.target.value)}
                      className="crm-input w-70"
                      required
                    />
                    <input
                      type="number"
                      placeholder="Rate ($)"
                      step="0.01"
                      value={item.rate}
                      onChange={(e) => handleUpdateLineItem(idx, 'rate', e.target.value)}
                      className="crm-input w-110"
                      required
                    />
                    <span className="line-item-subtotal">{formatCurrency(item.amount)}</span>
                    {lineItems.length > 1 && (
                      <button
                        type="button"
                        className="btn-remove-line"
                        onClick={() => handleRemoveLineItem(idx)}
                        title="Remove line item"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Total Calculation Bar */}
              <div className="create-totals-summary">
                <div className="create-tot-row">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(calculateSubtotal())}</span>
                </div>
                <div className="create-tot-row">
                  <span>Tax (8%):</span>
                  <span>{formatCurrency(calculateTax())}</span>
                </div>
                <div className="create-tot-row create-tot-highlight">
                  <span>Total Amount:</span>
                  <span className="total-val">{formatCurrency(calculateTotal())}</span>
                </div>
              </div>

              <div className="crm-modal-footer">
                <button type="button" className="crm-btn-cancel" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="crm-btn-primary">
                  <span>Generate Statement</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
