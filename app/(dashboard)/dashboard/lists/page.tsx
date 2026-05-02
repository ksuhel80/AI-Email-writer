"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ContactList } from '@/types';
import { useLists } from '@/hooks/useLists';
import { DashboardHeader } from '@/components/DashboardHeader';
import { ListSkeleton } from '@/components/Skeleton';
import { 
  FolderOpen, 
  Plus, 
  MoreVertical, 
  Users, 
  Calendar,
  X,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

export default function ListsPage() {
  useEffect(() => {
    document.title = "Lists | MailAI";
  }, []);
  const router = useRouter();
  const { lists, loading, fetchLists, createList, updateList, deleteList } = useLists();
  
  const [showModal, setShowModal] = useState(false);
  const [editingList, setEditingList] = useState<ContactList | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#3b82f6',
  });

  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingList) {
        await updateList(editingList.id, formData);
      } else {
        await createList(formData);
      }
      setShowModal(false);
      setEditingList(null);
      setFormData({ name: '', description: '', color: '#3b82f6' });
      fetchLists();
    } catch (error: any) {
      // toast is handled in hook
    }
  };

  const handleEdit = (list: ContactList) => {
    setEditingList(list);
    setFormData({
      name: list.name,
      description: list.description || '',
      color: list.color || '#3b82f6',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure? This will not delete the contacts in the list, but will remove their association with this list.')) {
      try {
        await deleteList(id);
        fetchLists();
      } catch (error) {
        // toast is handled in hook
      }
    }
  };

  return (
    <>
      <DashboardHeader 
        title="Contact Lists"
        subtitle="Organize your contacts into segments for better targeting."
        action={{
          label: 'Create List',
          onClick: () => { setEditingList(null); setFormData({ name: '', description: '', color: '#3b82f6' }); setShowModal(true); }
        }}
      />

        {loading ? (
          <ListSkeleton />
        ) : lists.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
            {lists.map((list) => (
              <div 
                key={list.id}
                style={{ 
                  backgroundColor: '#fff', 
                  borderRadius: '16px', 
                  border: '1px solid #f1f5f9', 
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  position: 'relative',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  cursor: 'pointer'
                }}
                onClick={() => router.push(`/dashboard/contacts?listId=${list.id}`)}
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
                  <div style={{ 
                    width: '40px', 
                    height: '40px', 
                    borderRadius: '10px', 
                    backgroundColor: `${list.color}15`, 
                    color: list.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <FolderOpen size={20} />
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleEdit(list); }}
                      style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
                    >
                      <MoreVertical size={16} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(list.id); }}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px 0' }}>{list.name}</h3>
                  <p style={{ fontSize: '14px', color: '#64748b', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {list.description || 'No description provided.'}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #f8fafc' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#64748b' }}>
                    <Users size={14} /> {list.contact_count || 0} contacts
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#64748b' }}>
                    <Calendar size={14} /> {new Date(list.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '80px 40px', textAlign: 'center', backgroundColor: '#fff', borderRadius: '16px', border: '1px dashed #e2e8f0' }}>
            <div style={{ display: 'inline-flex', padding: '24px', borderRadius: '50%', backgroundColor: '#f8fafc', color: '#94a3b8', marginBottom: '24px' }}>
              <FolderOpen size={48} />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>No lists created yet</h3>
            <p style={{ color: '#64748b', fontSize: '16px', marginBottom: '32px', maxWidth: '400px', margin: '0 auto 32px' }}>
              Create your first list to start organizing your contacts and scaling your outreach.
            </p>
            <button 
              onClick={() => { setEditingList(null); setShowModal(true); }}
              style={{ padding: '12px 24px', borderRadius: '10px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: 'pointer' }}
            >
              Create Your First List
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
              style={{ backgroundColor: '#fff', borderRadius: '20px', width: '100%', maxWidth: '500px', padding: '32px', position: 'relative' }}
            >
              <button 
                onClick={() => setShowModal(false)}
                style={{ position: 'absolute', top: '24px', right: '24px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={24} />
              </button>

              <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '24px', margin: '0 0 24px 0' }}>
                {editingList ? 'Edit List' : 'Create New List'}
              </h2>

              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>List Name</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.name} 
                    onChange={e => setFormData({ ...formData, name: e.target.value })} 
                    style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '15px', boxSizing: 'border-box' }} 
                    placeholder="e.g. Q2 SaaS Leads" 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Description</label>
                  <textarea 
                    value={formData.description} 
                    onChange={e => setFormData({ ...formData, description: e.target.value })} 
                    style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '15px', resize: 'none', boxSizing: 'border-box' }} 
                    placeholder="What is this list for?" 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Color Tag</label>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'].map(color => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, color })}
                        style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '50%', 
                          backgroundColor: color, 
                          border: formData.color === color ? '3px solid #0f172a' : 'none',
                          cursor: 'pointer',
                          padding: 0
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <button 
                    type="button" 
                    onClick={() => setShowModal(false)} 
                    style={{ flex: 1, padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    style={{ flex: 1, padding: '14px', borderRadius: '10px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '700', cursor: 'pointer' }}
                  >
                    {editingList ? 'Update List' : 'Create List'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </>
  );
}
