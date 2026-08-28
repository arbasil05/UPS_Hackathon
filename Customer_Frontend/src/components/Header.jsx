import React from 'react';
import { Sun, Moon, Menu } from 'lucide-react';
import './Header.css';

export default function Header({
  theme,
  toggleTheme,
  userName = 'Customer',
  onToggleMobileNav
}) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <header className="dashboard-header">
      <div className="header-left-group">
        {/* Mobile Hamburger Button */}
        <button
          type="button"
          id="mobile-menu-btn"
          className="mobile-hamburger-btn"
          onClick={onToggleMobileNav}
          aria-label="Open navigation menu"
          title="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="header-text-block">
          <h1 className="header-greeting">{getGreeting()}, {userName}</h1>
          <p className="header-subtitle">Manage your invoices and billing information from one place.</p>
        </div>
      </div>

      <div className="header-right">
        {/* Light/Dark Theme Toggle */}
        <button
          id="theme-toggle-btn"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="theme-icon sun-icon" size={18} />
              <span className="theme-text">Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="theme-icon moon-icon" size={18} />
              <span className="theme-text">Dark Mode</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}

