"use client";

import React, { useState, useEffect, useMemo, Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Email, Contact } from '@/types';
import { useEmails } from '@/hooks/useEmails';
import { useContacts } from '@/hooks/useContacts';
import { DashboardHeader } from '@/components/DashboardHeader';
import { EmailCard } from '@/components/EmailCard';
import { EmailEditor } from '@/components/EmailEditor';
import { ListSkeleton } from '@/components/Skeleton';
import { 
  Search, 
  Mail, 
  Send, 
  Trash2, 
  Loader2, 
  CheckSquare,
  Square,
  Plus,
  X,
  User as UserIcon
} from 'lucide-react';
import { toast } from 'sonner';

function EmailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const { 
    emails, 
    loading, 
    sending,
    fetchEmails, 
    createEmail,
    updateEmail, 
    deleteEmail, 
    sendBulk,
    improveEmail,
    analyzeEmailScore,
    generateSubjects
  } = useEmails();

  const { contacts, fetchContacts } = useContacts();

  // State
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [editingEmail, setEditingEmail] = useState<Email | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [contactSearch, setContactSearch] = useState('');

  const handleCompose = useCallback(async (contact: Contact) => {
    try {
      const newDraft = await createEmail({
        contact_id: contact.id,
        subject: `Re: Follow up with ${contact.first_name}`,
        body: `Hi ${contact.first_name},\n\nI wanted to reach out regarding...`,
        status: 'draft'
      });
      setShowComposeModal(false);
      setEditingEmail(newDraft);
      fetchEmails();
    } catch (error) {
      toast.error('Failed to create draft');
    }
  }, [createEmail, fetchEmails]);

  // Check for compose param on mount
  useEffect(() => {
    const checkCompose = async () => {
      if (searchParams.get('compose') === 'true') {
        const contactId = searchParams.get('contactId');
        if (contactId) {
          // Fetch contacts if not already loaded to find the right one
          const res = await fetch('/api/contacts');
          const data = await res.json();
          const contact = data.data?.find((c: Contact) => c.id === contactId);
          if (contact) {
            handleCompose(contact);
            return;
          }
        }
        setShowComposeModal(true);
        fetchContacts();
      }
    };
    checkCompose();
  }, [searchParams, fetchContacts, handleCompose]);
 
  // Fetch all emails on mount and when needed
  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  const filteredContacts = useMemo(() => {
    if (!contactSearch) return contacts;
    const q = contactSearch.toLowerCase();
    return contacts.filter(c => 
      c.first_name.toLowerCase().includes(q) || 
      c.last_name?.toLowerCase().includes(q) || 
      c.email.toLowerCase().includes(q)
    );
  }, [contacts, contactSearch]);

  // Filter emails based on both status and search query
  const filteredEmails = useMemo(() => {
    let result = emails;
    
    // Filter by status
    if (filterStatus !== 'all') {
      result = result.filter(email => email.status === filterStatus);
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(email => 
        email.subject.toLowerCase().includes(query) ||
        email.contact?.first_name.toLowerCase().includes(query) ||
        email.contact?.last_name?.toLowerCase().includes(query) ||
        email.contact?.email.toLowerCase().includes(query)
      );
    }
    
    return result;
  }, [emails, filterStatus, searchQuery]);

  // Get counts for each status
  const counts = useMemo(() => {
    const stats = {
      all: emails.length,
      draft: emails.filter(e => e.status === 'draft').length,
      scheduled: emails.filter(e => e.status === 'scheduled').length,
      sent: emails.filter(e => e.status === 'sent').length,
      opened: emails.filter(e => e.status === 'opened').length,
      replied: emails.filter(e => e.status === 'replied').length,
    };
    return stats;
  }, [emails]);

  const handleSelectAll = () => {
    if (selectedEmails.length === filteredEmails.length) {
      setSelectedEmails([]);
    } else {
      setSelectedEmails(filteredEmails.map(e => e.id));
    }
  };

  const handleToggleSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEmails(prev => 
      prev.includes(id) ? prev.filter(eid => eid !== id) : [...prev, id]
    );
  };

  const handleSendSelected = async () => {
    if (confirm(`Send ${selectedEmails.length} emails?`)) {
      try {
        const result = await sendBulk(selectedEmails);
        toast.success(`Successfully sent ${result.sent} emails. ${result.failed} failed.`);
        setSelectedEmails([]);
        fetchEmails();
      } catch (error: any) {
        toast.error(error.message || 'Failed to send emails');
      }
    }
  };

  const handleDeleteSelected = async () => {
    if (confirm(`Delete ${selectedEmails.length} selected drafts?`)) {
      try {
        await Promise.all(selectedEmails.map(id => deleteEmail(id)));
        toast.success('Selected emails deleted');
        setSelectedEmails([]);
        fetchEmails();
      } catch (error: any) {
        toast.error('Failed to delete some emails');
      }
    }
  };

  const statusTabs = [
    { id: 'all', label: 'All' },
    { id: 'draft', label: 'Draft' },
    { id: 'scheduled', label: 'Scheduled' },
    { id: 'sent', label: 'Sent' },
    { id: 'opened', label: 'Opened' },
    { id: 'replied', label: 'Replied' },
  ];

  return (
    <>
      <DashboardHeader 
        title="Emails"
        subtitle="Manage your drafts, sent messages, and campaign activity."
        action={{
          label: 'Compose Email',
          onClick: () => { setShowComposeModal(true); fetchContacts(); }
        }}
      />

        {/* Filter Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', marginBottom: '24px', gap: '32px' }}>
          {statusTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              style={{
                padding: '12px 4px',
                fontSize: '14px',
                fontWeight: '600',
                color: filterStatus === tab.id ? '#0f172a' : '#64748b',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                borderBottom: `2px solid ${filterStatus === tab.id ? '#0f172a' : 'transparent'}`,
                backgroundColor: 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
              <span style={{ 
                fontSize: '11px', 
                backgroundColor: filterStatus === tab.id ? '#0f172a' : '#f1f5f9', 
                color: filterStatus === tab.id ? '#fff' : '#64748b',
                padding: '2px 6px',
                borderRadius: '999px',
              }}>
                {(counts as any)[tab.id]}
              </span>
            </button>
          ))}
        </div>

        {/* Action Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', gap: '16px' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              placeholder="Search by subject or recipient..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {selectedEmails.length > 0 && (
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={handleDeleteSelected}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px', border: '1px solid #fecaca', backgroundColor: '#fff', color: '#ef4444', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
                >
                  <Trash2 size={18} /> Delete Selected
                </button>
                <button
                  onClick={handleSendSelected}
                  disabled={sending}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
                >
                  {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  Send {selectedEmails.length} Emails
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Select All Toggle */}
        {filteredEmails.length > 0 && (
          <div 
            onClick={handleSelectAll}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', backgroundColor: '#f8fafc', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', borderTopLeftRadius: '12px', borderTopRightRadius: '12px' }}
          >
            {selectedEmails.length === filteredEmails.length ? (
              <CheckSquare size={18} color="#0f172a" />
            ) : (
              <Square size={18} color="#94a3b8" />
            )}
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Select All on this page
            </span>
          </div>
        )}

        {/* Email List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {loading ? (
            <div style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
              <ListSkeleton />
            </div>
          ) : filteredEmails.length > 0 ? (
            filteredEmails.map(email => (
              <div 
                key={email.id} 
                style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
                onClick={() => setEditingEmail(email)}
              >
                <div 
                  onClick={(e) => handleToggleSelect(email.id, e)}
                  style={{ padding: '16px', cursor: 'pointer', zIndex: 10 }}
                >
                  {selectedEmails.includes(email.id) ? (
                    <CheckSquare size={18} color="#0f172a" />
                  ) : (
                    <Square size={18} color="#94a3b8" />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <EmailCard 
                    email={email}
                    onEdit={setEditingEmail}
                    onSend={async (id) => {
                      await sendBulk([id]);
                      fetchEmails();
                    }}
                    onDelete={async (id) => {
                      await deleteEmail(id);
                      fetchEmails();
                    }}
                  />
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: '80px 40px', textAlign: 'center', backgroundColor: '#fff', borderRadius: '12px', border: '1px dashed #e2e8f0' }}>
              <div style={{ display: 'inline-flex', padding: '20px', borderRadius: '50%', backgroundColor: '#f8fafc', color: '#94a3b8', marginBottom: '16px' }}>
                <Mail size={40} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>No emails found</h3>
              <p style={{ color: '#64748b', fontSize: '14px' }}>
                {filterStatus !== 'all' ? `You don't have any emails in "${filterStatus}" status.` : "You haven't generated any emails yet."}
              </p>
            </div>
          )}
        </div>

        {/* Email Editor Modal */}
        {editingEmail && (
          <EmailEditor 
            email={editingEmail}
            onClose={() => setEditingEmail(null)}
            onSave={async (id, data) => {
              await updateEmail(id, data);
              setEditingEmail(null);
              fetchEmails();
            }}
            onSend={async (id) => {
              await sendBulk([id]);
              setEditingEmail(null);
              fetchEmails();
            }}
            onImprove={async (id, instruction) => {
              const improved = await improveEmail(id, instruction);
              setEditingEmail(improved);
            }}
            onAnalyze={analyzeEmailScore}
            onGenerateSubjects={generateSubjects}
          />
        )}

        {/* Contact Selection Modal for Compose */}
        {showComposeModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ backgroundColor: '#fff', borderRadius: '16px', width: '90%', maxWidth: '500px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>Select Recipient</h2>
                <button onClick={() => setShowComposeModal(false)} style={{ border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#64748b' }}>
                  <X size={20} />
                </button>
              </div>
              
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input 
                    placeholder="Search contacts..." 
                    value={contactSearch}
                    onChange={(e) => setContactSearch(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
                {filteredContacts.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {filteredContacts.map(contact => (
                      <button
                        key={contact.id}
                        onClick={() => handleCompose(contact)}
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', textAlign: 'left', transition: 'background-color 0.2s' }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                          <UserIcon size={18} />
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{contact.first_name} {contact.last_name}</div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{contact.email}</div>
                        </div>
                        <Plus size={16} style={{ marginLeft: 'auto', color: '#94a3b8' }} />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748b' }}>
                    <p style={{ fontSize: '14px', margin: 0 }}>No contacts found.</p>
                    <button 
                      onClick={() => router.push('/dashboard/contacts')}
                      style={{ marginTop: '12px', color: '#3b82f6', background: 'none', border: 'none', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
                    >
                      Add new contact
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
    </>
  );
}

export default function EmailsPage() {
  useEffect(() => {
    document.title = "Emails | MailAI";
  }, []);

  return (
    <Suspense fallback={
      <div style={{ padding: '40px' }}>
        <Loader2 size={32} className="animate-spin" />
      </div>
    }>
      <EmailsContent />
    </Suspense>
  );
}
