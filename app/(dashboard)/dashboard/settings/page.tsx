"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { SenderProfile } from '@/types';
import { DashboardHeader } from '@/components/DashboardHeader';
import { 
  User as UserIcon, 
  Mail, 
  Settings as SettingsIcon, 
  ShieldCheck, 
  LogOut,
  Save,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  useEffect(() => {
    document.title = "Settings | MailAI";
  }, []);
  
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Partial<SenderProfile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        setUser(authUser);
        const res = await fetch('/api/profile');
        const data = await res.json();
        setProfile(data);
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const router = useRouter();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) {
    return <div style={{ padding: '40px' }}><Loader2 size={32} className="animate-spin" /></div>;
  }

  return (
    <>
      <DashboardHeader title="Settings" subtitle="Manage your sender profile and account settings." />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Sender Profile Section */}
          <div style={{ backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#f1f5f9', color: '#0f172a' }}><UserIcon size={20} /></div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Sender Profile</h2>
            </div>
            <form onSubmit={handleSave} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Full Name</label>
                  <input type="text" value={profile.full_name || ''} onChange={e => setProfile({ ...profile, full_name: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Email Address</label>
                  <input type="email" value={user?.email || ''} readOnly style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', color: '#64748b', cursor: 'not-allowed', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Company</label>
                  <input type="text" value={profile.company || ''} onChange={e => setProfile({ ...profile, company: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Role</label>
                  <input type="text" value={profile.role || ''} onChange={e => setProfile({ ...profile, role: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>What do you sell or offer?</label>
                <textarea value={profile.offering || ''} onChange={e => setProfile({ ...profile, offering: e.target.value })} style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', resize: 'none', boxSizing: 'border-box' }} placeholder="e.g. AI-powered recruitment tools for tech startups..." />
                <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>This helps the AI personalize your outreach messages.</p>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Email Signature</label>
                <textarea value={profile.signature || ''} onChange={e => setProfile({ ...profile, signature: e.target.value })} style={{ width: '100%', minHeight: '80px', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontFamily: 'monospace', resize: 'none', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button disabled={saving} type="submit" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer' }}>
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  Save Profile
                </button>
              </div>
            </form>
          </div>

          {/* Email Settings Section */}
          <div style={{ backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#f1f5f9', color: '#0f172a' }}><Mail size={20} /></div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Email Settings</h2>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px' }}>
                <div style={{ color: '#3b82f6' }}><ShieldCheck size={24} /></div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px 0' }}>Domain Verification</h4>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' }}>
                    Currently sending from <strong>onboarding@resend.dev</strong>. To send from your own domain, you'll need to verify it in your Resend account.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Account Section */}
          <div style={{ backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#f1f5f9', color: '#0f172a' }}><ShieldCheck size={20} /></div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Account</h2>
            </div>
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px 0' }}>Security</h4>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Manage your password and authentication methods.</p>
                </div>
                <button style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Change Password</button>
              </div>
              <div style={{ paddingTop: '20px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#ef4444', margin: '0 0 4px 0' }}>Sign Out</h4>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Log out of your current session on this device.</p>
                </div>
                <button onClick={handleSignOut} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px', border: '1px solid #fecaca', backgroundColor: '#fff', color: '#ef4444', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
  );
}
