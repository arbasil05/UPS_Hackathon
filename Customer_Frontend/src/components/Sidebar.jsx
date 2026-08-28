import React from 'react';
import { LayoutDashboard, CreditCard, History, User, LogOut, Shield, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpen = false,
  onClose,
  isCollapsed = false,
  toggleCollapse,
  totalInvoices
}) {
  const { user, logout } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'CU';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const displayName = user?.name || 'Customer';
  const companyName = user?.customer?.companyName || user?.name || 'Enterprise Account';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'make-payment', label: 'Make Payment', icon: CreditCard },
    { id: 'payment-history', label: 'Payment History', icon: History },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to sign out from UPS Smart Billing Portal?')) {
      await logout();
    }
  };

  return (
    <aside
      className={`sidebar ${isOpen ? 'mobile-open' : ''} ${isCollapsed ? 'collapsed' : ''}`}
      aria-label="Sidebar Navigation"
    >
      {/* Brand Logo Section */}
      <div className="sidebar-brand">
        <div className="brand-logo-area">
          <div className="brand-icon-wrapper">
            <Shield className="brand-icon" />
            <div className="brand-badge-letter">UPS</div>
          </div>
          {!isCollapsed && (
            <div className="brand-info">
              <span className="brand-title">UPS Billing</span>
              <span className="brand-subtitle">Customer Portal</span>
            </div>
          )}
        </div>

        {/* Mobile Drawer Close Button */}
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label="Close navigation drawer"
          title="Close navigation"
        >
          <X size={20} />
        </button>

        {/* Tablet/Desktop Sidebar Collapse Toggle */}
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

      {/* Main Navigation Items */}
      <nav className="sidebar-nav" aria-label="Main Navigation">
        {navItems.map((item) => {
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
              <Icon className="nav-icon" size={20} />
              {!isCollapsed && <span className="nav-label">{item.label}</span>}
              {!isCollapsed && item.badge && (
                <span className="nav-badge">{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Account / Logout */}
      <div className="sidebar-footer">
        <div className="user-mini-card" title={isCollapsed ? `${displayName} (${companyName})` : undefined}>
          <div className="user-avatar">{getInitials(displayName)}</div>
          {!isCollapsed && (
            <div className="user-info">
              <span className="user-name">{displayName}</span>
              <span className="user-role">{companyName}</span>
            </div>
          )}
        </div>
        <button
          id="logout-btn"
          className="logout-button"
          onClick={handleLogout}
          title="Sign out"
        >
          <LogOut size={18} />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
