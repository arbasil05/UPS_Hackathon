import React, { useState } from 'react';
import { TrendingUp, ArrowUpRight } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { revenueTimeSeries } from '../data/mockAdminData';
import './RevenueChart.css';

export default function RevenueChart({ data = revenueTimeSeries }) {
  const [activeMetric, setActiveMetric] = useState('revenue');

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const totalCurrent = data[data.length - 1][activeMetric];
  const totalPrev = data[0][activeMetric];
  const overallGrowth = (((totalCurrent - totalPrev) / totalPrev) * 100).toFixed(1);

  const CustomChartTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const point = payload[0].payload;
      return (
        <div className="recharts-revenue-tooltip">
          <span className="tooltip-month-label">{label}</span>
          <span className="tooltip-metric-val">
            {activeMetric === 'revenue' ? formatCurrency(point.revenue) : `${point.volume} Invoices`}
          </span>
          {activeMetric === 'revenue' && (
            <span className="tooltip-target-val">
              Target: {formatCurrency(point.target)}
            </span>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="revenue-chart-card">
      <div className="chart-header">
        <div className="chart-title-group">
          <div className="chart-badge-icon">
            <TrendingUp size={18} />
          </div>
          <div>
            <h3 className="chart-title">Revenue Analytics & Financial Growth</h3>
            <p className="chart-subtitle">Monthly billing performance vs executive target benchmarks</p>
          </div>
        </div>

        <div className="chart-controls">
          <div className="metric-toggle-group">
            <button
              type="button"
              className={`metric-toggle-btn ${activeMetric === 'revenue' ? 'active' : ''}`}
              onClick={() => setActiveMetric('revenue')}
            >
              Revenue ($)
            </button>
            <button
              type="button"
              className={`metric-toggle-btn ${activeMetric === 'volume' ? 'active' : ''}`}
              onClick={() => setActiveMetric('volume')}
            >
              Volume (Inv)
            </button>
          </div>
        </div>
      </div>

      <div className="chart-meta-row">
        <div className="chart-stat-item">
          <span className="stat-label">Current Monthly Run-rate</span>
          <span className="stat-value">
            {activeMetric === 'revenue' ? formatCurrency(totalCurrent) : `${totalCurrent} Invoices`}
          </span>
        </div>
        <div className="chart-stat-item">
          <span className="stat-label">12-Month Net Velocity</span>
          <div className="growth-tag">
            <ArrowUpRight size={15} />
            <span>+{overallGrowth}% Expansion</span>
          </div>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="recharts-chart-container">
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={data} margin={{ top: 10, right: 15, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="#94A3B8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              dy={6}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#94A3B8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              width={52}
              tickFormatter={(val) => activeMetric === 'revenue' ? `$${(val / 1000000).toFixed(1)}M` : val}
            />
            <Tooltip content={<CustomChartTooltip />} />
            <Area
              type="monotone"
              dataKey={activeMetric}
              stroke="#3B82F6"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#revenueGradient)"
              animationDuration={800}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
