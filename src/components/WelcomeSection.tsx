import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Upload, MessageSquare, FileText, ArrowRight } from 'lucide-react';

interface WelcomeSectionProps {
  userName?: string;
  onUploadClick?: () => void;
  onNewChatClick?: () => void;
  onViewDocsClick?: () => void;
  documentCount?: number;
  conversationCount?: number;
}

const WelcomeSection: React.FC<WelcomeSectionProps> = ({
  userName = 'User',
  onUploadClick,
  onNewChatClick,
  onViewDocsClick,
  documentCount = 0,
  conversationCount = 0,
}) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-12"
    >
      <motion.div variants={itemVariants} className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-brand/10 rounded-3xl mb-6 mx-auto">
          <Sparkles size={32} className="text-brand" />
        </div>

        <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
          How can I help you learn today?
        </h2>

        <p className="text-slate-600 leading-relaxed text-base">
          Upload your study materials and ask AI-powered questions to deepen your understanding.
          Get intelligent answers grounded in your documents.
        </p>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto"
      >
        <button
          onClick={onUploadClick}
          className="group relative overflow-hidden p-6 bg-white border-2 border-slate-200 rounded-2xl hover:border-brand hover:shadow-lg transition-all text-left"
        >
          <div className="relative z-10">
            <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Upload size={20} className="text-brand" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1">Upload Document</h3>
            <p className="text-xs text-slate-500">Add PDFs or study materials</p>
          </div>
          <div className="absolute inset-0 bg-brand/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>

        <button
          onClick={onNewChatClick}
          className="group relative overflow-hidden p-6 bg-white border-2 border-slate-200 rounded-2xl hover:border-brand hover:shadow-lg transition-all text-left"
        >
          <div className="relative z-10">
            <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <MessageSquare size={20} className="text-brand" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1">New Conversation</h3>
            <p className="text-xs text-slate-500">Start asking questions</p>
          </div>
          <div className="absolute inset-0 bg-brand/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>

        <button
          onClick={onViewDocsClick}
          className="group relative overflow-hidden p-6 bg-white border-2 border-slate-200 rounded-2xl hover:border-brand hover:shadow-lg transition-all text-left"
        >
          <div className="relative z-10">
            <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <FileText size={20} className="text-brand" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1">My Documents</h3>
            <p className="text-xs text-slate-500">View your uploads</p>
          </div>
          <div className="absolute inset-0 bg-brand/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto"
      >
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-2xl p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                Total Documents
              </p>
              <p className="text-3xl font-black text-slate-900">{documentCount}</p>
            </div>
            <div className="w-10 h-10 bg-brand/10 rounded-lg flex items-center justify-center">
              <FileText size={20} className="text-brand" />
            </div>
          </div>
          <p className="text-xs text-slate-600">Keep building your knowledge base</p>
        </div>

        <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-2xl p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                Conversations
              </p>
              <p className="text-3xl font-black text-slate-900">{conversationCount}</p>
            </div>
            <div className="w-10 h-10 bg-brand/10 rounded-lg flex items-center justify-center">
              <MessageSquare size={20} className="text-brand" />
            </div>
          </div>
          <p className="text-xs text-slate-600">Chat history and insights</p>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="max-w-3xl mx-auto">
        <div className="bg-blue-50 border-l-4 border-brand rounded-xl p-6">
          <h3 className="font-bold text-slate-900 mb-4 text-sm">Getting Started</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-brand text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                1
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">Upload your first document</p>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  PDF or text files work great. Start with study materials or lecture notes.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-brand text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                2
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">Ask intelligent questions</p>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Ask anything about your documents. AI will find answers with sources.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-brand text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                3
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">Learn and grow</p>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Keep your conversations organized and track your learning journey.
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default WelcomeSection;
