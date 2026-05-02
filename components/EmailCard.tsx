import React from 'react';
import { Email } from '@/types';
import { Mail, Edit2, Send, Trash2, Clock, CheckCircle, AlertTriangle, Reply, XCircle } from 'lucide-react';

interface EmailCardProps {
  email: Email;
  onEdit: (email: Email) => void;
  onSend: (id: string) => void;
  onDelete: (id: string) => void;
}

export const EmailCard: React.FC<EmailCardProps> = ({
  email,
  onEdit,
  onSend,
  onDelete,
}) => {
  const getStatusInfo = (status: Email['status']) => {
    switch (status) {
      case 'draft':
        return { icon: Edit2, color: '#64748b', bg: '#f1f5f9', label: 'Draft' };
      case 'sent':
        return { icon: Send, color: '#10b981', bg: '#dcfce7', label: 'Sent' };
      case 'opened':
        return { icon: CheckCircle, color: '#3b82f6', bg: '#dbeafe', label: 'Opened' };
      case 'replied':
        return { icon: Reply, color: '#8b5cf6', bg: '#ede9fe', label: 'Replied' };
      case 'bounced':
        return { icon: AlertTriangle, color: '#f59e0b', bg: '#fef3c7', label: 'Bounced' };
      case 'failed':
        return { icon: XCircle, color: '#ef4444', bg: '#fee2e2', label: 'Failed' };
      case 'scheduled':
        return { icon: Clock, color: '#6366f1', bg: '#e0e7ff', label: 'Scheduled' };
      default:
        return { icon: Mail, color: '#64748b', bg: '#f1f5f9', label: status };
    }
  };

  const statusInfo = getStatusInfo(email.status);
  const StatusIcon = statusInfo.icon;

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Draft';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        border: '1px solid #f1f5f9',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
      }}
      onClick={() => onEdit(email)}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748b' }}>
          <div
            style={{
              padding: '4px',
              borderRadius: '6px',
              backgroundColor: statusInfo.bg,
              color: statusInfo.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <StatusIcon size={14} />
          </div>
          <span style={{ fontWeight: '600', color: statusInfo.color }}>{statusInfo.label}</span>
          <span>•</span>
          <span>{formatDate(email.sent_at || email.created_at)}</span>
        </div>
        
        <div style={{ display: 'flex', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onEdit(email)}
            style={{ padding: '6px', borderRadius: '6px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#64748b' }}
          >
            <Edit2 size={16} />
          </button>
          {email.status === 'draft' && (
            <button
              onClick={() => onSend(email.id)}
              style={{ padding: '6px', borderRadius: '6px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#10b981' }}
            >
              <Send size={16} />
            </button>
          )}
          <button
            onClick={() => onDelete(email.id)}
            style={{ padding: '6px', borderRadius: '6px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#ef4444' }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div>
        <div style={{ fontWeight: '600', fontSize: '15px', color: '#0f172a', marginBottom: '4px' }}>
          {email.contact?.first_name} {email.contact?.last_name}
        </div>
        <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
          {email.contact?.email}
        </div>
        <div style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b', lineHeight: '1.4' }}>
          {email.subject}
        </div>
      </div>
    </div>
  );
};
