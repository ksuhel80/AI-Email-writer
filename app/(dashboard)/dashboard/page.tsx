"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardStats, Email } from '@/types';
import { useEmails } from '@/hooks/useEmails';
import { DashboardHeader } from '@/components/DashboardHeader';
import { StatsCard } from '@/components/StatsCard';
import { EmailCard } from '@/components/EmailCard';
import { EmailEditor } from '@/components/EmailEditor';
import { DashboardSkeleton } from '@/components/Skeleton';
import { 
  Users, 
  Send, 
  Eye, 
  Megaphone, 
  Plus, 
  ArrowRight, 
  PenSquare, 
  UserPlus,
  PlusCircle
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  useEffect(() => {
    document.title = "Dashboard | MailAI";
  }, []);
  const router = useRouter();
  const { fetchEmails, emails, updateEmail, sendEmail, deleteEmail, improveEmail, analyzeEmailScore, generateSubjects } = useEmails();
  
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch stats and emails in parallel
      const [statsRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetchEmails({ limit: 5 } as any)
      ]);
      
      const statsData = await statsRes.json();
      setStats(statsData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, [fetchEmails]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleQuickCompose = () => {
    router.push('/dashboard/emails?compose=true');
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <>
      <DashboardHeader 
        title="Welcome Back"
        subtitle="Here's what's happening with your email campaigns today."
        action={{
          label: 'Compose Email',
          onClick: handleQuickCompose
        }}
      />

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '40px' }}>
              <StatsCard 
                title="Total Contacts" 
                value={stats?.total_contacts || 0} 
                subtitle="Contacts in your database" 
                icon={Users} 
                color="#3b82f6" 
              />
              <StatsCard 
                title="Emails Sent" 
                value={stats?.total_emails_sent || 0} 
                subtitle="Sent this month" 
                icon={Send} 
                color="#10b981" 
              />
              <StatsCard 
                title="Open Rate" 
                value={`${stats?.open_rate || 0}%`} 
                subtitle="Average across campaigns" 
                icon={Eye} 
                color="#8b5cf6" 
              />
              <StatsCard 
                title="Active Campaigns" 
                value={stats?.total_campaigns || 0} 
                subtitle="Currently running" 
                icon={Megaphone} 
                color="#f59e0b" 
              />
            </div>

            {/* Quick Actions */}
            <div style={{ marginBottom: '40px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '20px' }}>Quick Actions</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                <div 
                  onClick={() => router.push('/dashboard/contacts')}
                  style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = '#f1f5f9'}
                >
                  <div style={{ color: '#3b82f6', marginBottom: '16px' }}><UserPlus size={24} /></div>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 8px 0' }}>Add Contacts</h3>
                  <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>Import or manually add new people to your lists.</p>
                </div>
                <div 
                  onClick={() => router.push('/dashboard/campaigns')}
                  style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = '#10b981'}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = '#f1f5f9'}
                >
                  <div style={{ color: '#10b981', marginBottom: '16px' }}><PlusCircle size={24} /></div>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 8px 0' }}>Create Campaign</h3>
                  <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>Start a new automated email sequence for a list.</p>
                </div>
                <div 
                  onClick={handleQuickCompose}
                  style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = '#8b5cf6'}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = '#f1f5f9'}
                >
                  <div style={{ color: '#8b5cf6', marginBottom: '16px' }}><PenSquare size={24} /></div>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 8px 0' }}>Write Email</h3>
                  <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>Craft a one-off personalized email with AI help.</p>
                </div>
              </div>
            </div>

            {/* Recent Emails */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Recent Emails</h2>
                <Link 
                  href="/dashboard/emails" 
                  style={{ fontSize: '14px', fontWeight: '600', color: '#3b82f6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  View All <ArrowRight size={16} />
                </Link>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {emails.slice(0, 5).map((email) => (
                  <EmailCard 
                    key={email.id} 
                    email={email} 
                    onEdit={(e) => setSelectedEmail(e)} 
                    onSend={sendEmail} 
                    onDelete={deleteEmail} 
                  />
                ))}
                {emails.length === 0 && (
                  <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', backgroundColor: '#fff', borderRadius: '12px', border: '1px dashed #e2e8f0', color: '#64748b' }}>
                    No recent emails found.
                  </div>
                )}
              </div>
            </div>

        {/* Floating Quick Compose Button */}
        <button
          onClick={handleQuickCompose}
          style={{
            position: 'fixed',
            bottom: '32px',
            right: '32px',
            width: '56px',
            height: '56px',
            borderRadius: '28px',
            backgroundColor: '#0f172a',
            color: '#fff',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            cursor: 'pointer',
            transition: 'transform 0.2s',
            zIndex: 90,
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <Plus size={24} />
        </button>

        {/* Email Editor Modal */}
        {selectedEmail && (
          <EmailEditor 
            email={selectedEmail} 
            onClose={() => setSelectedEmail(null)} 
            onSave={async (id, data) => {
              await updateEmail(id, data);
              setSelectedEmail(null);
              fetchDashboardData();
            }}
            onSend={async (id) => {
              await sendEmail(id);
              setSelectedEmail(null);
              fetchDashboardData();
            }}
            onImprove={async (id, instruction) => {
              const improved = await improveEmail(id, instruction);
              setSelectedEmail(improved);
            }}
            onAnalyze={analyzeEmailScore}
            onGenerateSubjects={generateSubjects}
          />
        )}
      </>
  );
}
