'use client';

import React, { useState } from 'react';
import { apiClient } from '@/utils/api';

interface ShareModalProps {
  docId: string;
  isOpen: boolean;
  onClose: () => void;
  currentPermissions: { editors: string[]; viewers: string[] };
}

export default function ShareModal({ docId, isOpen, onClose, currentPermissions }: ShareModalProps) {
  const editors = currentPermissions?.editors ?? [];
  const viewers = currentPermissions?.viewers ?? [];
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<'editor' | 'viewer'>('editor');
  const [linkAccess, setLinkAccess] = useState<'restricted' | 'anyone'>('restricted');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError(null);
    try {
      await apiClient.shareDoc(docId, email, permission);
      setEmail('');
      alert('Document shared successfully!');
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to share document');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="share-modal-panel bg-white p-4 sm:p-6 rounded-lg shadow-lg w-full max-w-md border border-gray-200">
        <div className="share-modal-heading"><div><p className="share-modal-kicker">Document access</p><h2 className="text-xl font-bold mb-1 text-gray-900">Share document</h2><p className="share-modal-subtitle">Invite people to collaborate on this document.</p></div><button type="button" className="share-modal-close" onClick={onClose} aria-label="Close">×</button></div>
        <form onSubmit={handleShare}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 sm:p-2 border border-gray-200 rounded bg-white text-gray-900 focus:outline-none focus:border-indigo-500 text-base"
              placeholder="user@example.com"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 text-gray-700">Permission</label>
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value as 'editor' | 'viewer')}
              className="w-full p-3 sm:p-2 border border-gray-200 rounded bg-white text-gray-900 focus:outline-none focus:border-indigo-500 text-base"
            >
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <div className="share-access-section"><h3>People with access</h3><div className="share-access-list"><div className="share-access-row"><span className="share-access-avatar">Y</span><span><strong>You</strong><small>Document owner</small></span><em>Owner</em></div>{editors.map((person) => <div className="share-access-row" key={`editor-${person}`}><span className="share-access-avatar blue">{person.charAt(0).toUpperCase()}</span><span><strong>{person}</strong><small>Can edit</small></span><em>Editor</em></div>)}{viewers.map((person) => <div className="share-access-row" key={`viewer-${person}`}><span className="share-access-avatar green">{person.charAt(0).toUpperCase()}</span><span><strong>{person}</strong><small>Can view</small></span><em>Viewer</em></div>)}</div></div>
          <div className="share-link-section"><div><h3>Link access</h3><p>{linkAccess === 'restricted' ? 'Only invited people can open this document.' : 'Anyone with the link can open this document.'}</p></div><select value={linkAccess} onChange={(e) => setLinkAccess(e.target.value as 'restricted' | 'anyone')} aria-label="Link access"><option value="restricted">Restricted</option><option value="anyone">Anyone with link</option></select></div>
          {error && <p className="text-red-400 mb-4 text-sm">{error}</p>}
          <div className="flex flex-col sm:flex-row justify-end gap-2 sm:space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 sm:py-2 bg-white text-gray-700 border border-gray-200 rounded hover:bg-gray-50 transition-colors text-base sm:text-sm min-h-[44px] sm:min-h-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-3 sm:py-2 bg-[var(--accent)] text-white rounded hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-colors text-base sm:text-sm min-h-[44px] sm:min-h-0"
            >
              {loading ? 'Sharing...' : 'Share'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
