import React from 'react';
import { Campaign } from '@/types';
import { Megaphone, Trash2, Calendar, Send, MailOpen, MessageSquare, BarChart2 } from 'lucide-react';

interface CampaignCardProps {
  campaign: Campaign;
  onClick: (campaign: Campaign) => void;
  onDelete: (id: string) => void;
}

export const CampaignCard: React.FC<CampaignCardProps> = ({
  campaign,
  onClick,
  onDelete,
}) => {
  const getStatusColor = (status: Campaign['status']) => {
    switch (status) {
      case 'active': return { bg: '#dcfce7', text: '#15803d' };
      case 'paused': return { bg: '#fef3c7', text: '#b45309' };
      case 'completed': return { bg: '#dbeafe', text: '#1e40af' };
      default: return { bg: '#f1f5f9', text: '#475569' };
    }
  };

  const statusStyle = getStatusColor(campaign.status);
  const progress = campaign.total_contacts > 0 
    ? (campaign.sent_count / campaign.total_contacts) * 100 
    : 0;

  const openRate = campaign.sent_count > 0 
    ? (campaign.opened_count / campaign.sent_count) * 100 
    : 0;

  return (
    <div
      onClick={() => onClick(campaign)}
      style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        border: '1px solid #f1f5f9',
        padding: '20px',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '10px', borderRadius: '10px', backgroundColor: '#f8fafc', color: '#0f172a' }}>
            <Megaphone size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>{campaign.name}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
              <Calendar size={12} />
              Created on {new Date(campaign.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span style={{
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '999px',
            backgroundColor: statusStyle.bg,
            color: statusStyle.text,
            fontWeight: '600',
            textTransform: 'capitalize',
          }}>
            {campaign.status}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(campaign.id); }}
            style={{ padding: '4px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#ef4444' }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', marginBottom: '6px' }}>
          <span>Progress</span>
          <span style={{ fontWeight: '600', color: '#0f172a' }}>{Math.round(progress)}%</span>
        </div>
        <div style={{ height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, backgroundColor: '#0f172a', transition: 'width 0.3s ease' }} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        <div style={{ textAlign: 'center', padding: '8px', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
          <div style={{ color: '#94a3b8', marginBottom: '4px' }}><Send size={14} style={{ margin: '0 auto' }} /></div>
          <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{campaign.sent_count}</div>
          <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Sent</div>
        </div>
        <div style={{ textAlign: 'center', padding: '8px', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
          <div style={{ color: '#94a3b8', marginBottom: '4px' }}><MailOpen size={14} style={{ margin: '0 auto' }} /></div>
          <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{campaign.opened_count}</div>
          <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Opened</div>
        </div>
        <div style={{ textAlign: 'center', padding: '8px', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
          <div style={{ color: '#94a3b8', marginBottom: '4px' }}><MessageSquare size={14} style={{ margin: '0 auto' }} /></div>
          <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{campaign.replied_count}</div>
          <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>Replied</div>
        </div>
      </div>

      <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748b' }}>
        <BarChart2 size={16} />
        <span>Open Rate: <span style={{ fontWeight: '600', color: '#0f172a' }}>{Math.round(openRate)}%</span></span>
      </div>
    </div>
  );
};
