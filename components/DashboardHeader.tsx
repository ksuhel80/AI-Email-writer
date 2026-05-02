import React from 'react';

interface DashboardHeaderProps {
  title: string;
  subtitle: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  subtitle,
  action,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '24px',
      }}
    >
      <div>
        <h1
          style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#0f172a',
            margin: 0,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            fontSize: '14px',
            color: '#64748b',
            marginTop: '4px',
            margin: '4px 0 0 0',
          }}
        >
          {subtitle}
        </p>
      </div>
      {action && (
        <button
          onClick={action.onClick}
          style={{
            backgroundColor: '#0f172a',
            color: '#fff',
            padding: '10px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            border: 'none',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#1e293b')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#0f172a')}
        >
          {action.label}
        </button>
      )}
    </div>
  );
};
