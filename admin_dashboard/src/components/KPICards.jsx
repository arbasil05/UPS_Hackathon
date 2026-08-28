import React from 'react';
import { IndianRupee, FileStack, CheckCircle2, AlertTriangle, TrendingUp } from 'lucide-react';
import './KPICards.css';

export default function KPICards({ summary }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);
  };

  if (!summary) return null;

  const cards = [
    {
      id: 'total-revenue',
      title: 'Collected Revenue',
      value: formatCurrency(summary.collection.collected),
      trend: `From ${summary.invoices.paid} paid invoices`,
      trendType: 'positive',
      icon: IndianRupee,
      iconColor: 'var(--primary-color)'
    },
    {
      id: 'total-invoices',
      title: 'Total Invoices',
      value: summary.invoices.total.toLocaleString(),
      trend: `All time total`,
      trendType: 'neutral',
      icon: FileStack,
      iconColor: '#6366F1'
    },
    {
      id: 'paid-invoices',
      title: 'Pending Collection',
      value: formatCurrency(summary.collection.pending),
      trend: `Across ${summary.invoices.pending} pending invoices`,
      trendType: 'neutral',
      icon: CheckCircle2,
      iconColor: 'var(--warning-color, #F59E0B)'
    },
    {
      id: 'overdue-invoices',
      title: 'Overdue Balance',
      value: formatCurrency(summary.collection.overdue),
      trend: `From ${summary.invoices.overdue} overdue invoices`,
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
