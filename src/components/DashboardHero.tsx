import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Upload,
  MessageSquare,
  FileText,
  CheckCircle2,
} from 'lucide-react';

interface DashboardHeroProps {
  userName: string;
  onUploadClick: () => void;
  onNewChatClick: () => void;
  onViewDocsClick: () => void;
  documentCount: number;
  conversationCount: number;
}

const DashboardHero: React.FC<DashboardHeroProps> = ({
  userName,
  onUploadClick,
  onNewChatClick,
  onViewDocsClick,
  documentCount,
  conversationCount,
}) => {
  const actionCards = [
    {
      icon: Upload,
      title: 'Upload Document',
      description: 'Add PDF, DOCX, or TXT files',
      onClick: onUploadClick,
      color: 'from-blue-500 to-indigo-600',
    },
    {
      icon: MessageSquare,
      title: 'New Conversation',
      description: 'Start asking questions',
      onClick: onNewChatClick,
      color: 'from-purple-500 to-pink-600',
    },
    {
      icon: FileText,
      title: 'View Documents',
      description: `${documentCount} document${documentCount !== 1 ? 's' : ''} indexed`,
      onClick: onViewDocsClick,
      color: 'from-emerald-500 to-teal-600',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 leading-tight tracking-tight">
          How can I help you learn today?
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          Upload your documents, ask questions, and get AI-powered answers with sources. Your learning assistant is ready.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {actionCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              onClick={card.onClick}
              className="group relative p-6 rounded-2xl bg-white border border-slate-100 shadow-soft hover:shadow-lg transition-all hover:-translate-y-1 text-left"
            >
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-5 transition-opacity`}></div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} text-white flex items-center justify-center mb-4 shadow-lg group-hover:shadow-xl transition-shadow`}>
                <Icon size={20} />
              </div>
              <h3 className="font-bold text-slate-900 mb-1 text-sm">{card.title}</h3>
              <p className="text-xs text-slate-500">{card.description}</p>
            </motion.button>
          );
        })}
      </div>

      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-8 rounded-3xl border border-slate-200">
        <div className="flex items-start gap-4 max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center flex-shrink-0 mt-1">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 mb-2">Getting Started</h3>
            <ol className="space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center flex-shrink-0">1</span>
                Upload a PDF, DOCX, or TXT file
              </li>
              <li className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center flex-shrink-0">2</span>
                Ask any question about your documents
              </li>
              <li className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center flex-shrink-0">3</span>
                Get AI-powered answers with source references
              </li>
            </ol>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DashboardHero;
