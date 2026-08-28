import React from 'react';
import { Clock, CheckCircle2, AlertCircle, FileStack } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import './SummaryCards.css';

export default function SummaryCards({ summary, loading }) {
  if (loading || !summary) {
    return (
      <section className="summary-cards-grid" aria-label="Billing Summary Metrics">
        <div className="summary-card"><span className="card-title">Loading metrics...</span></div>
      </section>
    );
  }

  const { invoices, collection } = summary;

  const totalOutstanding = parseFloat(collection?.pending || 0);
  const totalPaid = parseFloat(collection?.collected || 0);
  const totalOverdue = parseFloat(collection?.overdue || 0);

  const totalCount = invoices?.total || 0;

  const cards = [
    {
      id: 'outstanding',
      title: 'Total Outstanding',
      value: formatCurrency(totalOutstanding, 'INR'),
      detail: `${invoices?.pending || 0} Pending Statements`,
      icon: Clock,
      accent: 'blue',
      accentColor: 'var(--primary-color)'
    },
    {
      id: 'paid',
      title: 'Total Paid Amount',
      value: formatCurrency(totalPaid, 'INR'),
      detail: `${invoices?.paid || 0} Settled Statements`,
      icon: CheckCircle2,
      accent: 'green',
      accentColor: 'var(--success-color)'
    },
    {
      id: 'overdue',
      title: 'Overdue Amount',
      value: formatCurrency(totalOverdue, 'INR'),
      detail: `${invoices?.overdue || 0} Action Required`,
      icon: AlertCircle,
      accent: 'red',
      accentColor: 'var(--danger-color)'
    },
    {
      id: 'total-invoices',
      title: 'Total Invoices',
      value: String(totalCount),
      detail: 'Total Billed Statements',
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
