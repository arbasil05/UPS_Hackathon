import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import KPICards from './components/KPICards';
import RevenueChart from './components/RevenueChart';
import StatusDonutChart from './components/StatusDonutChart';
import RecentInvoicesTable from './components/RecentInvoicesTable';
import InvoicesView from './components/InvoicesView';
import CustomersView from './components/CustomersView';
import PaymentsView from './components/PaymentsView';
import LoginView from './components/LoginView';
import { useAuth } from './context/AuthContext';
import { billingClient } from './api/client';
import InvoiceInspectorModal from './components/InvoiceInspectorModal';
import InvoiceEditModal from './components/InvoiceEditModal';

import './App.css';

export default function App() {
  const { user, isLoading } = useAuth();

  // Theme Management
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('ups_admin_theme');
    return saved || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ups_admin_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Navigation and State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [timeRange, setTimeRange] = useState('30d');

  // Invoices & Modals
  const [invoices, setInvoices] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, timeRange]);

  const fetchDashboardData = async () => {
    setIsDataLoading(true);
    try {
      const [summaryRes, trendRes, invoicesRes] = await Promise.all([
        billingClient.get('/admin/dashboard/summary'),
        billingClient.get(`/admin/dashboard/revenue-trend?period=${timeRange}`),
        billingClient.get('/invoices?limit=1000')
      ]);

      if (summaryRes.success) {
        setDashboardSummary(summaryRes.data);
      }
      if (trendRes.success) {
        setRevenueTrend(trendRes.data);
      }
      if (invoicesRes.success) {
        setInvoices(invoicesRes.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsDataLoading(false);
    }
  };

  // Auto close mobile nav on tab change & handle keyboard Esc
  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setIsMobileNavOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMobileNavOpen(false);
        setIsInspectorOpen(false);
        setIsEditOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleViewInvoice = (inv) => {
    setSelectedInvoice(inv);
    setIsInspectorOpen(true);
  };

  const handleEditInvoice = (inv) => {
    setEditingInvoice(inv);
    setIsEditOpen(true);
  };

  const handleSaveInvoice = (updatedInvoice) => {
    setInvoices(prev => prev.map(item => item.id === updatedInvoice.id ? updatedInvoice : item));
    if (selectedInvoice && selectedInvoice.id === updatedInvoice.id) {
      setSelectedInvoice(updatedInvoice);
    }
  };

  const handleDownloadPDF = (inv) => {
    window.location.href = `http://localhost:5000/invoices/${inv.id}/pdf`;
  };

  if (isLoading) return <div className="loading-screen">Loading UPS Admin Portal...</div>;
  if (!user) return <LoginView />;

  return (
    <div className={`app-container ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Mobile Backdrop Overlay */}
      <div
        className={`mobile-drawer-backdrop ${isMobileNavOpen ? 'active' : ''}`}
        onClick={() => setIsMobileNavOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleSelectTab}
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
      />

      {/* Main Content Area */}
      <main className="main-content">
        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          timeRange={timeRange}
          setTimeRange={setTimeRange}
          onToggleMobileNav={() => setIsMobileNavOpen(prev => !prev)}
        />

        {/* Dynamic Purpose-Built Workspaces */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-view-stack">
            {isDataLoading ? (
              <div className="loading-state">Loading dashboard analytics...</div>
            ) : (
              <>
                {/* 4 Summary KPI Cards */}
                <KPICards summary={dashboardSummary} />

                {/* 2-Column Analytics: Revenue Trend & Donut Status */}
                <div className="dashboard-grid-two-column">
                  <RevenueChart data={revenueTrend} />
                  <StatusDonutChart summary={dashboardSummary} />
                </div>

                {/* Recent Invoices Table */}
                <RecentInvoicesTable
                  invoices={invoices.slice(0, 10)}
                  onViewInvoice={handleViewInvoice}
                  onEditInvoice={handleEditInvoice}
                  onDownloadPDF={handleDownloadPDF}
                  onViewMore={() => handleSelectTab('invoices')}
                />
              </>
            )}
          </div>
        )}

        {activeTab === 'customers' && (
          <CustomersView />
        )}

        {activeTab === 'invoices' && (
          <InvoicesView
            invoices={invoices}
            onViewInvoice={handleViewInvoice}
            onEditInvoice={handleEditInvoice}
            onDownloadPDF={handleDownloadPDF}
            refreshData={fetchDashboardData}
          />
        )}

        {activeTab === 'payments' && (
          <PaymentsView />
        )}
      </main>

      {/* Invoice Inspector Modal */}
      <InvoiceInspectorModal
        invoice={selectedInvoice}
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        onEdit={handleEditInvoice}
        onDownloadPDF={handleDownloadPDF}
      />

      {/* Invoice Edit Modal */}
      <InvoiceEditModal
        invoice={editingInvoice}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveInvoice}
      />
    </div>
  );
}
