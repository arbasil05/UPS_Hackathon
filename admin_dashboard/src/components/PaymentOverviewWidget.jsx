import React from 'react';
import { CreditCard, TrendingUp, CheckCircle } from 'lucide-react';
import { paymentOverviewStats } from '../data/mockAdminData';
import './PaymentOverviewWidget.css';

export default function PaymentOverviewWidget({ data = paymentOverviewStats }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="payment-overview-card">
      <div className="widget-header">
        <div className="widget-title-group">
          <div className="widget-badge-icon">
            <CreditCard size={18} />
          </div>
          <div>
            <h3 className="widget-title">Payment Settlement Health</h3>
            <p className="widget-subtitle">Electronic clearing and transaction ledger</p>
          </div>
        </div>
      </div>

      <div className="payment-hero-box">
        <div className="payment-hero-left">
          <span className="hero-label">Settled Collections (MTD)</span>
          <span className="hero-amount">{formatCurrency(data.totalSettledThisMonth)}</span>
        </div>
        <div className="payment-hero-trend">
          <TrendingUp size={14} />
          <span>+{data.monthlyGrowth}% Growth</span>
        </div>
      </div>

      {/* Methods Progress Bars */}
      <div className="methods-progress-group">
        <span className="section-small-title">Clearing Channel Share</span>
        {data.methods.map((method, idx) => {
          const barColor = idx === 0 ? 'var(--primary-color)' : idx === 1 ? '#8B5CF6' : 'var(--warning-color)';
          return (
            <div key={method.type} className="method-bar-item">
              <div className="method-info-row">
                <span className="method-name">{method.type}</span>
                <span className="method-percent">{method.percentage}% ({formatCurrency(method.amount)})</span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${method.percentage}%`,
                    backgroundColor: barColor
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Settlements List */}
      <div className="recent-settlements-list">
        <span className="section-small-title">Recent Automated Clearances</span>
        {data.recentSettlements.map((item) => (
          <div key={item.id} className="settlement-row">
            <div className="settlement-left">
              <CheckCircle size={14} className="settlement-check" />
              <div className="settlement-meta">
                <span className="settlement-cust">{item.customer}</span>
                <span className="settlement-date">{item.date} • {item.method}</span>
              </div>
            </div>
            <span className="settlement-amount">+{formatCurrency(item.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
