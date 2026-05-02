"use client";

import React, { useState } from 'react';
import { Contact, EmailTemplate } from '@/types';
import { X, Check, Search, Wand2, Loader2 } from 'lucide-react';
import { TemplateCard } from './TemplateCard';

interface GenerateEmailsModalProps {
  contacts: Contact[];
  templates: EmailTemplate[];
  onGenerate: (data: { contactIds: string[], templateId: string, customInstructions: string }) => void;
  onClose: () => void;
  isGenerating: boolean;
}

type Step = 'select_template' | 'review_contacts' | 'instructions' | 'generating';

export const GenerateEmailsModal: React.FC<GenerateEmailsModalProps> = ({
  contacts,
  templates,
  onGenerate,
  onClose,
  isGenerating,
}) => {
  const [step, setStep] = useState<Step>('select_template');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>(contacts.map(c => c.id));
  const [customInstructions, setCustomInstructions] = useState('');
  const [searchTerm, setSearchSearchTerm] = useState('');

  const filteredContacts = contacts.filter(c => 
    `${c.first_name} ${c.last_name} ${c.email}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const toggleContact = (id: string) => {
    setSelectedContactIds(prev => 
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (step === 'select_template' && selectedTemplateId) setStep('review_contacts');
    else if (step === 'review_contacts' && selectedContactIds.length > 0) setStep('instructions');
  };

  const handleGenerate = () => {
    if (selectedTemplateId && selectedContactIds.length > 0) {
      onGenerate({
        contactIds: selectedContactIds,
        templateId: selectedTemplateId,
        customInstructions,
      });
      setStep('generating');
    }
  };

  return (
    <div 
      onClick={onClose}
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: '#fff', borderRadius: '16px', width: '90%', maxWidth: '800px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}
      >
        
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>Generate AI Emails</h2>
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              {['Template', 'Contacts', 'Instructions'].map((s, i) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '600',
                    backgroundColor: i === (step === 'select_template' ? 0 : step === 'review_contacts' ? 1 : 2) ? '#0f172a' : '#f1f5f9',
                    color: i === (step === 'select_template' ? 0 : step === 'review_contacts' ? 1 : 2) ? '#fff' : '#64748b'
                  }}>{i + 1}</div>
                  <span style={{ fontSize: '12px', fontWeight: '500', color: '#64748b' }}>{s}</span>
                  {i < 2 && <div style={{ width: '20px', height: '1px', backgroundColor: '#e2e8f0' }} />}
                </div>
              ))}
            </div>
          </div>
          <button onClick={onClose} style={{ border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#64748b' }}>
            <X size={24} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {step === 'select_template' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {templates.map(template => (
                <div 
                  key={template.id} 
                  onClick={() => setSelectedTemplateId(template.id)}
                  style={{ position: 'relative', cursor: 'pointer', outline: selectedTemplateId === template.id ? '2px solid #0f172a' : 'none', borderRadius: '12px' }}
                >
                  <TemplateCard template={template} onEdit={()=>{}} onDelete={()=>{}} onUse={()=>{}} />
                  {selectedTemplateId === template.id && (
                    <div style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '50%', padding: '4px' }}>
                      <Check size={14} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {step === 'review_contacts' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  placeholder="Search contacts..."
                  value={searchTerm}
                  onChange={(e) => setSearchSearchTerm(e.target.value)}
                  style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ border: '1px solid #f1f5f9', borderRadius: '12px', overflow: 'hidden' }}>
                {filteredContacts.map(contact => (
                  <div 
                    key={contact.id} 
                    onClick={() => toggleContact(contact.id)}
                    style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', backgroundColor: selectedContactIds.includes(contact.id) ? '#f8fafc' : '#fff' }}
                  >
                    <div style={{ width: '18px', height: '18px', borderRadius: '4px', border: '2px solid #0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: selectedContactIds.includes(contact.id) ? '#0f172a' : 'transparent', marginRight: '16px' }}>
                      {selectedContactIds.includes(contact.id) && <Check size={12} color="#fff" />}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{contact.first_name} {contact.last_name}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{contact.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 'instructions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>
                Add any specific instructions for the AI (e.g., "Mention our recent case study" or "Keep the tone very casual").
              </p>
              <textarea
                placeholder="Custom instructions (optional)..."
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                style={{ width: '100%', minHeight: '200px', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '15px', resize: 'none', boxSizing: 'border-box' }}
              />
            </div>
          )}

          {step === 'generating' && (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <div style={{ display: 'inline-flex', padding: '24px', borderRadius: '50%', backgroundColor: '#f8fafc', color: '#0f172a', marginBottom: '24px' }}>
                <Loader2 size={48} className="animate-spin" />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>Generating Emails...</h3>
              <p style={{ color: '#64748b' }}>The AI is crafting {selectedContactIds.length} personalized messages for you.</p>
              {!isGenerating && (
                <button 
                  onClick={onClose}
                  style={{ marginTop: '24px', padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: 'pointer' }}
                >
                  Close & View Drafts
                </button>
              )}
            </div>
          )}
        </div>

        {step !== 'generating' && (
          <div style={{ padding: '20px 24px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
            <button 
              onClick={() => step === 'select_template' ? onClose() : setStep(step === 'review_contacts' ? 'select_template' : 'review_contacts')}
              style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '600', cursor: 'pointer' }}
            >
              {step === 'select_template' ? 'Cancel' : 'Back'}
            </button>
            <button 
              disabled={step === 'select_template' ? !selectedTemplateId : selectedContactIds.length === 0}
              onClick={step === 'instructions' ? handleGenerate : handleNext}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', borderRadius: '8px', border: 'none', 
                backgroundColor: (step === 'select_template' ? !selectedTemplateId : selectedContactIds.length === 0) ? '#cbd5e1' : '#0f172a', 
                color: '#fff', fontWeight: '600', cursor: 'pointer' 
              }}
            >
              {step === 'instructions' ? <><Wand2 size={18} /> Generate</> : 'Continue'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
