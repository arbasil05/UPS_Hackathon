import React from 'react';
import { DollarSign, FileStack, CheckCircle2, AlertTriangle, TrendingUp } from 'lucide-react';
import { kpiMetricsData } from '../data/mockAdminData';
import './KPICards.css';

export default function KPICards({ data = kpiMetricsData }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2
    }).format(val);
  };

  const cards = [
    {
      id: 'total-revenue',
      title: 'Total Revenue',
      value: formatCurrency(data.totalRevenue),
      trend: `+${data.revenueGrowth}% from last month`,
      trendType: 'positive',
      icon: DollarSign,
      iconColor: 'var(--primary-color)'
    },
    {
      id: 'total-invoices',
      title: 'Total Invoices',
      value: data.totalInvoices.toLocaleString(),
      trend: `+${data.invoicesMonthlyIncrease} this month`,
      trendType: 'neutral',
      icon: FileStack,
      iconColor: '#6366F1'
    },
    {
      id: 'paid-invoices',
      title: 'Paid Invoices',
      value: data.paidInvoicesCount.toLocaleString(),
      trend: `${data.paidPercentage}% collection rate`,
      trendType: 'positive',
      icon: CheckCircle2,
      iconColor: 'var(--success-color)'
    },
    {
      id: 'overdue-invoices',
      title: 'Overdue Invoices',
      value: data.overdueInvoicesCount.toLocaleString(),
      trend: `${formatCurrency(data.overdueTotalAmount)} total overdue`,
      trendType: 'negative',
      icon: AlertTriangle,
      iconColor: 'var(--danger-color)'
    }
  ];

  return (
    <section className="kpi-cards-grid" aria-label="Admin Billing KPI Metrics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.id} id={`kpi-card-${card.id}`} className="kpi-card">
            <div className="kpi-card-header">
              <span className="kpi-card-title">{card.title}</span>
              <div className="kpi-icon-pill" style={{ color: card.iconColor }}>
                <Icon size={19} />
              </div>
            </div>

            <div className="kpi-card-body">
              <span className="kpi-card-value">{card.value}</span>
              <div className={`kpi-trend-tag trend-${card.trendType}`}>
                {card.trendType === 'positive' && <TrendingUp size={13} className="trend-icon" />}
                <span>{card.trend}</span>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
