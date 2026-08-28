import React from 'react';
import {
  LayoutDashboard,
  Building2,
  FileText,
  CreditCard,
  BarChart3,
  Users,
  Settings,
  ShieldCheck,
  LogOut,
  Shield,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { adminProfile } from '../data/mockAdminData';
import './Sidebar.css';

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpen = false,
  onClose,
  isCollapsed = false,
  toggleCollapse
}) {
  const navGroups = [
    {
      title: 'Dashboard',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
      ]
    },
    {
      title: 'Management',
      items: [
        { id: 'customers', label: 'Customers', icon: Building2 },
        { id: 'invoices', label: 'Invoices', icon: FileText, badge: '1,284' },
        { id: 'payments', label: 'Payments', icon: CreditCard },
        { id: 'reports', label: 'Reports', icon: BarChart3 }
      ]
    },
    {
      title: 'System',
      items: [
        { id: 'users', label: 'Users', icon: Users },
        { id: 'settings', label: 'Settings', icon: Settings },
        { id: 'audit-logs', label: 'Audit Logs', icon: ShieldCheck }
      ]
    }
  ];

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to sign out from the UPS Smart Billing Admin Portal?')) {
      window.location.reload();
    }
  };

  return (
    <aside
      className={`admin-sidebar ${isOpen ? 'mobile-open' : ''} ${isCollapsed ? 'collapsed' : ''}`}
      aria-label="Admin Navigation Sidebar"
    >
      {/* Brand Section */}
      <div className="sidebar-brand">
        <div className="brand-logo-area">
          <div className="brand-icon-wrapper">
            <Shield className="brand-icon" />
            <div className="brand-badge-letter">UPS</div>
          </div>
          {!isCollapsed && (
            <div className="brand-info">
              <span className="brand-title">UPS Billing</span>
              <span className="brand-subtitle">Admin Portal</span>
            </div>
          )}
        </div>

        {/* Mobile Close Button */}
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label="Close navigation"
          title="Close navigation"
        >
          <X size={20} />
        </button>

        {/* Tablet/Desktop Collapse Toggle */}
        {toggleCollapse && (
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={toggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
      </div>

      {/* Navigation Group Items */}
      <div className="sidebar-nav-container">
        {navGroups.map((group) => (
          <div key={group.title} className="nav-group">
            {!isCollapsed && <span className="nav-group-title">{group.title}</span>}
            <nav className="nav-group-items" aria-label={group.title}>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-btn-${item.id}`}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon className="nav-icon" size={19} />
                    {!isCollapsed && <span className="nav-label">{item.label}</span>}
                    {!isCollapsed && item.badge && (
                      <span className="nav-badge">{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Admin Profile & Logout Section */}
      <div className="sidebar-footer">
        <div className="admin-profile-card" title={isCollapsed ? `${adminProfile.name} (${adminProfile.role})` : undefined}>
          <div className="admin-avatar">{adminProfile.initials}</div>
          {!isCollapsed && (
            <div className="admin-info">
              <span className="admin-name">{adminProfile.name}</span>
              <span className="admin-role">{adminProfile.role}</span>
            </div>
          )}
        </div>

        <button
          id="admin-logout-btn"
          className="logout-button"
          onClick={handleLogout}
          title="Sign out from Admin Portal"
        >
          <LogOut size={18} />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
