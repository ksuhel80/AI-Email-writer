"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Contact } from '@/types';
import { useContacts } from '@/hooks/useContacts';
import { useLists } from '@/hooks/useLists';
import { useEmails } from '@/hooks/useEmails';
import { useTemplates } from '@/hooks/useTemplates';
import { DashboardHeader } from '@/components/DashboardHeader';
import { ContactCard } from '@/components/ContactCard';
import { ContactForm } from '@/components/ContactForm';
import { CSVImporter } from '@/components/CSVImporter';
import { GenerateEmailsModal } from '@/components/GenerateEmailsModal';
import { ListSkeleton } from '@/components/Skeleton';
import { 
  Search, 
  UserPlus, 
  Upload, 
  ChevronLeft, 
  ChevronRight,
  MoreHorizontal,
  Loader2,
  Wand2,
  Users
} from 'lucide-react';
import { toast } from 'sonner';

export default function ContactsPage() {
  useEffect(() => {
    document.title = "Contacts | MailAI";
  }, []);
  const router = useRouter();
  
  // Hooks
  const { 
    contacts, 
    loading: contactsLoading, 
    total,
    page, 
    fetchContacts, 
    createContact, 
    updateContact, 
    deleteContact, 
    importContacts 
  } = useContacts();
  
  const { fetchLists, lists } = useLists();
  const { generateEmails, generating: isGenerating } = useEmails();
  const { fetchTemplates, templates } = useTemplates();

  // State
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [showAddContact, setShowAddContact] = useState(false);
  const [showImporter, setShowImporter] = useState(false);
  const [showGenerateEmails, setShowGenerateEmails] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | undefined>(undefined);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterListId, setFilterListId] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  // Initial Fetch
  useEffect(() => {
    fetchLists();
    fetchTemplates();
  }, [fetchLists, fetchTemplates]);

  // Fetch contacts when filters change
  useEffect(() => {
    fetchContacts({
      search: searchQuery,
      listId: filterListId || undefined,
      status: filterStatus || undefined,
      page: page
    });
  }, [fetchContacts, searchQuery, filterListId, filterStatus, page]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedContacts(contacts.map(c => c.id));
    } else {
      setSelectedContacts([]);
    }
  };

  const handleSelectContact = (id: string) => {
    setSelectedContacts(prev => 
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };

  const handleSaveContact = async (data: Partial<Contact>) => {
    try {
      if (editingContact) {
        await updateContact(editingContact.id, data);
        toast.success('Contact updated successfully');
      } else {
        await createContact(data);
        toast.success('Contact created successfully');
      }
      setShowAddContact(false);
      setEditingContact(undefined);
      fetchContacts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save contact');
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (confirm('Are you sure you want to delete this contact?')) {
      try {
        await deleteContact(id);
        toast.success('Contact deleted successfully');
        fetchContacts();
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete contact');
      }
    }
  };

  const handleImport = async (contactsToImport: Partial<Contact>[]) => {
    try {
      const result = await importContacts(contactsToImport, filterListId || undefined);
      toast.success(`Successfully imported ${result.imported} contacts`);
      setShowImporter(false);
      fetchContacts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to import contacts');
    }
  };

  const handleGenerateEmails = async (data: { contactIds: string[], templateId: string, customInstructions: string }) => {
    try {
      const result = await generateEmails(data.contactIds, data.templateId, data.customInstructions);
      toast.success(`Generated ${result.generated.length} personalized email drafts`);
      setShowGenerateEmails(false);
      setSelectedContacts([]);
      router.push('/dashboard/emails');
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate emails');
    }
  };

  return (
    <>
      <DashboardHeader 
        title="Contacts"
        subtitle="Manage your audience and lead lists."
        action={{
          label: 'Add Contact',
          onClick: () => { setEditingContact(undefined); setShowAddContact(true); }
        }}
      />

        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <button
            onClick={() => setShowImporter(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff', color: '#0f172a', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
          >
            <Upload size={18} /> Import CSV
          </button>
        </div>

        {/* Filter Bar */}
        <div style={{ backgroundColor: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #f1f5f9', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>

          <select
            value={filterListId}
            onChange={(e) => setFilterListId(e.target.value)}
            style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', minWidth: '150px' }}
          >
            <option value="">All Lists</option>
            {lists.map(list => (
              <option key={list.id} value={list.id}>{list.name}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', minWidth: '130px' }}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="unsubscribed">Unsubscribed</option>
            <option value="bounced">Bounced</option>
          </select>

          {selectedContacts.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '12px', borderLeft: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{selectedContacts.length} selected</span>
              <button
                onClick={() => setShowGenerateEmails(true)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
              >
                <Wand2 size={16} /> Generate Emails
              </button>
            </div>
          )}
        </div>

        {/* Selection Header */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', backgroundColor: '#f8fafc', borderBottom: '1px solid #f1f5f9', gap: '16px' }}>
          <input
            type="checkbox"
            checked={contacts.length > 0 && selectedContacts.length === contacts.length}
            onChange={handleSelectAll}
            style={{ cursor: 'pointer', width: '16px', height: '16px' }}
          />
          <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Select All
          </span>
        </div>

        {/* Contacts List */}
        <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
          {contactsLoading ? (
            <div style={{ padding: '24px' }}>
              <ListSkeleton />
            </div>
          ) : contacts.length > 0 ? (
            contacts.map(contact => (
              <ContactCard 
                key={contact.id}
                contact={contact}
                isSelected={selectedContacts.includes(contact.id)}
                onSelect={handleSelectContact}
                onEdit={(c) => { setEditingContact(c); setShowAddContact(true); }}
                onDelete={handleDeleteContact}
                onCompose={(c) => router.push(`/dashboard/emails?compose=true&contactId=${c.id}`)}
              />
            ))
          ) : (
            <div style={{ padding: '80px 40px', textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', padding: '20px', borderRadius: '50%', backgroundColor: '#f8fafc', color: '#94a3b8', marginBottom: '16px' }}>
                <Users size={40} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>No contacts yet</h3>
              <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Add your first contact or import a list to get started.</p>
              <button
                onClick={() => setShowAddContact(true)}
                style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: 'pointer' }}
              >
                Add Your First Contact
              </button>
            </div>
          )}
        </div>

        {/* Pagination */}
        {total > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              Showing {contacts.length} of {total} contacts
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                disabled={page === 1}
                onClick={() => fetchContacts({ page: page - 1 })}
                style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: page === 1 ? '#f8fafc' : '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', color: '#64748b' }}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                disabled={page * 20 >= total}
                onClick={() => fetchContacts({ page: page + 1 })}
                style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: page * 20 >= total ? '#f8fafc' : '#fff', cursor: page * 20 >= total ? 'not-allowed' : 'pointer', color: '#64748b' }}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Modals */}
        {showAddContact && (
          <ContactForm 
            contact={editingContact}
            onClose={() => { setShowAddContact(false); setEditingContact(undefined); }}
            onSave={handleSaveContact}
          />
        )}

        {showImporter && (
          <CSVImporter 
            onClose={() => setShowImporter(false)}
            onImport={handleImport}
            listId={filterListId || undefined}
          />
        )}

        {showGenerateEmails && (
          <GenerateEmailsModal 
            contacts={contacts.filter(c => selectedContacts.includes(c.id))}
            templates={templates}
            isGenerating={isGenerating}
            onClose={() => setShowGenerateEmails(false)}
            onGenerate={handleGenerateEmails}
          />
        )}
      </>
  );
}
