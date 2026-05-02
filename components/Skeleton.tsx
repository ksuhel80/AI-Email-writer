import React from 'react';

export const Skeleton: React.FC<{ 
  width?: string; 
  height?: string; 
  borderRadius?: string; 
  style?: React.CSSProperties 
}> = ({ 
  width = '100%', 
  height = '20px', 
  borderRadius = '4px', 
  style 
}) => {
  return (
    <div
      className="animate-pulse"
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: '#e2e8f0',
        ...style
      }}
    />
  );
};

export const DashboardSkeleton = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      {/* Header Skeleton */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Skeleton width="200px" height="32px" />
          <Skeleton width="400px" height="20px" />
        </div>
        <Skeleton width="140px" height="40px" borderRadius="8px" />
      </div>

      {/* Stats Grid Skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <Skeleton width="100px" height="16px" />
              <Skeleton width="24px" height="24px" borderRadius="6px" />
            </div>
            <Skeleton width="60px" height="32px" style={{ marginBottom: '8px' }} />
            <Skeleton width="120px" height="14px" />
          </div>
        ))}
      </div>

      {/* Content Skeleton */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <Skeleton width="150px" height="24px" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
              <Skeleton width="40px" height="40px" borderRadius="8px" style={{ marginBottom: '16px' }} />
              <Skeleton width="120px" height="20px" style={{ marginBottom: '8px' }} />
              <Skeleton width="200px" height="14px" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ListSkeleton = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ padding: '16px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Skeleton width="40px" height="40px" borderRadius="50%" />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Skeleton width="200px" height="16px" />
            <Skeleton width="150px" height="14px" />
          </div>
          <Skeleton width="80px" height="24px" borderRadius="999px" />
        </div>
      ))}
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <Skeleton width="150px" height="20px" />
            <Skeleton width="24px" height="24px" borderRadius="4px" />
          </div>
          <Skeleton width="100%" height="60px" style={{ marginBottom: '16px' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Skeleton width="60px" height="14px" />
            <Skeleton width="100px" height="14px" />
          </div>
        </div>
      ))}
    </div>
  );
};
