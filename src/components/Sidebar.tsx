import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  FileText,
  PanelLeftClose,
  Trash2,
} from 'lucide-react';
import { Conversation } from '../types/firestore';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onLogout: () => void;
  onDeleteConversation?: (id: string) => void;
  loading?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onLogout,
  onDeleteConversation,
  loading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter(conv =>
    conv.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 280, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="h-full bg-white border-r border-slate-200 flex flex-col relative z-20 shadow-lg"
        >
          <div className="p-5 border-b border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <Link to="/chat" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand to-brand-600 flex items-center justify-center text-white font-bold text-sm shadow-lg">
                  L
                </div>
                <span className="font-bold text-slate-900 text-sm tracking-tight">AI Learning Assistance</span>
              </Link>
              <button
                onClick={onClose}
                className="lg:hidden p-1 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <PanelLeftClose size={18} />
              </button>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onNewConversation}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-brand to-brand-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all text-xs tracking-wide"
            >
              <Plus size={16} />
              NEW CHAT
            </motion.button>
          </div>

          <div className="px-4 py-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 space-y-1 py-2">
            {filteredConversations.length > 0 && (
              <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest my-3">
                Conversations
              </p>
            )}

            {loading ? (
              <div className="space-y-2 py-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-10 bg-slate-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="py-8 px-4 text-center">
                <FileText size={24} className="mx-auto text-slate-300 mb-3" />
                <p className="text-xs font-semibold text-slate-500">No conversations yet</p>
                <p className="text-[10px] text-slate-400 mt-1">Start a new chat to begin</p>
              </div>
            ) : (
              filteredConversations.map(conv => (
                <motion.div
                  key={conv.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`group relative rounded-lg transition-all ${
                    activeConversationId === conv.id
                      ? 'bg-brand/10 border-l-2 border-brand'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    onClick={() => onSelectConversation(conv.id)}
                    className="w-full text-left px-3 py-2.5 flex items-start gap-3 rounded-lg"
                  >
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      activeConversationId === conv.id ? 'bg-brand' : 'bg-slate-300'
                    }`}></div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${
                        activeConversationId === conv.id ? 'text-brand' : 'text-slate-900'
                      }`}>
                        {conv.title}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">{formatDate(conv.updatedAt)}</p>
                    </div>
                  </button>

                  {onDeleteConversation && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </motion.div>
              ))
            )}
          </div>

          <div className="p-4 border-t border-slate-100 space-y-2">
            <Link
              to="/documents"
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors font-medium text-sm"
            >
              <FileText size={16} />
              Documents
            </Link>
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium text-sm"
            >
              <PanelLeftClose size={16} />
              Sign Out
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
