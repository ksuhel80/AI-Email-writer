"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Sidebar } from '@/components/Sidebar';
import { User } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        if (!currentUser) {
          router.push('/login');
        } else {
          setUser(currentUser);
        }
      } catch (error) {
        console.error('Error checking user:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    checkUser();
  }, [router]);

  const handleSignOut = async () => {
    try {
      console.log("Starting sign out...");
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      console.log("Sign out successful, redirecting...");
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      // Fallback redirect even if there's an error
      router.push('/login');
    }
  };

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
        <Loader2 size={40} className="animate-spin" color="#0f172a" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <Sidebar 
        userEmail={user.email} 
        onSignOut={handleSignOut} 
      />
      <main style={{ flex: 1, marginLeft: '240px', padding: '40px', maxWidth: '1200px' }}>
        {children}
      </main>
    </div>
  );
}
