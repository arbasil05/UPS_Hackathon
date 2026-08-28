import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Edit3,
  X,
  CheckCircle2,
  User,
  Mail,
  Phone,
  MapPin,
  Lock
} from 'lucide-react';
import { billingClient } from '../api/client';
import './InvoicesView.css';
import './CustomersView.css';

export default function CustomersView() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  // Modal / Drawer States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  // Create Form State
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    address: '',
    phone: ''
  });

  // Edit Form State
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    companyName: '',
    address: '',
    phone: ''
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchCustomers = async (page = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await billingClient.get(`/customers?page=${page}&limit=10`);
      if (res.success) {
        setCustomers(res.data || []);
        if (res.pagination) {
          setPagination(res.pagination);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch customer list');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers(currentPage);
  }, [currentPage]);

  // Client-side search filter over fetched page or search query
  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return customers;
    const q = searchQuery.toLowerCase().trim();
    return customers.filter(c => 
      c.companyName?.toLowerCase().includes(q) ||
      c.user?.name?.toLowerCase().includes(q) ||
      c.user?.email?.toLowerCase().includes(q) ||
      c.id?.toString().includes(q)
    );
  }, [customers, searchQuery]);

  // Handle Create Customer Submit
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await billingClient.post('/customers', createForm);
      if (res.success) {
        setIsCreateOpen(false);
        setCreateForm({ name: '', email: '', password: '', companyName: '', address: '', phone: '' });
        showToast('Customer account created successfully.');
        fetchCustomers(currentPage);
      } else {
        showToast(res.message || 'Failed to create customer.');
      }
    } catch (err) {
      showToast(err.message || 'Error creating customer.');
    }
  };

  // Handle Open Edit Drawer
  const handleOpenEdit = (customer) => {
    setEditingCustomer(customer);
    setEditForm({
      name: customer.user?.name || '',
      email: customer.user?.email || '',
      companyName: customer.companyName || '',
      address: customer.address || '',
      phone: customer.phone || ''
    });
  };

  // Handle Edit Customer Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingCustomer) return;

    try {
      const res = await billingClient.put(`/customers/${editingCustomer.id}`, editForm);
      if (res.success) {
        setEditingCustomer(null);
        showToast('Customer profile updated successfully.');
        fetchCustomers(currentPage);
      } else {
        showToast(res.message || 'Failed to update customer.');
      }
    } catch (err) {
      showToast(err.message || 'Error updating customer.');
    }
  };

  return (
    <div className="invoices-workspace-container">
      {/* Toast Alert Notification */}
      {toastMessage && (
        <div className="invoice-toast-alert" role="alert">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Toolbar Header Card */}
      <div className="invoices-toolbar-card">
        <div className="toolbar-top-row">
          <div>
            <h2 className="workspace-title">Enterprise Accounts & Customer Management</h2>
            <p className="workspace-subtitle">View, create, and manage registered billing accounts across the enterprise</p>
          </div>

          <button
            type="button"
            className="btn-create-invoice"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus size={16} />
            <span>Create New Customer</span>
          </button>
        </div>

        <div className="toolbar-filters-row">
          <div className="inv-search-wrapper" style={{ maxWidth: '400px' }}>
            <Search size={15} className="inv-search-icon" />
            <input
              type="text"
              placeholder="Search by company name, contact name, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="inv-search-input"
            />
          </div>
        </div>
      </div>

      {/* Customers Table Card */}
      <div className="invoices-table-card">
        {isLoading ? (
          <div className="invoices-empty-state">
            <h3>Loading Customer Accounts...</h3>
          </div>
        ) : error ? (
          <div className="invoices-empty-state" style={{ color: 'var(--danger-color)' }}>
            <h3>Error Loading Customers</h3>
            <p>{error}</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="invoices-empty-state">
            <Building2 size={42} className="empty-icon" />
            <h3>No Customer Accounts Found</h3>
            <p>No customer records match your selected search criteria.</p>
          </div>
        ) : (
          <>
            <div className="table-responsive desktop-invoices-table">
              <table className="invoices-main-table" aria-label="Customer Accounts Table">
                <thead>
                  <tr>
                    <th>Customer ID</th>
                    <th>Company Name</th>
                    <th>Primary Contact</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Created Date</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((cust) => (
                    <tr key={cust.id} className="inv-table-row">
                      <td>
                        <span className="inv-mono-id">CUST-{cust.id}</span>
                      </td>
                      <td>
                        <span className="cust-name-text">{cust.companyName || 'Not provided'}</span>
                      </td>
                      <td>
                        <span className="date-sub">{cust.user?.name || 'Unknown'}</span>
                      </td>
                      <td>
                        <span className="date-sub">{cust.user?.email || 'N/A'}</span>
                      </td>
                      <td>
                        <span className="date-sub">{cust.phone || 'Not provided'}</span>
                      </td>
                      <td>
                        <span className="date-sub" title={cust.address || ''}>
                          {cust.address ? (cust.address.length > 25 ? `${cust.address.substring(0, 25)}...` : cust.address) : 'Not provided'}
                        </span>
                      </td>
                      <td>
                        <span className="date-sub">
                          {cust.user?.createdAt ? new Date(cust.user.createdAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="inv-actions-toolbar" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="act-btn btn-inspect"
                            onClick={() => handleOpenEdit(cust)}
                            title="Edit Customer"
                          >
                            <Edit3 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="invoices-pagination">
              <span className="pagination-text">
                Showing <strong>{(currentPage - 1) * pagination.limit + 1}</strong>–<strong>{Math.min(currentPage * pagination.limit, pagination.total)}</strong> of <strong>{pagination.total}</strong> accounts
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

      {/* Create Customer Drawer Modal */}
      {isCreateOpen && (
        <div className="crm-drawer-backdrop" onClick={() => setIsCreateOpen(false)}>
          <div className="crm-modal-dialog max-w-680" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <h3 className="drawer-company-name">Create Enterprise Customer Account</h3>
              <button type="button" className="crm-drawer-close" onClick={() => setIsCreateOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="crm-add-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="crm-label">Contact Name *</label>
                  <input
                    type="text"
                    required
                    className="crm-input"
                    placeholder="Full Name"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="crm-label">Email Address *</label>
                  <input
                    type="email"
                    required
                    className="crm-input"
                    placeholder="user@domain.com"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="crm-label">Account Password *</label>
                  <input
                    type="password"
                    required
                    minLength="6"
                    className="crm-input"
                    placeholder="At least 6 characters"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="crm-label">Company Name</label>
                  <input
                    type="text"
                    className="crm-input"
                    placeholder="Enterprise Company Name"
                    value={createForm.companyName}
                    onChange={(e) => setCreateForm({ ...createForm, companyName: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="crm-label">Phone Number</label>
                  <input
                    type="text"
                    className="crm-input"
                    placeholder="+1 800-555-0199"
                    value={createForm.phone}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="crm-label">Billing Address</label>
                  <input
                    type="text"
                    className="crm-input"
                    placeholder="Full Address"
                    value={createForm.address}
                    onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })}
                  />
                </div>
              </div>

              <div className="crm-modal-footer">
                <button type="button" className="crm-btn-cancel" onClick={() => setIsCreateOpen(false)}>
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

      {/* Edit Customer Drawer Modal */}
      {editingCustomer && (
        <div className="crm-drawer-backdrop" onClick={() => setEditingCustomer(null)}>
          <div className="crm-modal-dialog max-w-680" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <h3 className="drawer-company-name">Edit Customer Account (CUST-{editingCustomer.id})</h3>
              <button type="button" className="crm-drawer-close" onClick={() => setEditingCustomer(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="crm-add-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="crm-label">Contact Name</label>
                  <input
                    type="text"
                    className="crm-input"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="crm-label">Email Address</label>
                  <input
                    type="email"
                    className="crm-input"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="crm-label">Company Name</label>
                  <input
                    type="text"
                    className="crm-input"
                    value={editForm.companyName}
                    onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="crm-label">Phone Number</label>
                  <input
                    type="text"
                    className="crm-input"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="crm-label">Billing Address</label>
                <textarea
                  className="crm-input"
                  rows="3"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                />
              </div>

              <div className="crm-modal-footer">
                <button type="button" className="crm-btn-cancel" onClick={() => setEditingCustomer(null)}>
                  Cancel
                </button>
                <button type="submit" className="crm-btn-primary">
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
