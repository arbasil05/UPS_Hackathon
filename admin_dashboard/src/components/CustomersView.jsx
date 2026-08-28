import React, { useState, useMemo } from 'react';
import {
  Building2,
  Search,
  Filter,
  Plus,
  X,
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowUpRight,
  CheckCircle,
  FileText,
  CreditCard,
  Eye,
  Edit3,
  Shield,
  DollarSign
} from 'lucide-react';
import { topCustomersList } from '../data/mockAdminData';
import './CustomersView.css';

export default function CustomersView({ onCreateInvoiceForCustomer }) {
  const [customers, setCustomers] = useState(topCustomersList);
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [termFilter, setTermFilter] = useState('ALL');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Customer Form State
  const [newCustName, setNewCustName] = useState('');
  const [newCustTier, setNewCustTier] = useState('Gold');
  const [newCustTerms, setNewCustTerms] = useState('Net 30');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustContact, setNewCustContact] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2
    }).format(val);
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter(cust => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        cust.name.toLowerCase().includes(q) ||
        cust.id.toLowerCase().includes(q) ||
        cust.contactEmail.toLowerCase().includes(q) ||
        cust.contactPerson.toLowerCase().includes(q);

      const matchesTier = tierFilter === 'ALL' || cust.tier === tierFilter;
      const matchesTerm = termFilter === 'ALL' || cust.billingTerms === termFilter;

      return matchesSearch && matchesTier && matchesTerm;
    });
  }, [customers, searchQuery, tierFilter, termFilter]);

  const handleOpenCustomer = (cust) => {
    setSelectedCustomer(cust);
    setIsDrawerOpen(true);
  };

  const handleAddCustomerSubmit = (e) => {
    e.preventDefault();
    if (!newCustName) return;

    const newEntry = {
      id: `CUST-00${customers.length + 1}`,
      name: newCustName,
      initials: newCustName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
      tier: newCustTier,
      billingTerms: newCustTerms,
      outstandingBalance: 0.00,
      revenue: 0.00,
      invoicesCount: 0,
      growth: '+0.0%',
      status: 'ACTIVE',
      contactPerson: newCustContact || 'Accounts Manager',
      contactEmail: newCustEmail || 'finance@company.com',
      contactPhone: '+1 (555) 019-2831',
      address: newCustAddress || 'Corporate Logistics Hub, USA',
      recentInvoices: [],
      paymentHistory: []
    };

    setCustomers(prev => [newEntry, ...prev]);
    setSelectedCustomer(newEntry);
    setIsAddModalOpen(false);
    setIsDrawerOpen(true);

    // Reset Form
    setNewCustName('');
    setNewCustEmail('');
    setNewCustContact('');
    setNewCustAddress('');
  };

  return (
    <div className="crm-customers-container">
      {/* Contextual CRM Toolbar */}
      <div className="crm-toolbar-card">
        <div className="crm-toolbar-header">
          <div>
            <h2 className="crm-title">Enterprise Account Directory</h2>
            <p className="crm-subtitle">Customer Relationship Management, credit terms, and billing ledgers</p>
          </div>

          <button
            type="button"
            className="crm-btn-add"
            onClick={() => setIsAddModalOpen(true)}
          >
            <Plus size={16} />
            <span>Add Enterprise Customer</span>
          </button>
        </div>

        <div className="crm-filter-bar">
          <div className="crm-search-wrapper">
            <Search size={15} className="crm-search-icon" />
            <input
              type="text"
              placeholder="Search company, ID, contact, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="crm-search-input"
            />
          </div>

          <div className="crm-filters-group">
            {/* Filter by Tier */}
            <div className="crm-select-wrapper">
              <Filter size={13} className="crm-select-icon" />
              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
                className="crm-select"
                aria-label="Filter by Tier"
              >
                <option value="ALL">All Tiers</option>
                <option value="Platinum">Platinum Tier</option>
                <option value="Gold">Gold Tier</option>
                <option value="Silver">Silver Tier</option>
              </select>
            </div>

            {/* Filter by Terms */}
            <div className="crm-select-wrapper">
              <Clock size={13} className="crm-select-icon" />
              <select
                value={termFilter}
                onChange={(e) => setTermFilter(e.target.value)}
                className="crm-select"
                aria-label="Filter by Billing Terms"
              >
                <option value="ALL">All Payment Terms</option>
                <option value="Net 15">Net 15 Days</option>
                <option value="Net 30">Net 30 Days</option>
                <option value="Net 45">Net 45 Days</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main CRM Table Card */}
      <div className="crm-table-card">
        {filteredCustomers.length === 0 ? (
          <div className="crm-empty-state">
            <Building2 size={42} className="empty-icon" />
            <h3>No Enterprise Accounts Found</h3>
            <p>No customers match the current filter or search criteria.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table (≥768px) */}
            <div className="table-responsive desktop-crm-table">
              <table className="crm-table" aria-label="Enterprise Accounts Table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Customer ID</th>
                    <th>Tier</th>
                    <th>Billing Terms</th>
                    <th className="text-right">Outstanding Balance</th>
                    <th className="text-right">Total Spend (YTD)</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((cust) => (
                    <tr
                      key={cust.id}
                      className="crm-row"
                      onClick={() => handleOpenCustomer(cust)}
                    >
                      <td>
                        <div className="crm-company-cell">
                          <div className="crm-avatar">{cust.initials}</div>
                          <div className="crm-name-meta">
                            <span className="crm-company-name">{cust.name}</span>
                            <span className="crm-contact-sub">{cust.contactPerson}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="crm-mono-id">{cust.id}</span>
                      </td>
                      <td>
                        <span className={`crm-tier-badge tier-${cust.tier.toLowerCase()}`}>
                          {cust.tier}
                        </span>
                      </td>
                      <td>
                        <span className="crm-terms-text">{cust.billingTerms}</span>
                      </td>
                      <td className="text-right">
                        <span className={`crm-amount ${cust.outstandingBalance > 0 ? 'text-balance' : 'text-zero'}`}>
                          {formatCurrency(cust.outstandingBalance)}
                        </span>
                      </td>
                      <td className="text-right">
                        <span className="crm-spend-bold">{formatCurrency(cust.revenue)}</span>
                      </td>
                      <td>
                        <span className="status-pill pill-settled">
                          <span className="badge-dot dot-paid" />
                          {cust.status}
                        </span>
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="crm-view-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenCustomer(cust);
                          }}
                          title="View Customer 360 Side Panel"
                        >
                          <Eye size={14} />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards (<768px) */}
            <div className="mobile-crm-cards-list">
              {filteredCustomers.map((cust) => (
                <div
                  key={cust.id}
                  className="mobile-crm-card"
                  onClick={() => handleOpenCustomer(cust)}
                >
                  <div className="m-crm-top">
                    <div className="crm-company-cell">
                      <div className="crm-avatar">{cust.initials}</div>
                      <div className="crm-name-meta">
                        <span className="crm-company-name">{cust.name}</span>
                        <span className="crm-mono-id">{cust.id} • {cust.billingTerms}</span>
                      </div>
                    </div>
                    <span className={`crm-tier-badge tier-${cust.tier.toLowerCase()}`}>
                      {cust.tier}
                    </span>
                  </div>

                  <div className="m-crm-stats-grid">
                    <div className="m-stat-box">
                      <span className="m-stat-label">Outstanding</span>
                      <span className={`m-stat-val ${cust.outstandingBalance > 0 ? 'text-balance' : ''}`}>
                        {formatCurrency(cust.outstandingBalance)}
                      </span>
                    </div>
                    <div className="m-stat-box">
                      <span className="m-stat-label">Total Spend</span>
                      <span className="m-stat-val">{formatCurrency(cust.revenue)}</span>
                    </div>
                  </div>

                  <div className="m-crm-bottom">
                    <span className="m-contact-info">{cust.contactPerson}</span>
                    <button
                      type="button"
                      className="crm-view-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenCustomer(cust);
                      }}
                    >
                      <Eye size={14} />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Customer 360 Slide-Over Side Panel (Drawer) */}
      {isDrawerOpen && selectedCustomer && (
        <div className="crm-drawer-backdrop" onClick={() => setIsDrawerOpen(false)} role="dialog" aria-modal="true">
          <div className="crm-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <div className="drawer-title-area">
                <div className="crm-avatar-large">{selectedCustomer.initials}</div>
                <div>
                  <div className="drawer-title-row">
                    <h3 className="drawer-company-name">{selectedCustomer.name}</h3>
                    <span className={`crm-tier-badge tier-${selectedCustomer.tier.toLowerCase()}`}>
                      {selectedCustomer.tier}
                    </span>
                  </div>
                  <p className="drawer-cust-id">{selectedCustomer.id} • {selectedCustomer.status}</p>
                </div>
              </div>

              <button
                type="button"
                className="crm-drawer-close"
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Close side panel"
              >
                <X size={20} />
              </button>
            </div>

            <div className="crm-drawer-body">
              {/* Financial Summary */}
              <div className="drawer-section">
                <span className="drawer-section-heading">Financial Overview & Terms</span>
                <div className="drawer-kpi-grid">
                  <div className="drawer-kpi-box">
                    <span className="d-kpi-label">Outstanding Balance</span>
                    <span className={`d-kpi-val ${selectedCustomer.outstandingBalance > 0 ? 'text-balance' : ''}`}>
                      {formatCurrency(selectedCustomer.outstandingBalance)}
                    </span>
                  </div>
                  <div className="drawer-kpi-box">
                    <span className="d-kpi-label">Total Spend (YTD)</span>
                    <span className="d-kpi-val">{formatCurrency(selectedCustomer.revenue)}</span>
                  </div>
                  <div className="drawer-kpi-box">
                    <span className="d-kpi-label">Agreed Terms</span>
                    <span className="d-kpi-val">{selectedCustomer.billingTerms}</span>
                  </div>
                  <div className="drawer-kpi-box">
                    <span className="d-kpi-label">Active Statements</span>
                    <span className="d-kpi-val">{selectedCustomer.invoicesCount} Invoices</span>
                  </div>
                </div>
              </div>

              {/* Company & Billing Info */}
              <div className="drawer-section">
                <span className="drawer-section-heading">Corporate Contact & Billing Address</span>
                <div className="drawer-info-card">
                  <div className="drawer-info-row">
                    <Building2 size={15} className="drawer-icon" />
                    <span><strong>Contact Lead:</strong> {selectedCustomer.contactPerson}</span>
                  </div>
                  <div className="drawer-info-row">
                    <Mail size={15} className="drawer-icon" />
                    <span><strong>Email:</strong> {selectedCustomer.contactEmail}</span>
                  </div>
                  <div className="drawer-info-row">
                    <Phone size={15} className="drawer-icon" />
                    <span><strong>Direct Phone:</strong> {selectedCustomer.contactPhone}</span>
                  </div>
                  <div className="drawer-info-row">
                    <MapPin size={15} className="drawer-icon" />
                    <span><strong>Remittance Address:</strong> {selectedCustomer.address}</span>
                  </div>
                </div>
              </div>

              {/* Recent Invoices Linked to Customer */}
              <div className="drawer-section">
                <span className="drawer-section-heading">Recent Billing Statements</span>
                {selectedCustomer.recentInvoices.length === 0 ? (
                  <p className="no-records-text">No active statements linked to this account.</p>
                ) : (
                  <div className="drawer-invoices-list">
                    {selectedCustomer.recentInvoices.map((inv) => (
                      <div key={inv.id} className="drawer-inv-item">
                        <div className="inv-left">
                          <FileText size={15} className="inv-icon" />
                          <div>
                            <span className="inv-code">{inv.id}</span>
                            <span className="inv-date">{inv.date}</span>
                          </div>
                        </div>
                        <div className="inv-right">
                          <span className="inv-amt">{formatCurrency(inv.amount)}</span>
                          <span className={`status-pill pill-${inv.status.toLowerCase()}`}>{inv.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Settlement History */}
              <div className="drawer-section">
                <span className="drawer-section-heading">Electronic Payment Clearances</span>
                {selectedCustomer.paymentHistory.length === 0 ? (
                  <p className="no-records-text">No settlement clearances logged yet.</p>
                ) : (
                  <div className="drawer-payments-list">
                    {selectedCustomer.paymentHistory.map((pmt) => (
                      <div key={pmt.id} className="drawer-pmt-item">
                        <div className="pmt-left">
                          <CreditCard size={15} className="pmt-icon" />
                          <div>
                            <span className="pmt-id">{pmt.id} • {pmt.method}</span>
                            <span className="pmt-date">{pmt.date}</span>
                          </div>
                        </div>
                        <span className="pmt-amt">+{formatCurrency(pmt.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="crm-drawer-footer">
              <button
                type="button"
                className="crm-btn-primary"
                onClick={() => {
                  setIsDrawerOpen(false);
                  if (onCreateInvoiceForCustomer) {
                    onCreateInvoiceForCustomer(selectedCustomer);
                  } else {
                    alert(`Create Invoice workflow triggered for ${selectedCustomer.name}`);
                  }
                }}
              >
                <Plus size={15} />
                <span>Create Invoice For Account</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {isAddModalOpen && (
        <div className="crm-drawer-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="crm-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <h3 className="drawer-company-name">Add New Enterprise Account</h3>
              <button type="button" className="crm-drawer-close" onClick={() => setIsAddModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddCustomerSubmit} className="crm-add-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="crm-label">Company Legal Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lockheed Martin Logistics"
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    className="crm-input"
                  />
                </div>
                <div className="form-group">
                  <label className="crm-label">Enterprise Tier</label>
                  <select
                    value={newCustTier}
                    onChange={(e) => setNewCustTier(e.target.value)}
                    className="crm-select-full"
                  >
                    <option value="Platinum">Platinum Enterprise</option>
                    <option value="Gold">Gold Enterprise</option>
                    <option value="Silver">Silver Enterprise</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="crm-label">Billing Terms Agreement</label>
                  <select
                    value={newCustTerms}
                    onChange={(e) => setNewCustTerms(e.target.value)}
                    className="crm-select-full"
                  >
                    <option value="Net 15">Net 15 Days</option>
                    <option value="Net 30">Net 30 Days (Standard)</option>
                    <option value="Net 45">Net 45 Days</option>
                    <option value="Net 60">Net 60 Days</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="crm-label">AP Contact Person</label>
                  <input
                    type="text"
                    placeholder="e.g. Jane Doe (Director of AP)"
                    value={newCustContact}
                    onChange={(e) => setNewCustContact(e.target.value)}
                    className="crm-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="crm-label">Billing Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ap-invoices@company.com"
                  value={newCustEmail}
                  onChange={(e) => setNewCustEmail(e.target.value)}
                  className="crm-input"
                />
              </div>

              <div className="form-group">
                <label className="crm-label">Corporate Remittance & Headquarter Address</label>
                <textarea
                  rows={2}
                  placeholder="e.g. 100 Corporate Parkway, Suite 500, Chicago, IL"
                  value={newCustAddress}
                  onChange={(e) => setNewCustAddress(e.target.value)}
                  className="crm-textarea"
                />
              </div>

              <div className="crm-modal-footer">
                <button type="button" className="crm-btn-cancel" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="crm-btn-primary">
                  <span>Register Customer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
