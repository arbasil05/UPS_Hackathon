import React, { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Shield,
  Key,
  Ban,
  CheckCircle,
  Eye,
  Edit3,
  Search,
  Filter,
  X,
  CheckCircle2,
  Lock,
  Mail,
  Building
} from 'lucide-react';
import { mockUsersList } from '../data/mockAdminData';
import './UsersView.css';

export default function UsersView() {
  const [users, setUsers] = useState(mockUsersList);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals & Drawers
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [selectedUserForPerms, setSelectedUserForPerms] = useState(null);
  const [userToDisable, setUserToDisable] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // New User Form State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('Revenue Analyst');
  const [newDept, setNewDept] = useState('Global Revenue & Billing Operations');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const q = search.toLowerCase().trim();
      const matchesSearch = !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q);

      const matchesRole = roleFilter === 'ALL' || u.role.includes(roleFilter);
      const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const handleResetPassword = (user) => {
    showToast(`Password reset link dispatched to ${user.email}`);
  };

  const handleToggleStatus = (user) => {
    const nextStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: nextStatus } : u));
    setUserToDisable(null);
    showToast(`User ${user.name} is now ${nextStatus}`);
  };

  const handleAddUserSubmit = (e) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    const newUser = {
      id: `USR-0${users.length + 1}`,
      name: newName,
      email: newEmail,
      role: newRole,
      department: newDept,
      lastLogin: 'Just now',
      status: 'ACTIVE',
      permissions: ['Read-Only Analytics', 'Report Generation', 'Customer Inquiries']
    };

    setUsers(prev => [newUser, ...prev]);
    setIsAddUserOpen(false);
    setNewName('');
    setNewEmail('');
    showToast(`Administrator invitation sent to ${newEmail}`);
  };

  return (
    <div className="users-admin-container">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="users-toast-alert" role="alert">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Toolbar Header */}
      <div className="users-toolbar-card">
        <div className="users-toolbar-header">
          <div>
            <h2 className="users-title">Administrator & Operator Directory</h2>
            <p className="users-subtitle">Role-based access control (RBAC), security credentials, and department assignments</p>
          </div>

          <button
            type="button"
            className="btn-add-admin"
            onClick={() => setIsAddUserOpen(true)}
          >
            <UserPlus size={16} />
            <span>Invite New Administrator</span>
          </button>
        </div>

        <div className="users-filters-bar">
          <div className="user-search-wrapper">
            <Search size={15} className="user-search-icon" />
            <input
              type="text"
              placeholder="Search user by name, email, or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="user-search-input"
            />
          </div>

          <div className="user-filters-group">
            <div className="user-select-wrapper">
              <Shield size={13} className="user-select-icon" />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="user-select"
                aria-label="Filter by Role"
              >
                <option value="ALL">All Roles</option>
                <option value="Finance Admin">Finance Admin</option>
                <option value="Manager">Billing Manager</option>
                <option value="Analyst">Revenue Analyst</option>
                <option value="Compliance">Compliance Officer</option>
              </select>
            </div>

            <div className="user-select-wrapper">
              <Filter size={13} className="user-select-icon" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="user-select"
                aria-label="Filter by Status"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Users Table Card */}
      <div className="users-table-card">
        {filteredUsers.length === 0 ? (
          <div className="users-empty-state">
            <Users size={42} className="empty-icon" />
            <h3>No Administrators Found</h3>
            <p>No users match your current filter or search criteria.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table (≥768px) */}
            <div className="table-responsive desktop-users-table">
              <table className="users-main-table" aria-label="Administrators Table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email Address</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Last Login</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="u-avatar-cell">
                          <div className="u-circle">{u.name.split(' ').map(n=>n[0]).join('')}</div>
                          <div className="u-name-col">
                            <strong className="u-name">{u.name}</strong>
                            <span className="u-id-sub">{u.id}</span>
                          </div>
                        </div>
                      </td>
                      <td><span className="u-email">{u.email}</span></td>
                      <td>
                        <span className="role-pill">
                          <Shield size={12} />
                          <span>{u.role}</span>
                        </span>
                      </td>
                      <td><span className="u-dept">{u.department}</span></td>
                      <td><span className="u-time">{u.lastLogin}</span></td>
                      <td>
                        <span className={`status-dot-badge ${u.status.toLowerCase()}`}>
                          <span className="dot" />
                          {u.status}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="user-actions-row">
                          <button
                            type="button"
                            className="u-act-btn"
                            onClick={() => setSelectedUserForPerms(u)}
                            title="View granular permissions"
                          >
                            <Eye size={14} />
                            <span>Perms</span>
                          </button>
                          <button
                            type="button"
                            className="u-act-btn"
                            onClick={() => handleResetPassword(u)}
                            title="Reset password"
                          >
                            <Key size={14} />
                          </button>
                          <button
                            type="button"
                            className={`u-act-btn ${u.status === 'ACTIVE' ? 'btn-disable' : 'btn-enable'}`}
                            onClick={() => setUserToDisable(u)}
                            title={u.status === 'ACTIVE' ? 'Disable administrator' : 'Enable administrator'}
                          >
                            <Ban size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards (<768px) */}
            <div className="mobile-users-cards-list">
              {filteredUsers.map((u) => (
                <div key={u.id} className="mobile-user-card">
                  <div className="m-user-top">
                    <div className="u-avatar-cell">
                      <div className="u-circle">{u.name.split(' ').map(n=>n[0]).join('')}</div>
                      <div>
                        <strong className="u-name">{u.name}</strong>
                        <span className="u-email">{u.email}</span>
                      </div>
                    </div>
                    <span className={`status-dot-badge ${u.status.toLowerCase()}`}>
                      <span className="dot" />
                      {u.status}
                    </span>
                  </div>

                  <div className="m-user-meta-box">
                    <div>
                      <span className="meta-label">Role:</span>
                      <span className="meta-val">{u.role}</span>
                    </div>
                    <div>
                      <span className="meta-label">Department:</span>
                      <span className="meta-val">{u.department}</span>
                    </div>
                    <div>
                      <span className="meta-label">Last Login:</span>
                      <span className="meta-val">{u.lastLogin}</span>
                    </div>
                  </div>

                  <div className="m-user-actions-row">
                    <button
                      type="button"
                      className="m-u-btn"
                      onClick={() => setSelectedUserForPerms(u)}
                    >
                      <Eye size={14} />
                      <span>Permissions</span>
                    </button>
                    <button
                      type="button"
                      className="m-u-btn"
                      onClick={() => handleResetPassword(u)}
                    >
                      <Key size={14} />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      className={`m-u-btn ${u.status === 'ACTIVE' ? 'btn-disable' : ''}`}
                      onClick={() => setUserToDisable(u)}
                    >
                      <Ban size={14} />
                      <span>{u.status === 'ACTIVE' ? 'Disable' : 'Enable'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Permissions Slide-Over Drawer */}
      {selectedUserForPerms && (
        <div className="crm-drawer-backdrop" onClick={() => setSelectedUserForPerms(null)} role="dialog" aria-modal="true">
          <div className="crm-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <div className="drawer-title-area">
                <div className="crm-avatar-large">
                  {selectedUserForPerms.name.split(' ').map(n=>n[0]).join('')}
                </div>
                <div>
                  <h3 className="drawer-company-name">{selectedUserForPerms.name}</h3>
                  <p className="drawer-cust-id">{selectedUserForPerms.role} • {selectedUserForPerms.department}</p>
                </div>
              </div>

              <button
                type="button"
                className="crm-drawer-close"
                onClick={() => setSelectedUserForPerms(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="crm-drawer-body">
              <div className="drawer-section">
                <span className="drawer-section-heading">Granted Access Permissions</span>
                <div className="drawer-info-card">
                  {(selectedUserForPerms.permissions || []).map((perm, idx) => (
                    <div key={idx} className="perm-item-row">
                      <CheckCircle2 size={16} className="text-success" />
                      <span className="perm-name">{perm}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="drawer-section">
                <span className="drawer-section-heading">Security Credentials</span>
                <div className="drawer-info-card">
                  <div className="drawer-info-row">
                    <Lock size={15} className="drawer-icon" />
                    <span><strong>MFA Policy:</strong> Hardware Security Key / TOTP Authenticator Active</span>
                  </div>
                  <div className="drawer-info-row">
                    <Mail size={15} className="drawer-icon" />
                    <span><strong>Corporate SSO:</strong> Microsoft Entra ID (UPS Corporate Domain)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="crm-drawer-footer">
              <button
                type="button"
                className="crm-btn-primary"
                onClick={() => setSelectedUserForPerms(null)}
              >
                Close Permissions Viewer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disable Confirmation Dialog */}
      {userToDisable && (
        <div className="crm-drawer-backdrop" onClick={() => setUserToDisable(null)}>
          <div className="crm-modal-dialog max-w-480" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <h3 className="drawer-company-name">
                {userToDisable.status === 'ACTIVE' ? 'Disable Administrator Access?' : 'Enable Administrator Access?'}
              </h3>
              <button type="button" className="crm-drawer-close" onClick={() => setUserToDisable(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="confirm-body">
              <p>
                Are you sure you want to {userToDisable.status === 'ACTIVE' ? 'revoke login access' : 'restore active credentials'} for <strong>{userToDisable.name}</strong> ({userToDisable.email})?
              </p>
            </div>

            <div className="crm-modal-footer">
              <button type="button" className="crm-btn-cancel" onClick={() => setUserToDisable(null)}>
                Cancel
              </button>
              <button
                type="button"
                className={userToDisable.status === 'ACTIVE' ? 'btn-danger-confirm' : 'crm-btn-primary'}
                onClick={() => handleToggleStatus(userToDisable)}
              >
                {userToDisable.status === 'ACTIVE' ? 'Confirm Revocation' : 'Restore Access'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {isAddUserOpen && (
        <div className="crm-drawer-backdrop" onClick={() => setIsAddUserOpen(false)}>
          <div className="crm-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="crm-drawer-header">
              <h3 className="drawer-company-name">Invite Finance Administrator</h3>
              <button type="button" className="crm-drawer-close" onClick={() => setIsAddUserOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="crm-add-form">
              <div className="form-group">
                <label className="crm-label">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jonathan Hayes"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="crm-input"
                />
              </div>

              <div className="form-group">
                <label className="crm-label">UPS Corporate Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. j.hayes@ups.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="crm-input"
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="crm-label">Administrative Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="crm-select-full"
                  >
                    <option value="Senior Finance Admin">Senior Finance Admin</option>
                    <option value="Billing Operations Manager">Billing Operations Manager</option>
                    <option value="Revenue Analyst">Revenue Analyst</option>
                    <option value="Compliance Officer">Compliance Officer</option>
                    <option value="Support Specialist">Support Specialist</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="crm-label">Department Assignment</label>
                  <select
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="crm-select-full"
                  >
                    <option value="Global Revenue & Billing Operations">Global Revenue & Billing</option>
                    <option value="Commercial Freight Logistics">Commercial Freight Logistics</option>
                    <option value="Financial Planning & Analysis">FP&A</option>
                    <option value="Regulatory & Trade Governance">Regulatory Governance</option>
                  </select>
                </div>
              </div>

              <div className="crm-modal-footer">
                <button type="button" className="crm-btn-cancel" onClick={() => setIsAddUserOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="crm-btn-primary">
                  <span>Send Administrator Invite</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
