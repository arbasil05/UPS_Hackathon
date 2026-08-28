import React, { useState, useEffect, useMemo } from 'react';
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
import { initialInvoices, customerProfile } from './data/mockInvoices';
import { generateInvoicePDF } from './utils/pdfGenerator';

export default function App() {
  // Theme State (Default dark)
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('ups_billing_theme') || 'dark';
  });

  // Active Navigation Tab: 'dashboard', 'invoices', 'make-payment', 'payment-history', 'profile'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [preSelectedInvoiceId, setPreSelectedInvoiceId] = useState(null);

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

  // Filter & Sort Invoices
  const filteredAndSortedInvoices = useMemo(() => {
    let result = [...initialInvoices];

    // Filter by text search (invoice number or description)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(inv =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.description.toLowerCase().includes(q)
      );
    }

    // Filter by status
    if (statusFilter !== 'ALL') {
      result = result.filter(inv => inv.status === statusFilter);
    }

    // Filter by Date Range
    if (fromDate) {
      result = result.filter(inv => inv.issueDate >= fromDate);
    }
    if (toDate) {
      result = result.filter(inv => inv.issueDate <= toDate);
    }

    // Sorting
    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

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
  }, [searchQuery, statusFilter, fromDate, toDate, sortConfig]);

  // Adjust page if filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, fromDate, toDate]);

  // Paginated Slices
  const totalItems = filteredAndSortedInvoices.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedInvoices = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSortedInvoices.slice(start, start + pageSize);
  }, [filteredAndSortedInvoices, currentPage, pageSize]);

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

  // Download Individual Invoice PDF
  const handleDownloadPDF = (invoice) => {
    generateInvoicePDF(invoice);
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
      />

      {/* Main Content Workspace */}
      <main className="main-content">
        {/* Header with Greeting, Theme Toggle, and Mobile Menu Button */}
        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          userName={customerProfile.name.split(' ')[0]}
          onToggleMobileNav={() => setIsMobileNavOpen(prev => !prev)}
          isSidebarCollapsed={isSidebarCollapsed}
          toggleSidebarCollapse={() => setIsSidebarCollapsed(prev => !prev)}
        />

        {/* Dynamic Route View Rendering */}
        {activeTab === 'profile' && (
          <ProfileView />
        )}

        {activeTab === 'make-payment' && (
          <MakePaymentView
            preSelectedInvoiceId={preSelectedInvoiceId}
            onPaymentComplete={() => {
              setPreSelectedInvoiceId(null);
            }}
          />
        )}

        {activeTab === 'payment-history' && (
          <PaymentHistoryView
            onMakePaymentClick={() => setActiveTab('make-payment')}
          />
        )}

        {(activeTab === 'dashboard' || activeTab === 'invoices') && (
          <>
            {/* KPI Summary Cards */}
            <SummaryCards invoices={initialInvoices} />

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
                setToDate={setToDate}
                onReset={handleResetFilters}
              />

              {/* Invoice Data Table */}
              <InvoiceTable
                invoices={paginatedInvoices}
                onViewInvoice={handleViewInvoice}
                onDownloadPDF={handleDownloadPDF}
                onPayInvoice={handlePayInvoice}
                sortConfig={sortConfig}
                onSort={handleSort}
              />

              {/* Pagination Controls */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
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
