"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { EmailTemplate } from '@/types';
import { useTemplates } from '@/hooks/useTemplates';
import { DashboardHeader } from '@/components/DashboardHeader';
import { TemplateCard } from '@/components/TemplateCard';
import { CardSkeleton } from '@/components/Skeleton';
import { 
  Plus, 
  Search, 
  FileText, 
  X, 
  Info,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

export default function TemplatesPage() {
  useEffect(() => {
    document.title = "Templates | MailAI";
  }, []);
  const router = useRouter();
  const { templates, loading, fetchTemplates, createTemplate, updateTemplate, deleteTemplate } = useTemplates();
  
  const [filterType, setFilterStatus] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | undefined>(undefined);
  
  const [formData, setFormData] = useState<Partial<EmailTemplate>>({
    name: '',
    type: 'cold_outreach',
    subject_template: '',
    body_template: '',
  });

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const filteredTemplates = useMemo(() => {
    if (filterType === 'all') return templates;
    return templates.filter(t => t.type === filterType);
  }, [templates, filterType]);

  const detectedVariables = useMemo(() => {
    const combined = `${formData.subject_template} ${formData.body_template}`;
    const matches = combined.match(/\{\{([^}]+)\}\}/g) || [];
    return Array.from(new Set(matches.map(m => m.replace(/\{\{|\}\}/g, ''))));
  }, [formData.subject_template, formData.body_template]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await updateTemplate(editingTemplate.id, { ...formData, variables: detectedVariables });
        toast.success('Template updated');
      } else {
        await createTemplate({ ...formData, variables: detectedVariables });
        toast.success('Template created');
      }
      setShowModal(false);
      setEditingTemplate(undefined);
      setFormData({ name: '', type: 'cold_outreach', subject_template: '', body_template: '' });
      fetchTemplates();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save template');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this template?')) {
      try {
        await deleteTemplate(id);
        toast.success('Template deleted');
        fetchTemplates();
      } catch (error: any) {
        toast.error('Failed to delete template');
      }
    }
  };

  const handleEdit = (template: EmailTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      type: template.type,
      subject_template: template.subject_template,
      body_template: template.body_template,
    });
    setShowModal(true);
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const types = [
    { id: 'all', label: 'All' },
    { id: 'cold_outreach', label: 'Cold Outreach' },
    { id: 'follow_up', label: 'Follow Up' },
    { id: 'thank_you', label: 'Thank You' },
    { id: 'introduction', label: 'Introduction' },
    { id: 'custom', label: 'Custom' },
  ];

  return (
    <>
      <DashboardHeader 
        title="Templates" 
        subtitle="Manage your reusable email structures." 
        action={{ label: 'Create Template', onClick: () => { setEditingTemplate(undefined); setFormData({ name: '', type: 'cold_outreach', subject_template: '', body_template: '' }); setShowModal(true); } }} 
      />

        <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid #e2e8f0', marginBottom: '24px', overflowX: 'auto' }}>
          {types.map(t => (
            <button
              key={t.id}
              onClick={() => setFilterStatus(t.id)}
              style={{
                padding: '12px 16px', fontSize: '14px', fontWeight: '600', backgroundColor: 'transparent', cursor: 'pointer',
                color: filterType === t.id ? '#0f172a' : '#64748b',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                borderBottom: `2px solid ${filterType === t.id ? '#0f172a' : 'transparent'}`,
                whiteSpace: 'nowrap'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <CardSkeleton />
        ) : filteredTemplates.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
            {filteredTemplates.map(template => (
              <TemplateCard key={template.id} template={template} onEdit={handleEdit} onDelete={handleDelete} onUse={() => router.push(`/dashboard/contacts?templateId=${template.id}`)} />
            ))}
          </div>
        ) : (
          <div style={{ padding: '80px 40px', textAlign: 'center', backgroundColor: '#fff', borderRadius: '12px', border: '1px dashed #e2e8f0' }}>
            <div style={{ display: 'inline-flex', padding: '20px', borderRadius: '50%', backgroundColor: '#f8fafc', color: '#94a3b8', marginBottom: '16px' }}>
              <FileText size={40} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>No templates found</h3>
            <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Create your first template to start generating personalized emails.</p>
            <button onClick={() => setShowModal(true)} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: 'pointer' }}>
              Create Template
            </button>
          </div>
        )}

        {showModal && (
          <div 
            onClick={() => setShowModal(false)}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          >
            <div 
              onClick={(e) => e.stopPropagation()}
              style={{ backgroundColor: '#fff', borderRadius: '16px', width: '100%', maxWidth: '600px', padding: '32px', position: 'relative' }}
            >
              <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '20px', right: '20px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#64748b' }}><X size={24} /></button>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px', margin: '0 0 24px 0' }}>{editingTemplate ? 'Edit Template' : 'New Template'}</h2>
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 2 }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Template Name</label>
                    <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} placeholder="e.g. Cold Outreach - SaaS" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Type</label>
                    <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as any })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      {types.filter(t => t.id !== 'all').map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Subject Template</label>
                  <input required type="text" value={formData.subject_template} onChange={e => setFormData({ ...formData, subject_template: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} placeholder="e.g. Quick question for {{first_name}}" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Body Template</label>
                  <textarea required value={formData.body_template} onChange={e => setFormData({ ...formData, body_template: e.target.value })} style={{ width: '100%', minHeight: '200px', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontFamily: 'monospace', resize: 'none', boxSizing: 'border-box' }} placeholder="Hi {{first_name}}, I noticed you're at {{company}}..." />
                </div>
                {detectedVariables.length > 0 && (
                  <div style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                    <Info size={16} color="#3b82f6" />
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>Detected Variables:</span>
                    {detectedVariables.map(v => <span key={v} style={{ fontSize: '11px', padding: '2px 8px', backgroundColor: '#e2e8f0', borderRadius: '4px', fontWeight: '700', color: '#475569' }}>{v}</span>)}
                  </div>
                )}
                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                  <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: 'pointer' }}>{editingTemplate ? 'Update' : 'Create'} Template</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
  );
}
