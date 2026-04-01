import React from 'react';
import { motion } from 'framer-motion';
import { FileText, MessageSquare, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  type?: 'chat' | 'documents' | 'general';
  onAction?: () => void;
  actionLabel?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'general',
  onAction,
  actionLabel = 'Get Started',
}) => {
  const configs = {
    chat: {
      icon: MessageSquare,
      title: 'No conversation started',
      description: 'Start a new conversation or ask questions about your documents',
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-50',
    },
    documents: {
      icon: FileText,
      title: 'No documents yet',
      description: 'Upload your first document to start learning',
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-50',
    },
    general: {
      icon: Sparkles,
      title: 'Welcome to your workspace',
      description: 'Create a conversation or upload documents to get started',
      color: 'text-brand',
      bgColor: 'bg-brand/10',
    },
  };

  const config = configs[type];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full flex flex-col items-center justify-center text-center px-6 py-12"
    >
      <div className={`w-20 h-20 ${config.bgColor} rounded-3xl flex items-center justify-center mb-6`}>
        <Icon size={40} className={config.color} />
      </div>

      <h3 className="text-xl font-bold text-slate-900 mb-2">{config.title}</h3>
      <p className="text-slate-600 text-sm max-w-xs leading-relaxed mb-8">{config.description}</p>

      {onAction && (
        <button
          onClick={onAction}
          className="px-6 py-2.5 bg-brand text-white rounded-lg font-semibold text-sm hover:bg-brand-600 transition-colors shadow-soft"
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
};

export default EmptyState;
