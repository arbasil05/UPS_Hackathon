import React from 'react';
import { TrendingUp, ArrowUpRight } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import './RevenueChart.css';

export default function RevenueChart({ data }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const chartData = (data && data.length > 0) ? data : [];
  
  const totalCurrent = chartData.length > 0 ? parseFloat(chartData[chartData.length - 1].revenue) : 0;
  const totalPrev = chartData.length > 1 ? parseFloat(chartData[0].revenue) : 0;
  const overallGrowth = totalPrev > 0 ? (((totalCurrent - totalPrev) / totalPrev) * 100).toFixed(1) : 0;

  const CustomChartTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const point = payload[0].payload;
      return (
        <div className="recharts-revenue-tooltip">
          <span className="tooltip-month-label">{label}</span>
          <span className="tooltip-metric-val">
            {formatCurrency(point.revenue)}
          </span>
        </div>
      );
    }
    return null;
  };

  if (!chartData.length) return <div className="revenue-chart-card">No revenue data available</div>;

  return (
    <div className="revenue-chart-card">
      <div className="chart-header">
        <div className="chart-title-group">
          <div className="chart-badge-icon">
            <TrendingUp size={18} />
          </div>
          <div>
            <h3 className="chart-title">Revenue Analytics & Financial Growth</h3>
            <p className="chart-subtitle">Billing performance over time</p>
          </div>
        </div>
      </div>

      <div className="chart-meta-row">
        <div className="chart-stat-item">
          <span className="stat-label">Latest Period Revenue</span>
          <span className="stat-value">
            {formatCurrency(totalCurrent)}
          </span>
        </div>
        <div className="chart-stat-item">
          <span className="stat-label">Net Velocity vs First Period</span>
          <div className="growth-tag">
            <ArrowUpRight size={15} />
            <span>+{overallGrowth}% Expansion</span>
          </div>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="recharts-chart-container">
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chartData} margin={{ top: 10, right: 15, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
            <XAxis
              dataKey="period"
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
              tickFormatter={(val) => `$${val}`}
            />
            <Tooltip content={<CustomChartTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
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
