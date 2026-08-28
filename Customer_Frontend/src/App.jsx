import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import InvoiceFilters from './components/InvoiceFilters';
import InvoiceTable from './components/InvoiceTable';
import Pagination from './components/Pagination';
import InvoiceModal from './components/InvoiceModal';
import ProfileView from './components/ProfileView';
import MakePaymentView from './components/MakePaymentView';
import PaymentHistoryView from './components/PaymentHistoryView';
import { useAuth } from './context/AuthContext';
import LoginView from './components/LoginView';
import { billingClient } from './api/client';

export default function App() {
  const { user, isLoading, logout } = useAuth();

  // Theme State (Default dark)
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('ups_billing_theme') || 'dark';
  });

  // Active Navigation Tab: 'dashboard', 'make-payment', 'payment-history', 'profile'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [preSelectedInvoiceId, setPreSelectedInvoiceId] = useState(null);

  const [invoices, setInvoices] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [invoiceError, setInvoiceError] = useState(null);

  // Responsive Navigation States
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Close mobile nav on escape key or resize
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isMobileNavOpen) {
        setIsMobileNavOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768 && isMobileNavOpen) {
        setIsMobileNavOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isMobileNavOpen]);

  // Tab change handler (closes drawer on mobile)
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setIsMobileNavOpen(false);
  };

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [dateType, setDateType] = useState('issueDate');
  const [appliedDateRange, setAppliedDateRange] = useState({ from: '', to: '', type: 'issueDate' });

  // Sorting State
  const [sortConfig, setSortConfig] = useState({ key: 'issueDate', direction: 'desc' });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modal State
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sync theme with DOM document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ups_billing_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setFromDate('');
    setToDate('');
    setDateType('issueDate');
    setAppliedDateRange({ from: '', to: '', type: 'issueDate' });
    setCurrentPage(1);
  };

  const handleDateTypeChange = (newType) => {
    setDateType(newType);
    if (appliedDateRange.from && appliedDateRange.to) {
      setAppliedDateRange(prev => ({ ...prev, type: newType }));
      setCurrentPage(1);
    }
  };

  const handleToDateChange = (newToDate) => {
    if (!newToDate) {
      setToDate('');
      return;
    }

    if (!fromDate) {
      alert("Please select a From Date first.");
      return;
    }

    const from = new Date(fromDate);
    const to = new Date(newToDate);
    if (from > to) {
      alert("From date cannot be later than To date.");
      return;
    }

    setToDate(newToDate);
    setAppliedDateRange({ from: fromDate, to: newToDate, type: dateType });
    setCurrentPage(1);
  };

  // Sort handler
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Direct Pay Trigger for an invoice
  const handlePayInvoice = (invoiceId) => {
    setPreSelectedInvoiceId(invoiceId);
    setActiveTab('make-payment');
    setIsModalOpen(false);
  };

  const fetchInvoices = useCallback(async () => {
    if (!user) return;
    setLoadingInvoices(true);
    try {
      // Build query string based on filters
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (searchQuery) params.append('search', searchQuery);
      if (appliedDateRange.from) params.append('fromDate', appliedDateRange.from);
      if (appliedDateRange.to) params.append('toDate', appliedDateRange.to);
      if (appliedDateRange.type) params.append('dateType', appliedDateRange.type);
      // Backend expects page/limit for pagination, but for now we might fetch all if backend doesn't paginate heavily, or we pass page
      params.append('page', currentPage);
      params.append('limit', pageSize);
      if (sortConfig.key) {
         params.append('sortBy', sortConfig.key);
         params.append('sortOrder', sortConfig.direction);
      }

      const response = await billingClient.get(`/invoices?${params.toString()}`);
      if (response.success) {
        setInvoices(response.data || []);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      }
    } catch (err) {
      setInvoiceError(err.message);
    } finally {
      setLoadingInvoices(false);
    }
  }, [user, statusFilter, searchQuery, appliedDateRange.from, appliedDateRange.to, appliedDateRange.type, currentPage, pageSize, sortConfig]);

  const fetchDashboardSummary = useCallback(async () => {
    if (!user) return;
    try {
      const response = await billingClient.get('/admin/dashboard/customer-summary');
      if (response.success) {
        setDashboardSummary(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard summary:', err);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchInvoices();
      fetchDashboardSummary();
    }
  }, [fetchInvoices, fetchDashboardSummary, user]);

  // Download Individual Invoice PDF
  const handleDownloadPDF = (invoice) => {
    const url = `${import.meta.env.VITE_BILLING_API_URL || 'http://localhost:5000'}/invoices/${invoice.id}/pdf`;
    window.open(url, '_blank');
  };

  if (isLoading) {
    return <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', color: 'white' }}>Loading Application...</div>;
  }

  if (!user) {
    return <LoginView />;
  }

  // Open Invoice Preview Modal
  const handleViewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setIsModalOpen(true);
  };

  // Close Invoice Modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedInvoice(null);
  };

  return (
    <div className={`app-container ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Mobile Drawer Backdrop Overlay */}
      <div
        className={`mobile-drawer-backdrop ${isMobileNavOpen ? 'active' : ''}`}
        onClick={() => setIsMobileNavOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
        totalInvoices={pagination.total}
      />

      {/* Main Content Workspace */}
      <main className="main-content">
        {/* Header with Greeting, Theme Toggle, and Mobile Menu Button */}
        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          userName={user.name ? user.name.split(' ')[0] : 'Customer'}
          onToggleMobileNav={() => setIsMobileNavOpen(prev => !prev)}
          isSidebarCollapsed={isSidebarCollapsed}
          toggleSidebarCollapse={() => setIsSidebarCollapsed(prev => !prev)}
          onLogout={logout}
        />

        {/* Dynamic Route View Rendering */}
        {activeTab === 'profile' && (
          <ProfileView />
        )}

        {activeTab === 'make-payment' && (
          <MakePaymentView
            preSelectedInvoiceId={preSelectedInvoiceId}
            onPaymentComplete={(targetTab) => {
              setPreSelectedInvoiceId(null);
              // After success/failed the component can request a specific tab
              setActiveTab(targetTab || 'dashboard');
              // Re-fetch invoices so dashboard reflects the newly PAID invoice
              fetchInvoices();
              fetchDashboardSummary();
            }}
          />
        )}

        {activeTab === 'payment-history' && (
          <PaymentHistoryView
            onMakePaymentClick={() => setActiveTab('make-payment')}
          />
        )}

        {activeTab === 'dashboard' && (
          <>
            {/* KPI Summary Cards */}
            <SummaryCards summary={dashboardSummary} loading={loadingInvoices} />

            {/* Invoice Management Workspace Section */}
            <section className="invoice-management-section" aria-label="Invoice Management">
              {/* Filter Toolbar */}
              <InvoiceFilters
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                fromDate={fromDate}
                setFromDate={setFromDate}
                toDate={toDate}
                setToDate={handleToDateChange}
                dateType={dateType}
                setDateType={handleDateTypeChange}
                onReset={handleResetFilters}
              />

              {/* Invoice Data Table */}
              <InvoiceTable
                invoices={invoices}
                loading={loadingInvoices}
                error={invoiceError}
                onViewInvoice={handleViewInvoice}
                onDownloadPDF={handleDownloadPDF}
                onPayInvoice={handlePayInvoice}
                sortConfig={sortConfig}
                onSort={handleSort}
              />

              {/* Pagination Controls */}
              <Pagination
                currentPage={currentPage}
                totalPages={pagination.totalPages || 1}
                totalItems={pagination.total || 0}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
              />
            </section>
          </>
        )}
      </main>

      {/* Invoice Details Modal */}
      <InvoiceModal
        invoice={selectedInvoice}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onDownloadPDF={handleDownloadPDF}
        onPayInvoice={handlePayInvoice}
      />
    </div>
  );
}
