"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Campaign } from '@/types';
import { useCampaigns } from '@/hooks/useCampaigns';
import { useLists } from '@/hooks/useLists';
import { DashboardHeader } from '@/components/DashboardHeader';
import { CampaignCard } from '@/components/CampaignCard';
import { CardSkeleton } from '@/components/Skeleton';
import { 
  Plus, 
  Megaphone, 
  X, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

export default function CampaignsPage() {
  useEffect(() => {
    document.title = "Campaigns | MailAI";
  }, []);
  const router = useRouter();
  const { campaigns, loading, fetchCampaigns, createCampaign, deleteCampaign } = useCampaigns();
  const { lists, fetchLists } = useLists();
  
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    list_id: '',
  });

  useEffect(() => {
    fetchCampaigns();
    fetchLists();
  }, [fetchCampaigns, fetchLists]);

  const filteredCampaigns = useMemo(() => {
    if (filterStatus === 'all') return campaigns;
    return campaigns.filter(c => c.status === filterStatus);
  }, [campaigns, filterStatus]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCampaign(formData);
      toast.success('Campaign created');
      setShowModal(false);
      setFormData({ name: '', description: '', list_id: '' });
      fetchCampaigns();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create campaign');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this campaign?')) {
      try {
        await deleteCampaign(id);
        toast.success('Campaign deleted');
        fetchCampaigns();
      } catch (error: any) {
        toast.error('Failed to delete campaign');
      }
    }
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const statuses = [
    { id: 'all', label: 'All' },
    { id: 'draft', label: 'Draft' },
    { id: 'active', label: 'Active' },
    { id: 'paused', label: 'Paused' },
    { id: 'completed', label: 'Completed' },
  ];

  return (
    <>
      <DashboardHeader 
        title="Campaigns" 
        subtitle="Manage your outreach sequences." 
        action={{ label: 'New Campaign', onClick: () => setShowModal(true) }} 
      />

        <div style={{ display: 'flex', gap: '32px', borderBottom: '1px solid #e2e8f0', marginBottom: '24px' }}>
          {statuses.map(s => (
            <button
              key={s.id}
              onClick={() => setFilterStatus(s.id)}
              style={{
                padding: '12px 4px', fontSize: '14px', fontWeight: '600', backgroundColor: 'transparent', cursor: 'pointer',
                color: filterStatus === s.id ? '#0f172a' : '#64748b',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                borderBottom: `2px solid ${filterStatus === s.id ? '#0f172a' : 'transparent'}`,
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {loading ? (
          <CardSkeleton />
        ) : filteredCampaigns.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
            {filteredCampaigns.map(campaign => (
              <CampaignCard key={campaign.id} campaign={campaign} onClick={(c) => router.push(`/dashboard/campaigns/${c.id}`)} onDelete={handleDelete} />
            ))}
          </div>
        ) : (
          <div style={{ padding: '80px 40px', textAlign: 'center', backgroundColor: '#fff', borderRadius: '12px', border: '1px dashed #e2e8f0' }}>
            <div style={{ display: 'inline-flex', padding: '20px', borderRadius: '50%', backgroundColor: '#f8fafc', color: '#94a3b8', marginBottom: '16px' }}>
              <Megaphone size={40} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>No campaigns found</h3>
            <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Launch your first outreach sequence to start closing more deals.</p>
            <button onClick={() => setShowModal(true)} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: 'pointer' }}>
              Create Your First Campaign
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
              style={{ backgroundColor: '#fff', borderRadius: '16px', width: '100%', maxWidth: '500px', padding: '32px', position: 'relative' }}
            >
              <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '20px', right: '20px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#64748b' }}><X size={24} /></button>
              <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px', margin: '0 0 24px 0' }}>New Campaign</h2>
              <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Campaign Name</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} placeholder="e.g. Q2 SaaS Outreach" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Description</label>
                  <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} style={{ width: '100%', minHeight: '80px', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', resize: 'none', boxSizing: 'border-box' }} placeholder="What is this campaign about?" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Contact List</label>
                  <select required value={formData.list_id} onChange={e => setFormData({ ...formData, list_id: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <option value="">-- Select a List --</option>
                    {lists.map(list => <option key={list.id} value={list.id}>{list.name} ({list.contact_count} contacts)</option>)}
                  </select>
                  {lists.length === 0 && (
                    <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b', fontSize: '12px' }}>
                      <AlertCircle size={14} />
                      <span>You need to create a contact list first.</span>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                  <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
                  <button disabled={!formData.list_id} type="submit" style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: !formData.list_id ? '#cbd5e1' : '#0f172a', color: '#fff', fontWeight: '600', cursor: !formData.list_id ? 'not-allowed' : 'pointer' }}>Create Campaign</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
  );
}
