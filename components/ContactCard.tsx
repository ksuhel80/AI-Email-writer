import React, { useState } from 'react';
import { Contact } from '@/types';
import { Edit2, Trash2, Mail, MoreVertical } from 'lucide-react';

interface ContactCardProps {
  contact: Contact;
  onEdit: (contact: Contact) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
  onCompose?: (contact: Contact) => void;
  isSelected: boolean;
}

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  onEdit,
  onDelete,
  onSelect,
  onCompose,
  isSelected,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const getInitials = (first: string, last: string | null) => {
    return `${first[0]}${last ? last[0] : ''}`.toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return { bg: '#dcfce7', text: '#15803d' };
      case 'unsubscribed':
        return { bg: '#fef3c7', text: '#b45309' };
      case 'bounced':
        return { bg: '#fee2e2', text: '#b91c1c' };
      default:
        return { bg: '#f1f5f9', text: '#475569' };
    }
  };

  const statusStyle = getStatusColor(contact.status);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '12px 16px',
        backgroundColor: isSelected ? '#f8fafc' : '#fff',
        borderBottom: '1px solid #f1f5f9',
        gap: '16px',
        transition: 'background-color 0.2s',
        position: 'relative',
      }}
    >
      <input
        type="checkbox"
        checked={isSelected}
        onChange={() => onSelect(contact.id)}
        style={{ cursor: 'pointer', width: '16px', height: '16px' }}
      />

      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          backgroundColor: '#e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '14px',
          fontWeight: '600',
          color: '#475569',
        }}
      >
        {getInitials(contact.first_name, contact.last_name)}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: '600', color: '#0f172a', fontSize: '14px' }}>
            {contact.first_name} {contact.last_name}
          </span>
          <span
            style={{
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '999px',
              backgroundColor: statusStyle.bg,
              color: statusStyle.text,
              fontWeight: '600',
              textTransform: 'capitalize',
            }}
          >
            {contact.status}
          </span>
        </div>
        <div style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>{contact.email}</div>
        <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '1px' }}>
          {contact.company && contact.role ? `${contact.role} at ${contact.company}` : contact.company || contact.role || ''}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', maxWidth: '200px', justifyContent: 'flex-end' }}>
        {contact.tags.map((tag) => (
          <span
            key={tag}
            style={{
              fontSize: '10px',
              padding: '1px 6px',
              borderRadius: '4px',
              backgroundColor: '#f1f5f9',
              color: '#475569',
              border: '1px solid #e2e8f0',
            }}
          >
            {tag}
          </span>
        ))}
      </div>

      <div
        style={{
          display: 'flex',
          gap: '8px',
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.2s',
          marginLeft: '12px',
        }}
      >
        <button
          onClick={() => onEdit(contact)}
          style={{
            padding: '6px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: '#fff',
            cursor: 'pointer',
            color: '#64748b',
          }}
        >
          <Edit2 size={16} />
        </button>
        <button
          onClick={() => onDelete(contact.id)}
          style={{
            padding: '6px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: '#fff',
            cursor: 'pointer',
            color: '#ef4444',
          }}
        >
          <Trash2 size={16} />
        </button>
        <button
          onClick={() => onCompose?.(contact)}
          style={{
            padding: '6px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: '#fff',
            cursor: 'pointer',
            color: '#3b82f6',
          }}
          title="Compose Email"
        >
          <Mail size={16} />
        </button>
      </div>
    </div>
  );
};
