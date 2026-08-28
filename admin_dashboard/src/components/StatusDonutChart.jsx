import React, { useState } from 'react';
import { PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell } from 'recharts';
import './StatusDonutChart.css';

// Recharts Hex Colors
const STATUS_COLORS = {
  PAID: '#22C55E',
  PENDING: '#F59E0B',
  OVERDUE: '#EF4444'
};

export default function StatusDonutChart({ summary }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  if (!summary) return <div className="status-donut-card">No summary data available</div>;

  const totalCount = summary.invoices.total;
  const totalAmount = parseFloat(summary.collection.collected) + parseFloat(summary.collection.pending) + parseFloat(summary.collection.overdue);

  const rawData = [
    {
      status: 'PAID',
      label: 'Settled & Paid',
      count: summary.invoices.paid,
      amount: parseFloat(summary.collection.collected),
    },
    {
      status: 'PENDING',
      label: 'Pending Approval',
      count: summary.invoices.pending,
      amount: parseFloat(summary.collection.pending),
    },
    {
      status: 'OVERDUE',
      label: 'Overdue Action',
      count: summary.invoices.overdue,
      amount: parseFloat(summary.collection.overdue),
    }
  ];

  const chartData = rawData.map((item) => ({
    ...item,
    value: item.count,
    percentage: totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0,
    fillColor: STATUS_COLORS[item.status] || '#3B82F6'
  }));

  const activeItem = activeIndex !== null ? chartData[activeIndex] : null;

  return (
    <div className="status-donut-card">
      <div className="donut-card-header">
        <div className="donut-title-group">
          <div className="donut-badge-icon">
            <PieChartIcon size={18} />
          </div>
          <div>
            <h3 className="donut-title">Invoice Status Health</h3>
            <p className="donut-subtitle">Distribution of active billing statements</p>
          </div>
        </div>
      </div>

      <div className="donut-content-layout">
        {/* Recharts Pie / Donut Chart */}
        <div className="donut-chart-wrapper">
          <PieChart width={210} height={210}>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={68}
              outerRadius={92}
              paddingAngle={5}
              dataKey="value"
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              stroke="none"
              animationDuration={800}
              animationEasing="ease-out"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.fillColor}
                  opacity={activeIndex === null || activeIndex === index ? 1 : 0.35}
                  style={{
                    outline: 'none',
                    cursor: 'pointer',
                    filter: activeIndex === index ? 'drop-shadow(0px 2px 8px rgba(0,0,0,0.25))' : 'none',
                    transition: 'all 200ms ease'
                  }}
                />
              ))}
            </Pie>
          </PieChart>

          {/* Clean Central Stat Display (No Overlapping Tooltips) */}
          <div className="donut-center-label">
            <span
              className="donut-center-value"
              style={{ color: activeItem ? activeItem.fillColor : 'var(--text-primary)' }}
            >
              {activeItem ? `${activeItem.percentage}%` : totalCount.toLocaleString()}
            </span>
            <span className="donut-center-desc">
              {activeItem ? activeItem.label : 'Total Invoices'}
            </span>
            <span className="donut-center-sub">
              {activeItem ? formatCurrency(activeItem.amount) : formatCurrency(totalAmount)}
            </span>
          </div>
        </div>

        {/* Legend / Metrics Breakdown */}
        <div className="donut-legend-list">
          {chartData.map((item, index) => {
            const isHovered = activeIndex === index;
            return (
              <div
                key={item.status}
                className={`legend-row ${isHovered ? 'hovered' : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <div className="legend-left">
                  <span className="legend-dot" style={{ backgroundColor: item.fillColor }} />
                  <span className="legend-name">{item.label}</span>
                </div>
                <div className="legend-right">
                  <span className="legend-count">{item.count}</span>
                  <span className="legend-percent">{item.percentage}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
