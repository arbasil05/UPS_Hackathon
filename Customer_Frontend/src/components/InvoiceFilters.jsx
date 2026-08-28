import React from 'react';
import { Search, RotateCcw, Filter, Calendar } from 'lucide-react';
import './InvoiceFilters.css';

export default function InvoiceFilters({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
  dateType,
  setDateType,
  onReset
}) {
  const hasActiveFilters = searchQuery !== '' || statusFilter !== 'ALL' || fromDate !== '' || toDate !== '';

  return (
    <div className="invoice-filters-container">
      {/* Search Input */}
      <div className="filter-group search-group">
        <label htmlFor="search-input" className="filter-label">Search Invoices</label>
        <div className="input-icon-wrapper">
          <Search className="input-icon" size={18} />
          <input
            id="search-input"
            type="text"
            className="filter-input with-icon"
            placeholder="Search by invoice number or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Status Dropdown */}
      <div className="filter-group status-group">
        <label htmlFor="status-select" className="filter-label">Status</label>
        <div className="select-wrapper">
          <select
            id="status-select"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="OVERDUE">Overdue</option>
          </select>
        </div>
      </div>

      {/* Date Type Dropdown */}
      <div className="filter-group status-group">
        <label htmlFor="date-type-select" className="filter-label">Date Type</label>
        <div className="select-wrapper">
          <select
            id="date-type-select"
            className="filter-select"
            value={dateType}
            onChange={(e) => setDateType(e.target.value)}
          >
            <option value="issueDate">Issue Date</option>
            <option value="dueDate">Due Date</option>
          </select>
        </div>
      </div>

      {/* From Date Picker */}
      <div className="filter-group date-group">
        <label htmlFor="from-date-input" className="filter-label">From Date</label>
        <div className="input-icon-wrapper">
          <Calendar className="input-icon" size={16} />
          <input
            id="from-date-input"
            type="date"
            className="filter-input date-input"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
      </div>

      {/* To Date Picker */}
      <div className="filter-group date-group">
        <label htmlFor="to-date-input" className="filter-label">To Date</label>
        <div className="input-icon-wrapper">
          <Calendar className="input-icon" size={16} />
          <input
            id="to-date-input"
            type="date"
            className="filter-input date-input"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </div>

      {/* Reset Filters Button */}
      <div className="filter-actions">
        <button
          id="reset-filters-btn"
          className="btn-reset"
          onClick={onReset}
          disabled={!hasActiveFilters}
          title="Reset all filters to default"
        >
          <RotateCcw size={15} />
          <span>Reset Filters</span>
        </button>
      </div>
    </div>
  );
}
