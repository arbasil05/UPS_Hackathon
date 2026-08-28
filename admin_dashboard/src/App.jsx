import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import KPICards from './components/KPICards';
import RevenueChart from './components/RevenueChart';
import StatusDonutChart from './components/StatusDonutChart';
import TopCustomersWidget from './components/TopCustomersWidget';
import PaymentOverviewWidget from './components/PaymentOverviewWidget';
import RecentInvoicesTable from './components/RecentInvoicesTable';
import InvoicesView from './components/InvoicesView';
import CustomersView from './components/CustomersView';
import PaymentsView from './components/PaymentsView';
import ReportsView from './components/ReportsView';
import UsersView from './components/UsersView';
import SettingsView from './components/SettingsView';
import AuditLogsView from './components/AuditLogsView';
import InvoiceInspectorModal from './components/InvoiceInspectorModal';
import InvoiceEditModal from './components/InvoiceEditModal';

import { mockAdminInvoices, topCustomersList, kpiMetricsData, revenueTimeSeries, invoiceStatusDistribution } from './data/mockAdminData';
import { generateAdminInvoicePDF } from './utils/pdfGenerator';
import './App.css';

export default function App() {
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
  const [invoices, setInvoices] = useState(mockAdminInvoices);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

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
    generateAdminInvoicePDF(inv);
  };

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
            {/* 4 Summary KPI Cards */}
            <KPICards data={kpiMetricsData} />

            {/* 2-Column Analytics: Revenue Trend & Donut Status */}
            <div className="dashboard-grid-two-column">
              <RevenueChart data={revenueTimeSeries} />
              <StatusDonutChart data={invoiceStatusDistribution} />
            </div>

            {/* 2-Column Intelligence: Top Customers & Payment Overview */}
            <div className="dashboard-grid-two-column">
              <TopCustomersWidget
                customers={topCustomersList}
                onSelectCustomer={() => handleSelectTab('customers')}
              />
              <PaymentOverviewWidget />
            </div>

            {/* Recent Invoices Table */}
            <RecentInvoicesTable
              invoices={invoices}
              onViewInvoice={handleViewInvoice}
              onEditInvoice={handleEditInvoice}
              onDownloadPDF={handleDownloadPDF}
            />
          </div>
        )}

        {activeTab === 'customers' && (
          <CustomersView
            onCreateInvoiceForCustomer={(cust) => {
              setActiveTab('invoices');
            }}
          />
        )}

        {activeTab === 'invoices' && (
          <InvoicesView
            invoices={invoices}
            onViewInvoice={handleViewInvoice}
            onEditInvoice={handleEditInvoice}
            onDownloadPDF={handleDownloadPDF}
          />
        )}

        {activeTab === 'payments' && (
          <PaymentsView />
        )}

        {activeTab === 'reports' && (
          <ReportsView />
        )}

        {activeTab === 'users' && (
          <UsersView />
        )}

        {activeTab === 'settings' && (
          <SettingsView />
        )}

        {activeTab === 'audit-logs' && (
          <AuditLogsView />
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
