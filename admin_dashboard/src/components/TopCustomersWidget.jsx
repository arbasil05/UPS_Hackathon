import React from 'react';
import { Building2, ArrowUpRight } from 'lucide-react';
import { topCustomersList } from '../data/mockAdminData';
import './TopCustomersWidget.css';

export default function TopCustomersWidget({ customers = topCustomersList, onSelectCustomer }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="top-customers-card">
      <div className="widget-header">
        <div className="widget-title-group">
          <div className="widget-badge-icon">
            <Building2 size={18} />
          </div>
          <div className="widget-title-texts">
            <h3 className="widget-title">Top Enterprise Accounts</h3>
            <p className="widget-subtitle">Ranked by annual billing volume</p>
          </div>
        </div>
      </div>

      <div className="customers-ranked-list">
        {customers.slice(0, 5).map((cust, index) => (
          <div
            key={cust.id}
            className="customer-rank-row"
            onClick={() => onSelectCustomer && onSelectCustomer(cust)}
            title={`View ${cust.name}`}
          >
            <div className="rank-left">
              <span className="rank-num">#{index + 1}</span>
              <div className="cust-avatar">{cust.initials}</div>
              <div className="cust-meta">
                <span className="cust-name">{cust.name}</span>
                <span className="cust-sub">{cust.invoicesCount} statements • {cust.tier}</span>
              </div>
            </div>

            <div className="rank-right">
              <span className="cust-revenue">{formatCurrency(cust.revenue)}</span>
              <div className="cust-growth">
                <ArrowUpRight size={13} className="growth-icon" />
                <span>{cust.growth}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
