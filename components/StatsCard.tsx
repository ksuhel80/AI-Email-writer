import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: LucideIcon;
  color: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  trend,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        border: '1px solid #f0f0f0',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div
          style={{
            padding: '10px',
            borderRadius: '10px',
            backgroundColor: `${color}15`,
            color: color,
          }}
        >
          <Icon size={24} />
        </div>
        {trend && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '14px',
              fontWeight: '500',
              color: trend.isPositive ? '#10b981' : '#ef4444',
            }}
          >
            {trend.isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {trend.value}%
          </div>
        )}
      </div>
      <div>
        <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '500' }}>{title}</div>
        <div style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: '4px 0' }}>
          {value}
        </div>
        <div style={{ fontSize: '12px', color: '#94a3b8' }}>{subtitle}</div>
      </div>
    </div>
  );
};
