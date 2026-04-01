import React, { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Upload,
  Trash2,
  Search,
  Filter,
  ExternalLink,
  Plus,
  PanelLeft,
  LayoutDashboard,
  MessageSquare,
  Files,
  LogOut,
  Loader2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { firebaseService } from '../services/firebaseService';
import { useDocuments, useUploadDocument } from '../hooks/useDocuments';

const DocumentsPage: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [currentUser, setCurrentUser] = useState(firebaseService.getCurrentUser());
  const [docPendingDeletion, setDocPendingDeletion] = useState<{ id: string; name: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  useEffect(() => {
    const unsubscribe = firebaseService.onAuthStateChanged(setCurrentUser);
    return unsubscribe;
  }, []);
  const { documents, loading, error, refetch, deleteDocument: deleteBackendDocument, deletingIds } = useDocuments(currentUser?.uid);
  const { upload, uploading, error: uploadError } = useUploadDocument(currentUser?.uid);

  const formatRelativeTime = (isoDate?: string) => {
    if (!isoDate) return 'Unknown';
    const date = new Date(isoDate);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const uiDocuments = useMemo(() => {
    return documents.map((doc) => {
      const extension = doc.filename.split('.').pop()?.toUpperCase() || 'FILE';
      return {
        id: doc.doc_id,
        name: doc.filename,
        type: extension,
        uploadedAt: formatRelativeTime(doc.ingested_at),
        pages: doc.total_pages ?? '--',
        chunks: doc.total_chunks ?? '--',
      };
    });
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    if (!searchQuery.trim()) return uiDocuments;
    const q = searchQuery.toLowerCase();
    return uiDocuments.filter((doc) => doc.name.toLowerCase().includes(q));
  }, [searchQuery, uiDocuments]);

  const totalPages = useMemo(
    () => documents.reduce((sum, doc) => sum + (doc.total_pages || 0), 0),
    [documents]
  );

  const totalChunks = useMemo(
    () => documents.reduce((sum, doc) => sum + (doc.total_chunks || 0), 0),
    [documents]
  );

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !currentUser) return;

    const files = Array.from(fileList);
    for (const file of files) {
      await upload(file);
    }

    await refetch();
  };

  const openDeleteDialog = (docId: string, docName: string) => {
    setDocPendingDeletion({ id: docId, name: docName });
    setDeleteError(null);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!docPendingDeletion) return;
    setDeleteError(null);
    try {
      await deleteBackendDocument(docPendingDeletion.id);
      setConfirmOpen(false);
      setDocPendingDeletion(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete document';
      setDeleteError(message);
    }
  };

  const handleCancelDelete = () => {
    setConfirmOpen(false);
    setDocPendingDeletion(null);
    setDeleteError(null);
  };

  const handleLogout = async () => {
    await firebaseService.logout();
    navigate('/login');
  };

  const handleSelectFiles = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    handleUploadFiles(files).catch((uploadErr) => {
      console.error('Upload failed from file input:', uploadErr);
    });
    e.currentTarget.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!currentUser) return;
    const files = e.dataTransfer.files;
    handleUploadFiles(files).catch((uploadErr) => {
      console.error('Upload failed from drag and drop:', uploadErr);
    });
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {}
      {isSidebarOpen && (
        <aside className="w-72 h-full bg-white border-r border-slate-200 flex flex-col z-20">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-white font-bold text-lg">L</div>
              <span className="font-bold text-slate-900 tracking-tight">Learning AI</span>
            </Link>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            <Link to="/chat" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-all font-medium">
              <MessageSquare size={18} /> Chat Workspace
            </Link>
            <Link to="/documents" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-brand-50 text-brand-700 font-bold border border-brand/10 shadow-sm">
              <Files size={18} /> Knowledge Base
            </Link>
          </nav>
          <div className="p-4 border-t border-slate-100">
             <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 text-red-500 rounded-xl hover:bg-red-50 transition-colors text-sm font-bold">
               <LogOut size={18} /> Sign Out
             </button>
          </div>
        </aside>
      )}
      {}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="h-16 px-8 bg-white border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                <PanelLeft size={20} />
              </button>
            )}
            <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">Documents</h1>
          </div>
          <button
            onClick={handleSelectFiles}
            disabled={uploading || !currentUser}
            className="bg-brand text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-brand-600 transition-all shadow-soft disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {uploading ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
            {!currentUser ? 'Sign in to upload' : uploading ? 'Uploading...' : 'Upload Document'}
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-8 max-w-7xl mx-auto w-full">
          {}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[
              { label: 'Total Files', value: `${documents.length}`, icon: <Files />, color: 'bg-blue-500' },
              { label: 'Indexed Pages', value: `${totalPages}`, icon: <FileText />, color: 'bg-emerald-500' },
              { label: 'Total Chunks', value: `${totalChunks}`, icon: <LayoutDashboard />, color: 'bg-amber-500' }
            ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft flex items-center gap-5">
                <div className={`w-12 h-12 ${stat.color} text-white rounded-2xl flex items-center justify-center shadow-lg`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-[10px] uppercase font-extrabold text-slate-400 tracking-widest">{stat.label}</p>
                  <p className="text-2xl font-black text-slate-900 leading-tight">{stat.value}</p>
                </div>
              </div>
            ))}
          </div>
          {}
          <div 
            className={`mb-10 p-12 border-2 border-dashed rounded-[32px] transition-all flex flex-col items-center text-center ${
              isDragging ? 'border-brand bg-brand/5 scale-[1.01]' : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <div className="w-16 h-16 bg-brand/10 text-brand rounded-2xl flex items-center justify-center mb-4 shadow-inner">
              {uploading ? <Loader2 size={32} className="animate-spin" /> : <Upload size={32} />}
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">
              {uploading ? 'Uploading Documents...' : 'Drag & Drop Documents'}
            </h3>
            <p className="text-slate-500 text-sm mb-6 max-w-sm">
              Support for PDF, DOCX, XLSX files up to 20MB.
            </p>
            <button
              onClick={handleSelectFiles}
              disabled={uploading || !currentUser}
              className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {!currentUser ? 'Sign in to upload' : uploading ? 'Uploading...' : 'Select Files'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.doc,.xlsx,.xls"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>

          {(error || uploadError) && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {uploadError || error}
            </div>
          )}
          {}
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-soft overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h3 className="font-bold text-slate-900">Your Knowledge Base</h3>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search docs..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-1 focus:ring-brand/20 w-64"
                  />
                </div>
                <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg">
                  <Filter size={20} />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-6 py-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Document Name</th>
                    <th className="px-6 py-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Pages &amp; Chunks</th>
                    <th className="px-6 py-4 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Uploaded</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-slate-500 text-sm">
                        Loading documents...
                      </td>
                    </tr>
                  ) : filteredDocuments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-slate-500 text-sm">
                        No documents found.
                      </td>
                    </tr>
                  ) : filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="group hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-md ${
                            doc.type === 'PDF' ? 'bg-rose-500' : 'bg-blue-500'
                          }`}>
                            {doc.type}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm group-hover:text-brand transition-colors">{doc.name}</p>
                            <p className="text-[10px] text-slate-400 font-bold tracking-tight">{doc.pages} Pages • {doc.chunks} Chunks</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-xs font-medium text-slate-500">{doc.pages} Pages • {doc.chunks} Chunks</span>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-xs font-medium text-slate-500">{doc.uploadedAt}</span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={() => openDeleteDialog(doc.id, doc.name)}
                            disabled={deletingIds.has(doc.id)}
                          >
                            {deletingIds.has(doc.id) ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
      {confirmOpen && docPendingDeletion && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete document?</h3>
            <p className="text-sm text-slate-600 mb-4">
              "{docPendingDeletion.name}" will be removed from storage and the AI workspace. This cannot be undone.
            </p>
            {deleteError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {deleteError}
              </div>
            )}
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-500 text-white hover:bg-red-600 flex items-center gap-2"
                disabled={deletingIds.has(docPendingDeletion.id)}
              >
                {deletingIds.has(docPendingDeletion.id) ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentsPage;
