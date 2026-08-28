import React from 'react';
import { Clock, CheckCircle2, AlertCircle, FileStack } from 'lucide-react';
import './SummaryCards.css';

export default function SummaryCards({ invoices = [] }) {
  // Calculate summary metrics dynamically from invoices
  const pendingInvoices = invoices.filter(inv => inv.status === 'PENDING');
  const paidInvoices = invoices.filter(inv => inv.status === 'PAID');
  const overdueInvoices = invoices.filter(inv => inv.status === 'OVERDUE');

  const totalOutstanding = pendingInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalPaid = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalOverdue = overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  };

  const cards = [
    {
      id: 'outstanding',
      title: 'Total Outstanding',
      value: formatCurrency(totalOutstanding),
      detail: `${pendingInvoices.length} Pending Invoices`,
      icon: Clock,
      accent: 'blue',
      accentColor: 'var(--primary-color)'
    },
    {
      id: 'paid',
      title: 'Total Paid Amount',
      value: formatCurrency(totalPaid),
      detail: `${paidInvoices.length} Settled Invoices`,
      icon: CheckCircle2,
      accent: 'green',
      accentColor: 'var(--success-color)'
    },
    {
      id: 'overdue',
      title: 'Overdue Amount',
      value: formatCurrency(totalOverdue),
      detail: `${overdueInvoices.length} Action Required`,
      icon: AlertCircle,
      accent: 'red',
      accentColor: 'var(--danger-color)'
    },
    {
      id: 'total-invoices',
      title: 'Total Invoices',
      value: invoices.length.toString(),
      detail: 'Fiscal Year 2025–2026',
      icon: FileStack,
      accent: 'blue',
      accentColor: 'var(--primary-color)'
    }
  ];

  return (
    <section className="summary-cards-grid" aria-label="Billing Summary Metrics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            id={`summary-card-${card.id}`}
            className={`summary-card accent-${card.accent}`}
          >
            <div className="card-top">
              <span className="card-title">{card.title}</span>
              <div className="card-icon-pill" style={{ color: card.accentColor }}>
                <Icon size={20} />
              </div>
            </div>
            <div className="card-body">
              <span className="card-value">{card.value}</span>
              <span className="card-detail">{card.detail}</span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
