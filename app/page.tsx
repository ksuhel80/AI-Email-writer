"use client";

import React from 'react';
import Link from 'next/link';
import { 
  Mail, 
  Wand2, 
  BarChart3, 
  Users, 
  FileText, 
  Send, 
  Repeat, 
  ArrowRight, 
  CheckCircle2,
  Cpu
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fff', color: '#0f172a', fontFamily: 'system-ui, sans-serif' }}>
      {/* Navbar */}
      <nav style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, backgroundColor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(10px)', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ backgroundColor: '#0f172a', padding: '6px', borderRadius: '8px', color: '#fff' }}><Mail size={24} /></div>
          <span style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '-0.025em' }}>MailAI</span>
        </div>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <Link href="/login" style={{ fontSize: '14px', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>Log In</Link>
          <Link href="/signup" style={{ backgroundColor: '#0f172a', color: '#fff', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: '600', textDecoration: 'none' }}>Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ padding: '100px 20px', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'inline-flex', padding: '8px 16px', backgroundColor: '#f1f5f9', borderRadius: '999px', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '24px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          ✨ Powered by Gemini 2.0 Flash
        </div>
        <h1 style={{ fontSize: '64px', fontWeight: '900', letterSpacing: '-0.04em', lineHeight: '1.1', marginBottom: '24px', margin: '0 0 24px 0' }}>
          Write Better Outreach <br />
          <span style={{ color: '#3b82f6' }}>Emails with AI</span>
        </h1>
        <p style={{ fontSize: '20px', color: '#64748b', lineHeight: '1.6', marginBottom: '40px' }}>
          Generate personalized emails for every contact in seconds. <br />
          Track opens, replies, and close more deals with intelligent automation.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <Link href="/signup" style={{ backgroundColor: '#0f172a', color: '#fff', padding: '16px 32px', borderRadius: '12px', fontSize: '18px', fontWeight: '700', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Start Writing for Free <ArrowRight size={20} />
          </Link>
          <Link href="#features" style={{ backgroundColor: '#fff', color: '#0f172a', padding: '16px 32px', borderRadius: '12px', fontSize: '18px', fontWeight: '700', textDecoration: 'none', border: '1px solid #e2e8f0' }}>
            Explore Features
          </Link>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" style={{ padding: '100px 40px', backgroundColor: '#f8fafc' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '16px' }}>Everything you need to scale outreach</h2>
            <p style={{ color: '#64748b', fontSize: '18px' }}>Powerful tools to help you land more meetings and grow your business.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '32px' }}>
            {[
              { title: 'AI Personalization', desc: 'Gemini-powered emails that sound human and reference recipient specific details.', icon: Wand2, color: '#3b82f6' },
              { title: 'Campaign Analytics', desc: 'Real-time tracking for opens, clicks, and replies across all your outreach.', icon: BarChart3, color: '#10b981' },
              { title: 'Contact Management', desc: 'Organize leads into lists, import from CSV, and track outreach history.', icon: Users, color: '#8b5cf6' },
              { title: 'Email Templates', desc: 'Create reusable structures for cold outreach, follow-ups, and more.', icon: FileText, color: '#f59e0b' },
              { title: 'Bulk Sending', desc: 'Send hundreds of personalized emails at once through our Resend integration.', icon: Send, color: '#ec4899' },
              { title: 'Follow-up Sequences', desc: 'Automate multi-step sequences to ensure you never miss a lead.', icon: Repeat, color: '#06b6d4' },
            ].map((f, i) => (
              <div key={i} style={{ padding: '32px', backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #f1f5f9', transition: 'transform 0.2s' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: `${f.color}15`, color: f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                  <f.icon size={24} />
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '12px', margin: '0 0 12px 0' }}>{f.title}</h3>
                <p style={{ color: '#64748b', lineHeight: '1.6', margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '100px 40px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '16px' }}>How it works</h2>
            <p style={{ color: '#64748b', fontSize: '18px' }}>Start sending better emails in three simple steps.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
            {[
              { step: 1, title: 'Import your contacts', desc: 'Upload a CSV of your leads or add them manually. Organize them into lists for targeted campaigns.' },
              { step: 2, title: 'Choose a template', desc: 'Select from our library or create your own. The AI uses these as a foundation for personalization.' },
              { step: 3, title: 'Generate & Send', desc: 'Our AI crafts unique messages for every person. Review, hit send, and watch the replies roll in.' },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: '32px', alignItems: 'flex-start' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#0f172a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', flexShrink: 0 }}>{s.step}</div>
                <div>
                  <h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '8px', margin: '0 0 8px 0' }}>{s.title}</h3>
                  <p style={{ color: '#64748b', fontSize: '16px', lineHeight: '1.6', margin: 0 }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '100px 20px', textAlign: 'center', backgroundColor: '#0f172a', color: '#fff' }}>
        <h2 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '24px' }}>Ready to transform your outreach?</h2>
        <p style={{ fontSize: '18px', color: '#94a3b8', marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px auto' }}>
          Join hundreds of sales teams and founders who use MailAI to grow their business.
        </p>
        <Link href="/signup" style={{ backgroundColor: '#fff', color: '#0f172a', padding: '16px 40px', borderRadius: '12px', fontSize: '18px', fontWeight: '700', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          Get Started for Free <ArrowRight size={20} />
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ padding: '60px 40px', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ backgroundColor: '#0f172a', padding: '4px', borderRadius: '6px', color: '#fff' }}><Mail size={16} /></div>
            <span style={{ fontSize: '16px', fontWeight: '800' }}>MailAI</span>
          </div>
          <div style={{ color: '#94a3b8', fontSize: '14px' }}>
            © 2026 MailAI. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <Cpu size={20} color="#64748b" style={{ cursor: 'pointer' }} />
          </div>
        </div>
      </footer>
    </div>
  );
}
