"use client";

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Email } from '@/types';
import { X, Wand2, Send, Save, Type, Clock, CheckCircle2, AlertCircle, BarChart3, Loader2, List } from 'lucide-react';

interface EmailEditorProps {
  email: Email;
  onSave: (id: string, data: Partial<Email>) => void;
  onSend: (id: string) => void;
  onImprove: (id: string, instruction: string) => void;
  onAnalyze?: (subject: string, body: string) => Promise<{ score: number; feedback: string[]; suggestions: string[] }>;
  onGenerateSubjects?: (body: string) => Promise<string[]>;
  onClose: () => void;
}

export const EmailEditor: React.FC<EmailEditorProps> = ({
  email,
  onSave,
  onSend,
  onImprove,
  onAnalyze,
  onGenerateSubjects,
  onClose,
}) => {
  const [subject, setSubject] = useState(email.subject);
  const [body, setBody] = useState(email.body);
  const [improveInstruction, setImproveInstruction] = useState('');
  const [showImproveInput, setShowImproveInput] = useState(false);
  const [scoreData, setScoreData] = useState<{ score: number; feedback: string[]; suggestions: string[] }>({ 
    score: 0, 
    feedback: [], 
    suggestions: [] 
  });
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [suggestedSubjects, setSuggestedSubjects] = useState<string[]>([]);
  const [showSubjects, setShowSubjects] = useState(false);

  const wordCount = useMemo(() => body.trim() ? body.trim().split(/\s+/).length : 0, [body]);
  const readTime = useMemo(() => Math.ceil(wordCount / 200), [wordCount]);

  const handleAnalyze = useCallback(async (s: string = subject, b: string = body) => {
    if (!onAnalyze) return;
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const result = await onAnalyze(s, b);
      if (result) {
        setScoreData(result);
      } else {
        setAnalysisError("Could not analyze score");
      }
    } catch (error: any) {
      console.error("Analysis failed:", error);
      setAnalysisError(error.message || "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  }, [onAnalyze, subject, body]);

  const handleGenerateSubjects = async () => {
    if (!onGenerateSubjects) return;
    try {
      const subjects = await onGenerateSubjects(body);
      if (subjects) {
        setSuggestedSubjects(subjects);
        setShowSubjects(true);
      }
    } catch (error) {
      console.error("Failed to generate subjects:", error);
    }
  };

  // Update local state when email prop changes (e.g. after AI improvement)
  useEffect(() => {
    setSubject(email.subject);
    setBody(email.body);
    // We don't auto-analyze here anymore to save quota
  }, [email.id, email.subject, email.body]);

  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          width: '95%',
          maxWidth: '1000px',
          height: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', padding: '16px 24px', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>Edit Email Draft</h2>
          <button onClick={onClose} style={{ border: 'none', backgroundColor: 'transparent', cursor: 'pointer', color: '#64748b' }}>
            <X size={24} />
          </button>
        </div>

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Main Editor area */}
          <div style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', borderRight: '1px solid #f1f5f9', overflowY: 'auto' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>
                Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '16px', fontWeight: '500', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>
                Email Body
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                style={{
                  flex: 1,
                  width: '100%',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '15px',
                  lineHeight: '1.6',
                  fontFamily: 'monospace',
                  resize: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {showSubjects && suggestedSubjects.length > 0 && (
              <div style={{ padding: '16px', backgroundColor: '#f0f9ff', borderRadius: '12px', border: '1px solid #bae6fd' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0369a1', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <List size={16} /> Suggested Subject Lines
                  </h4>
                  <button onClick={() => setShowSubjects(false)} style={{ border: 'none', background: 'none', color: '#0369a1', cursor: 'pointer' }}>
                    <X size={16} />
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {suggestedSubjects.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => { setSubject(s); setShowSubjects(false); }}
                      style={{ 
                        textAlign: 'left', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e0f2fe', 
                        backgroundColor: '#fff', fontSize: '13px', color: '#0f172a', cursor: 'pointer', transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                      onMouseOut={(e) => e.currentTarget.style.borderColor = '#e0f2fe'}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '24px', color: '#94a3b8', fontSize: '13px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Type size={16} /> {wordCount} words
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={16} /> {readTime} min read
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ width: '320px', backgroundColor: '#f8fafc', padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ position: 'relative', width: '80px', height: '80px', margin: '0 auto 12px' }}>
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="36" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                  <circle
                    cx="40"
                    cy="40"
                    r="36"
                    fill="none"
                    stroke={getScoreColor(scoreData.score)}
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 36}`}
                    strokeDashoffset={`${2 * Math.PI * 36 * (1 - scoreData.score / 100)}`}
                    strokeLinecap="round"
                    transform="rotate(-90 40 40)"
                  />
                </svg>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '20px', fontWeight: '700', color: analysisError ? '#ef4444' : '#0f172a' }}>
                  {analyzing ? <Loader2 size={24} className="animate-spin" /> : (analysisError ? '!' : scoreData.score)}
                </div>
              </div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: analysisError ? '#ef4444' : '#475569', marginBottom: '12px' }}>
                {analysisError ? 'Analysis Failed' : 'Email Quality Score'}
              </div>
              {analysisError && (
                <div style={{ fontSize: '11px', color: '#ef4444', marginBottom: '12px', lineHeight: '1.4' }}>
                  {analysisError.includes('Quota') ? 'AI Limit Reached. Please wait a moment.' : analysisError}
                </div>
              )}
              <button
                onClick={() => handleAnalyze()}
                disabled={analyzing}
                style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '6px', 
                  fontSize: '12px', 
                  fontWeight: '600', 
                  color: '#3b82f6', 
                  backgroundColor: 'transparent', 
                  border: '1px solid #3b82f6', 
                  padding: '6px 12px', 
                  borderRadius: '6px', 
                  cursor: 'pointer' 
                }}
              >
                <BarChart3 size={14} /> {analyzing ? 'Analyzing...' : (scoreData.score > 0 ? 'Re-analyze' : 'Analyze Quality')}
              </button>
            </div>

            {scoreData.feedback.length > 0 && (
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={16} color="#10b981" /> Feedback
                </h4>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {scoreData.feedback.map((item, i) => (
                    <li key={i} style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.4' }}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {scoreData.suggestions.length > 0 && (
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle size={16} color="#f59e0b" /> Suggestions
                </h4>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {scoreData.suggestions.map((item, i) => (
                    <li key={i} style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.4' }}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Toolbar */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {showImproveInput ? (
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  autoFocus
                  placeholder="How can we improve it? (e.g. 'Make it shorter')"
                  value={improveInstruction}
                  onChange={(e) => setImproveInstruction(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && onImprove(email.id, improveInstruction)}
                  style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #3b82f6', fontSize: '14px', width: '250px' }}
                />
                <button
                  onClick={async () => {
                    await onImprove(email.id, improveInstruction);
                    setShowImproveInput(false);
                    setImproveInstruction('');
                    // handleAnalyze(); // Removed auto-analysis to save quota
                  }}
                  style={{ backgroundColor: '#3b82f6', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' }}
                >
                  Apply
                </button>
                <button
                  onClick={() => setShowImproveInput(false)}
                  style={{ backgroundColor: 'transparent', color: '#64748b', border: 'none', cursor: 'pointer' }}
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => setShowImproveInput(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff', color: '#0f172a', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
                >
                  <Wand2 size={18} /> Improve with AI
                </button>
                <button
                  onClick={handleGenerateSubjects}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff', color: '#0f172a', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
                >
                  Generate Subjects
                </button>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => onSave(email.id, { subject, body })}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#fff', color: '#0f172a', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
            >
              <Save size={18} /> Save Draft
            </button>
            <button
              onClick={() => onSend(email.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
            >
              <Send size={18} /> Send Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
