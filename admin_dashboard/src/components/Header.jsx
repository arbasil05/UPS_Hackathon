import React from 'react';
import { Sun, Moon, Calendar, Menu, ChevronDown } from 'lucide-react';
import './Header.css';

export default function Header({
  theme,
  toggleTheme,
  timeRange,
  setTimeRange,
  onToggleMobileNav
}) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <header className="admin-header">
      {/* Primary Top Row */}
      <div className="header-primary-row">
        <div className="header-left-group">
          {/* Mobile Hamburger Button */}
          <button
            type="button"
            id="admin-mobile-menu-btn"
            className="mobile-hamburger-btn"
            onClick={onToggleMobileNav}
            aria-label="Open admin navigation menu"
            title="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="header-text-block">
            <h1 className="header-greeting">{getGreeting()}, Admin</h1>
            <p className="header-subtitle">Here's what's happening with your billing system today.</p>
          </div>
        </div>

        {/* Desktop Controls & Mobile Theme Toggle */}
        <div className="header-right">
          {/* Date Selector (Desktop) */}
          <div className="date-selector-wrapper desktop-only">
            <Calendar size={15} className="date-icon" />
            <select
              id="admin-date-selector"
              className="date-select"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              aria-label="Select billing analytics date period"
            >
              <option value="30d">Last 30 Days</option>
              <option value="quarter">This Quarter (Q1 2026)</option>
              <option value="year">Fiscal Year 2025–2026</option>
              <option value="all">All Time History</option>
            </select>
            <ChevronDown size={14} className="date-chevron" />
          </div>

          {/* Theme Toggle */}
          <button
            id="admin-theme-toggle-btn"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="theme-icon sun-icon" size={17} />
                <span className="theme-text">Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="theme-icon moon-icon" size={17} />
                <span className="theme-text">Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile-Only Date Range Bar */}
      <div className="header-mobile-bar">
        <div className="date-selector-wrapper mobile-full">
          <Calendar size={15} className="date-icon" />
          <select
            className="date-select"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            aria-label="Select billing analytics date period"
          >
            <option value="30d">Last 30 Days</option>
            <option value="quarter">This Quarter (Q1 2026)</option>
            <option value="year">Fiscal Year 2025–2026</option>
            <option value="all">All Time History</option>
          </select>
          <ChevronDown size={14} className="date-chevron" />
        </div>
      </div>
    </header>
  );
}
