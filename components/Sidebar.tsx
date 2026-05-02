"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  FolderOpen, 
  FileText, 
  Megaphone, 
  Mail, 
  Settings, 
  LogOut,
  Mail as MailIcon,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  userEmail?: string;
  onSignOut: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  userEmail,
  onSignOut,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) setIsOpen(true);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, route: '/dashboard' },
    { label: 'Contacts', icon: Users, route: '/dashboard/contacts' },
    { label: 'Lists', icon: FolderOpen, route: '/dashboard/lists' },
    { label: 'Templates', icon: FileText, route: '/dashboard/templates' },
    { label: 'Campaigns', icon: Megaphone, route: '/dashboard/campaigns' },
    { label: 'Emails', icon: Mail, route: '/dashboard/emails' },
    { label: 'Settings', icon: Settings, route: '/dashboard/settings' },
  ];

  return (
    <>
      {/* Mobile Header */}
      {isMobile && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, height: '60px', backgroundColor: '#0f172a', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', zIndex: 1000
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MailIcon size={20} />
            <span style={{ fontWeight: '700' }}>MailAI</span>
          </div>
          <button onClick={() => setIsOpen(!isOpen)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      )}

      {/* Backdrop for mobile */}
      {isMobile && isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 999 }} 
        />
      )}

      <div
        style={{
          width: '240px',
          height: '100vh',
          backgroundColor: '#0f172a',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          left: 0,
          top: 0,
          zIndex: 1001,
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease',
        }}
      >
        <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ backgroundColor: '#fff', padding: '6px', borderRadius: '8px', color: '#0f172a' }}>
            <MailIcon size={24} />
          </div>
          <span style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.025em' }}>MailAI</span>
        </div>

        <nav style={{ flex: 1, padding: '12px' }}>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navItems.map((item) => {
              const isActive = pathname === item.route;
              const Icon = item.icon;
              return (
                <li key={item.route}>
                  <Link
                    href={item.route}
                    onClick={() => isMobile && setIsOpen(false)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      backgroundColor: isActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                      color: isActive ? '#fff' : '#94a3b8',
                      fontSize: '14px',
                      fontWeight: '500',
                      textDecoration: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    <Icon size={20} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div style={{ padding: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div style={{ padding: '12px 16px', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.05)', marginBottom: '12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '4px' }}>
              Logged in as
            </div>
            <div style={{ fontSize: '13px', fontWeight: '500', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {userEmail || 'user@example.com'}
            </div>
          </div>
          <button
            onClick={() => {
              console.log("Sign out clicked");
              onSignOut();
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#ef4444',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </div>
    </>
  );
};
