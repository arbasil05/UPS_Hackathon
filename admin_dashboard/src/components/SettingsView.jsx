import React, { useState } from 'react';
import {
  Settings,
  DollarSign,
  CreditCard,
  FileText,
  Globe,
  Bell,
  Shield,
  Save,
  CheckCircle2,
  Lock,
  Mail,
  Zap,
  Clock
} from 'lucide-react';
import './SettingsView.css';

export default function SettingsView() {
  const [savedCards, setSavedCards] = useState({});

  // 1. Billing Configuration
  const [defaultTerms, setDefaultTerms] = useState('Net 30');
  const [gracePeriod, setGracePeriod] = useState('5');
  const [autoInvoicing, setAutoInvoicing] = useState(true);

  // 2. Payment Configuration
  const [autoSettleACH, setAutoSettleACH] = useState(true);
  const [retryThreshold, setRetryThreshold] = useState('3');
  const [treasuryBank, setTreasuryBank] = useState('JPMorgan Chase Bank, N.A. (Primary)');

  // 3. Invoice Settings
  const [invoicePrefix, setInvoicePrefix] = useState('INV-YYYY');
  const [autoTaxRate, setAutoTaxRate] = useState('8.0');
  const [lateFeePercent, setLateFeePercent] = useState('1.5');

  // 4. Currency & Localization
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [dateFormat, setDateFormat] = useState('YYYY-MM-DD');
  const [timezone, setTimezone] = useState('America/New_York (EST/EDT)');

  // 5. Email Notifications
  const [emailOverdueReminders, setEmailOverdueReminders] = useState(true);
  const [emailClearanceReceipts, setEmailClearanceReceipts] = useState(true);
  const [dailyAdminDigest, setDailyAdminDigest] = useState(true);

  // 6. Security & Compliance
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [enforceMFA, setEnforceMFA] = useState(true);
  const [ipRestrictedMode, setIpRestrictedMode] = useState(false);

  const handleSaveSection = (sectionKey) => {
    setSavedCards(prev => ({ ...prev, [sectionKey]: true }));
    setTimeout(() => {
      setSavedCards(prev => ({ ...prev, [sectionKey]: false }));
    }, 2500);
  };

  return (
    <div className="settings-grouped-container">
      {/* Contextual Header */}
      <div className="settings-header-card">
        <div>
          <h2 className="settings-title">Billing & Treasury System Settings</h2>
          <p className="settings-subtitle">Configure automated billing agreements, gateway clearance rules, and security controls</p>
        </div>
      </div>

      {/* 6 Grouped Cards Grid */}
      <div className="settings-six-cards-grid">
        {/* 1. Billing Configuration */}
        <div className="settings-panel-card">
          <div className="panel-header">
            <div className="panel-icon-wrap">
              <DollarSign size={18} />
            </div>
            <div>
              <h3 className="panel-title">Billing Configuration</h3>
              <p className="panel-sub">Default enterprise credit agreements & terms</p>
            </div>
          </div>

          <div className="panel-body">
            <div className="panel-field">
              <label className="field-label">Standard Payment Terms</label>
              <select
                value={defaultTerms}
                onChange={(e) => setDefaultTerms(e.target.value)}
                className="panel-select"
              >
                <option value="Net 15">Net 15 Days</option>
                <option value="Net 30">Net 30 Days (Commercial Standard)</option>
                <option value="Net 45">Net 45 Days (Enterprise Large)</option>
                <option value="Net 60">Net 60 Days (Custom Term)</option>
              </select>
            </div>

            <div className="panel-field">
              <label className="field-label">Grace Period (Days Before Penalty)</label>
              <input
                type="number"
                min="0"
                max="30"
                value={gracePeriod}
                onChange={(e) => setGracePeriod(e.target.value)}
                className="panel-input"
              />
            </div>

            <label className="panel-toggle-row">
              <input
                type="checkbox"
                checked={autoInvoicing}
                onChange={(e) => setAutoInvoicing(e.target.checked)}
                className="panel-checkbox"
              />
              <div className="toggle-text-block">
                <span className="toggle-label">Automatic Monthly Invoicing Cycle</span>
                <span className="toggle-desc">Generate statements automatically on the 1st of each calendar month.</span>
              </div>
            </label>
          </div>

          <div className="panel-footer">
            {savedCards.billing && (
              <span className="save-confirm-tag"><CheckCircle2 size={14} /> Saved</span>
            )}
            <button
              type="button"
              className="panel-save-btn"
              onClick={() => handleSaveSection('billing')}
            >
              <Save size={14} />
              <span>Save Billing</span>
            </button>
          </div>
        </div>

        {/* 2. Payment Configuration */}
        <div className="settings-panel-card">
          <div className="panel-header">
            <div className="panel-icon-wrap">
              <CreditCard size={18} />
            </div>
            <div>
              <h3 className="panel-title">Payment Configuration</h3>
              <p className="panel-sub">Automated clearing house & gateway routing</p>
            </div>
          </div>

          <div className="panel-body">
            <label className="panel-toggle-row">
              <input
                type="checkbox"
                checked={autoSettleACH}
                onChange={(e) => setAutoSettleACH(e.target.checked)}
                className="panel-checkbox"
              />
              <div className="toggle-text-block">
                <span className="toggle-label">Automated Scheduled ACH Debits</span>
                <span className="toggle-desc">Trigger automatic electronic clearance on the invoice due date.</span>
              </div>
            </label>

            <div className="panel-field">
              <label className="field-label">Failed Clearing Auto-Retry Limit</label>
              <select
                value={retryThreshold}
                onChange={(e) => setRetryThreshold(e.target.value)}
                className="panel-select"
              >
                <option value="1">1 Retry Attempt</option>
                <option value="2">2 Retry Attempts</option>
                <option value="3">3 Retry Attempts (Recommended)</option>
              </select>
            </div>

            <div className="panel-field">
              <label className="field-label">Treasury Settlement Account</label>
              <input
                type="text"
                value={treasuryBank}
                onChange={(e) => setTreasuryBank(e.target.value)}
                className="panel-input"
              />
            </div>
          </div>

          <div className="panel-footer">
            {savedCards.payment && (
              <span className="save-confirm-tag"><CheckCircle2 size={14} /> Saved</span>
            )}
            <button
              type="button"
              className="panel-save-btn"
              onClick={() => handleSaveSection('payment')}
            >
              <Save size={14} />
              <span>Save Payment</span>
            </button>
          </div>
        </div>

        {/* 3. Invoice Settings */}
        <div className="settings-panel-card">
          <div className="panel-header">
            <div className="panel-icon-wrap">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="panel-title">Invoice Settings</h3>
              <p className="panel-sub">Numbering format, tax rates & late penalties</p>
            </div>
          </div>

          <div className="panel-body">
            <div className="panel-field">
              <label className="field-label">Invoice Serial Pattern</label>
              <input
                type="text"
                value={invoicePrefix}
                onChange={(e) => setInvoicePrefix(e.target.value)}
                className="panel-input font-mono"
              />
            </div>

            <div className="panel-field">
              <label className="field-label">Standard Aviation Tax & Surcharge Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={autoTaxRate}
                onChange={(e) => setAutoTaxRate(e.target.value)}
                className="panel-input"
              />
            </div>

            <div className="panel-field">
              <label className="field-label">Monthly Late Fee Interest Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={lateFeePercent}
                onChange={(e) => setLateFeePercent(e.target.value)}
                className="panel-input"
              />
            </div>
          </div>

          <div className="panel-footer">
            {savedCards.invoice && (
              <span className="save-confirm-tag"><CheckCircle2 size={14} /> Saved</span>
            )}
            <button
              type="button"
              className="panel-save-btn"
              onClick={() => handleSaveSection('invoice')}
            >
              <Save size={14} />
              <span>Save Invoices</span>
            </button>
          </div>
        </div>

        {/* 4. Currency & Localization */}
        <div className="settings-panel-card">
          <div className="panel-header">
            <div className="panel-icon-wrap">
              <Globe size={18} />
            </div>
            <div>
              <h3 className="panel-title">Currency & Localization</h3>
              <p className="panel-sub">Regional formats, exchange rates & timezones</p>
            </div>
          </div>

          <div className="panel-body">
            <div className="panel-field">
              <label className="field-label">Base Treasury Currency</label>
              <select
                value={baseCurrency}
                onChange={(e) => setBaseCurrency(e.target.value)}
                className="panel-select"
              >
                <option value="USD">USD — United States Dollar ($)</option>
                <option value="EUR">EUR — Euro (€)</option>
                <option value="GBP">GBP — British Pound (£)</option>
              </select>
            </div>

            <div className="panel-field">
              <label className="field-label">Standard Date Display Format</label>
              <select
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                className="panel-select"
              >
                <option value="YYYY-MM-DD">ISO Format (YYYY-MM-DD)</option>
                <option value="MM/DD/YYYY">US Format (MM/DD/YYYY)</option>
                <option value="DD/MM/YYYY">European Format (DD/MM/YYYY)</option>
              </select>
            </div>

            <div className="panel-field">
              <label className="field-label">Operational Timezone</label>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="panel-input"
              />
            </div>
          </div>

          <div className="panel-footer">
            {savedCards.localization && (
              <span className="save-confirm-tag"><CheckCircle2 size={14} /> Saved</span>
            )}
            <button
              type="button"
              className="panel-save-btn"
              onClick={() => handleSaveSection('localization')}
            >
              <Save size={14} />
              <span>Save Locale</span>
            </button>
          </div>
        </div>

        {/* 5. Email Notifications */}
        <div className="settings-panel-card">
          <div className="panel-header">
            <div className="panel-icon-wrap">
              <Bell size={18} />
            </div>
            <div>
              <h3 className="panel-title">Email Notifications</h3>
              <p className="panel-sub">Automated alerts, overdue notices & summaries</p>
            </div>
          </div>

          <div className="panel-body">
            <label className="panel-toggle-row">
              <input
                type="checkbox"
                checked={emailOverdueReminders}
                onChange={(e) => setEmailOverdueReminders(e.target.checked)}
                className="panel-checkbox"
              />
              <div className="toggle-text-block">
                <span className="toggle-label">Automated Overdue Payment Reminders</span>
                <span className="toggle-desc">Send automated reminder emails on 3 days prior and 1 day overdue.</span>
              </div>
            </label>

            <label className="panel-toggle-row">
              <input
                type="checkbox"
                checked={emailClearanceReceipts}
                onChange={(e) => setEmailClearanceReceipts(e.target.checked)}
                className="panel-checkbox"
              />
              <div className="toggle-text-block">
                <span className="toggle-label">Electronic Settlement Receipts</span>
                <span className="toggle-desc">Send automated payment clearance PDFs directly to corporate AP leads.</span>
              </div>
            </label>

            <label className="panel-toggle-row">
              <input
                type="checkbox"
                checked={dailyAdminDigest}
                onChange={(e) => setDailyAdminDigest(e.target.checked)}
                className="panel-checkbox"
              />
              <div className="toggle-text-block">
                <span className="toggle-label">Daily Executive Finance Digest</span>
                <span className="toggle-desc">Deliver 08:00 AM daily billing performance summary to finance admins.</span>
              </div>
            </label>
          </div>

          <div className="panel-footer">
            {savedCards.notifications && (
              <span className="save-confirm-tag"><CheckCircle2 size={14} /> Saved</span>
            )}
            <button
              type="button"
              className="panel-save-btn"
              onClick={() => handleSaveSection('notifications')}
            >
              <Save size={14} />
              <span>Save Notifications</span>
            </button>
          </div>
        </div>

        {/* 6. Security & Compliance */}
        <div className="settings-panel-card">
          <div className="panel-header">
            <div className="panel-icon-wrap">
              <Shield size={18} />
            </div>
            <div>
              <h3 className="panel-title">Security & Compliance</h3>
              <p className="panel-sub">Session lifecycles, 2FA MFA enforcement & IP locks</p>
            </div>
          </div>

          <div className="panel-body">
            <div className="panel-field">
              <label className="field-label">Idle Inactivity Session Timeout (Minutes)</label>
              <select
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
                className="panel-select"
              >
                <option value="15">15 Minutes (Strict)</option>
                <option value="30">30 Minutes (Standard Enterprise)</option>
                <option value="60">60 Minutes</option>
              </select>
            </div>

            <label className="panel-toggle-row">
              <input
                type="checkbox"
                checked={enforceMFA}
                onChange={(e) => setEnforceMFA(e.target.checked)}
                className="panel-checkbox"
              />
              <div className="toggle-text-block">
                <span className="toggle-label">Mandatory Hardware Key / TOTP MFA</span>
                <span className="toggle-desc">Enforce two-factor authentication on all Tier 1 Administrator accounts.</span>
              </div>
            </label>

            <label className="panel-toggle-row">
              <input
                type="checkbox"
                checked={ipRestrictedMode}
                onChange={(e) => setIpRestrictedMode(e.target.checked)}
                className="panel-checkbox"
              />
              <div className="toggle-text-block">
                <span className="toggle-label">UPS VPN / Corporate IP Whitelisting</span>
                <span className="toggle-desc">Restrict admin portal login exclusively to verified enterprise CIDRs.</span>
              </div>
            </label>
          </div>

          <div className="panel-footer">
            {savedCards.security && (
              <span className="save-confirm-tag"><CheckCircle2 size={14} /> Saved</span>
            )}
            <button
              type="button"
              className="panel-save-btn"
              onClick={() => handleSaveSection('security')}
            >
              <Save size={14} />
              <span>Save Security</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
