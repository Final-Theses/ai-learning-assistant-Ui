import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
} from 'lucide-react';
import { useUploadDocument } from '../hooks/useDocuments';

interface DocumentUploadCardProps {
  userId?: string | null;
  onUploadSuccess?: () => void;
  onSelectFiles?: () => void;
}

const DocumentUploadCard: React.FC<DocumentUploadCardProps> = ({
  userId,
  onUploadSuccess,
  onSelectFiles,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const { upload, uploading, error } = useUploadDocument(userId);
    useEffect(() => {
      if (error) {
        setUploadStatus('error');
      }
    }, [error]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (!userId) {
      console.error('Cannot upload document without an authenticated user.');
      setUploadStatus('error');
      return;
    }

    try {
      setUploadStatus('idle');
      console.log('=== DocumentUploadCard: Starting upload ===');
      console.log('File:', { name: file.name, type: file.type, size: file.size });
      
      await upload(file);
      
      console.log('=== DocumentUploadCard: Upload completed successfully ===');
      setUploadStatus('success');
      setTimeout(() => {
        setUploadStatus('idle');
        console.log('Calling onUploadSuccess callback');
        onUploadSuccess?.();
      }, 2000);
    } catch (err: any) {
      console.error('=== DocumentUploadCard: Upload error ===');
      console.error('Error message:', err.message);
      console.error('Full error:', err);
      setUploadStatus('error');
      setTimeout(() => setUploadStatus('idle'), 5000);
    }
  };

  const handleSelectClick = () => {
    console.log('Opening file picker');
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    console.log('File input changed:', file?.name);
    if (file) {
      handleFile(file);
    }
    e.currentTarget.value = '';
  };

  if (uploadStatus === 'success') {
    return (
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-8 rounded-3xl border-2 border-emerald-200 text-center"
      >
        <div className="flex justify-center mb-4">
          <CheckCircle2 size={48} className="text-emerald-500" />
        </div>
        <h3 className="text-xl font-bold text-emerald-900 mb-2">Upload Successful!</h3>
        <p className="text-emerald-700 text-sm">Your document is being indexed and will be ready shortly.</p>
      </motion.div>
    );
  }

  if (uploadStatus === 'error') {
    return (
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gradient-to-br from-red-50 to-red-100 p-8 rounded-3xl border-2 border-red-200 text-center"
      >
        <div className="flex justify-center mb-4">
          <AlertCircle size={48} className="text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-red-900 mb-2">Upload Failed</h3>
        <p className="text-red-700 text-sm mb-4 break-words">
          {error || 'Something went wrong. Please check your connection and try again.'}
        </p>
        <div className="text-xs text-red-600 mb-4 bg-red-50 p-2 rounded border border-red-200 max-h-24 overflow-y-auto">
          💡 Tip: Open browser console (F12) to see detailed error logs
        </div>
        <button
          onClick={handleSelectClick}
          className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition-colors text-sm"
        >
          Retry
        </button>
      </motion.div>
    );
  }

  return (
    <div
      className={`p-8 border-2 border-dashed rounded-3xl transition-all flex flex-col items-center text-center cursor-pointer ${
        isDragging || uploading
          ? 'border-brand bg-brand/5'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className="w-14 h-14 bg-brand/10 text-brand rounded-2xl flex items-center justify-center mb-4 shadow-inner">
        {uploading ? (
          <Loader2 size={28} className="animate-spin" />
        ) : (
          <Upload size={28} />
        )}
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2">
        {uploading ? 'Uploading...' : 'Upload Your Documents'}
      </h3>
      <p className="text-slate-500 text-sm mb-6 max-w-sm">
        {uploading
          ? 'Please wait while your document is being uploaded...'
          : 'Drag and drop files here, or click to select. Support for PDF, DOCX, XLSX (with text content) up to 20MB.'}
      </p>
      <button
        onClick={handleSelectClick}
        disabled={uploading || !userId}
        className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
          uploading || !userId
            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
            : 'bg-brand text-white hover:bg-brand-600 shadow-soft'
        }`}
      >
        {!userId ? 'Sign in to upload' : uploading ? 'Uploading...' : 'Select Files'}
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
  );
};

export default DocumentUploadCard;
