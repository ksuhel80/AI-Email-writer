"use client";

import React, { useState, useCallback } from 'react';
import Papa from 'papaparse';
import { Upload, X, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { Contact } from '@/types';

interface CSVImporterProps {
  onImport: (contacts: Partial<Contact>[]) => void;
  listId?: string;
  onClose: () => void;
}

type Step = 'upload' | 'map' | 'preview' | 'confirm';

export const CSVImporter: React.FC<CSVImporterProps> = ({
  onImport,
  listId,
  onClose,
}) => {
  const [step, setStep] = useState<Step>('upload');
  const [csvData, setCsvData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({
    email: '',
    first_name: '',
    last_name: '',
    company: '',
    role: '',
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setCsvData(results.data);
          setHeaders(Object.keys(results.data[0] || {}));
          setStep('map');
        },
      });
    }
  };

  const handleMap = (field: string, csvHeader: string) => {
    setMapping((prev) => ({ ...prev, [field]: csvHeader }));
  };

  const getMappedContacts = useCallback(() => {
    return csvData.map((row) => {
      const contact: Partial<Contact> = {
        status: 'active',
        tags: [],
      };
      Object.entries(mapping).forEach(([field, header]) => {
        if (header) {
          (contact as any)[field] = row[header];
        }
      });
      return contact;
    });
  }, [csvData, mapping]);

  const isValidMapping = mapping.email !== '';

  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const renderUpload = () => (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: '#f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
          color: '#64748b',
        }}
      >
        <Upload size={32} />
      </div>
      <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Upload CSV File</h3>
      <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>
        Select a .csv file to import your contacts
      </p>
      <input
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        id="csv-upload"
        style={{ display: 'none' }}
      />
      <label
        htmlFor="csv-upload"
        style={{
          backgroundColor: '#0f172a',
          color: '#fff',
          padding: '10px 24px',
          borderRadius: '8px',
          fontWeight: '600',
          cursor: 'pointer',
          display: 'inline-block',
        }}
      >
        Choose File
      </label>
    </div>
  );

  const renderMapping = () => (
    <div style={{ padding: '20px' }}>
      <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Map Columns</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {Object.keys(mapping).map((field) => (
          <div key={field} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ flex: 1, fontSize: '14px', fontWeight: '500', color: '#475569', textTransform: 'capitalize' }}>
              {field.replace('_', ' ')} {field === 'email' && '*'}
            </div>
            <select
              value={mapping[field]}
              onChange={(e) => handleMap(field, e.target.value)}
              style={{ flex: 1.5, padding: '8px', borderRadius: '6px', border: '1px solid #e2e8f0' }}
            >
              <option value="">-- Select Column --</option>
              {headers.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
      {!isValidMapping && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px', color: '#ef4444', fontSize: '13px' }}>
          <AlertCircle size={14} />
          <span>Email column mapping is required</span>
        </div>
      )}
      <button
        disabled={!isValidMapping}
        onClick={() => setStep('preview')}
        style={{
          width: '100%',
          backgroundColor: isValidMapping ? '#0f172a' : '#cbd5e1',
          color: '#fff',
          padding: '10px',
          borderRadius: '8px',
          fontWeight: '600',
          marginTop: '24px',
          border: 'none',
          cursor: isValidMapping ? 'pointer' : 'not-allowed',
        }}
      >
        Continue to Preview
      </button>
    </div>
  );

  const renderPreview = () => {
    const previewContacts = getMappedContacts().slice(0, 5);
    return (
      <div style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Preview (First 5 rows)</h3>
        <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <tr>
                {Object.keys(mapping).map(f => <th key={f} style={{ padding: '8px', textAlign: 'left' }}>{f}</th>)}
              </tr>
            </thead>
            <tbody>
              {previewContacts.map((c, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  {Object.keys(mapping).map(f => (
                    <td key={f} style={{ padding: '8px', color: '#64748b' }}>{(c as any)[f] || '-'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: '16px', fontSize: '14px', color: '#64748b' }}>
          Total rows found: {csvData.length}
        </div>
        <button
          onClick={() => setStep('confirm')}
          style={{
            width: '100%',
            backgroundColor: '#0f172a',
            color: '#fff',
            padding: '10px',
            borderRadius: '8px',
            fontWeight: '600',
            marginTop: '24px',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Proceed to Import
        </button>
      </div>
    );
  };

  const renderConfirm = () => (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: '#dcfce7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
          color: '#15803d',
        }}
      >
        <Check size={32} />
      </div>
      <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Ready to Import</h3>
      <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>
        We are ready to import {csvData.length} contacts.
      </p>
      <button
        onClick={() => onImport(getMappedContacts())}
        style={{
          width: '100%',
          backgroundColor: '#10b981',
          color: '#fff',
          padding: '12px',
          borderRadius: '8px',
          fontWeight: '600',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        Confirm Import
      </button>
      <button
        onClick={() => setStep('upload')}
        style={{
          width: '100%',
          backgroundColor: 'transparent',
          color: '#64748b',
          padding: '10px',
          borderRadius: '8px',
          fontWeight: '600',
          marginTop: '12px',
          border: '1px solid #e2e8f0',
          cursor: 'pointer',
        }}
      >
        Start Over
      </button>
    </div>
  );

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
          width: '100%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            border: 'none',
            backgroundColor: 'transparent',
            cursor: 'pointer',
            color: '#64748b',
            zIndex: 1,
          }}
        >
          <X size={20} />
        </button>

        <div style={{ padding: '24px 24px 0 24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>Import Contacts</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px' }}>
            {['upload', 'map', 'preview', 'confirm'].map((s, i) => (
              <React.Fragment key={s}>
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: step === s ? '#0f172a' : '#e2e8f0',
                  }}
                />
                {i < 3 && <div style={{ height: '2px', flex: 1, backgroundColor: '#f1f5f9' }} />}
              </React.Fragment>
            ))}
          </div>
        </div>

        {step === 'upload' && renderUpload()}
        {step === 'map' && renderMapping()}
        {step === 'preview' && renderPreview()}
        {step === 'confirm' && renderConfirm()}
      </div>
    </div>
  );
};
