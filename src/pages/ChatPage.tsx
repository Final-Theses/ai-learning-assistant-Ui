import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Send, 
  FileText, 
  Sparkles,
  User,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { firebaseService } from '../services/firebaseService';
import firestoreService from '../services/firestoreService';
import { Conversation, Message } from '../types/firestore';
import { useDocuments } from '../hooks/useDocuments';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import DashboardHero from '../components/DashboardHero';
import QuickStats from '../components/QuickStats';
import DocumentUploadCard from '../components/DocumentUploadCard';
import EmptyState from '../components/EmptyState';

const ChatPage: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isThinking, setIsThinking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showUploadCard, setShowUploadCard] = useState(false);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(firebaseService.getCurrentUser());
  const [authReady, setAuthReady] = useState<boolean>(!!firebaseService.getCurrentUser());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();
  const { documents, refetch: refetchDocuments } = useDocuments(currentUser?.uid);
  const hasInput = inputText.trim().length > 0;

  useEffect(() => {
    const unsubscribe = firebaseService.onAuthStateChanged((user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setConversations([]);
      setLoading(false);
      return;
    }
    const fetchConversations = async () => {
      try {
        const data = await firestoreService.getUserConversations(currentUser.uid);
        setConversations(data as Conversation[]);
      } catch (err) {
        console.error('Error fetching conversations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, [currentUser]);

  useEffect(() => {
    if (!activeConversationId || !currentUser) {
      setShowWelcome(true);
      setMessages([]);
      return;
    }

    setShowWelcome(false);
    let isCancelled = false;

    const fetchMessages = async () => {
      try {
        const data = await firestoreService.getMessages(currentUser.uid, activeConversationId);
        if (isCancelled) return;

        setMessages(prev => {
          const optimistic = prev.filter(msg => msg.id?.startsWith('temp-'));
          if (optimistic.length === 0) {
            return data as Message[];
          }

          const persistedIds = new Set((data as Message[]).map(msg => msg.id));
          const filteredOptimistic = optimistic.filter(msg => !persistedIds.has(msg.id));
          return [...(data as Message[]), ...filteredOptimistic];
        });
      } catch (err) {
        if (!isCancelled) {
          console.error('Error fetching messages:', err);
        }
      }
    };
    fetchMessages();

    return () => {
      isCancelled = true;
    };
  }, [activeConversationId, currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!composerRef.current) return;
    const textarea = composerRef.current;
    textarea.style.height = 'auto';
    const nextHeight = Math.min(textarea.scrollHeight, 220);
    textarea.style.height = `${nextHeight}px`;
  }, [inputText]);

  const handleSendMessage = async () => {
    const trimmed = inputText.trim();
    if (!trimmed || !currentUser || isThinking) return;

    let conversationId = activeConversationId;
    if (!conversationId) {
      conversationId = await createNewConversation();
      if (!conversationId) return;
    }

    const targetConversationId = conversationId;
    const documentSnapshot = documents.map((doc) => ({
      docId: doc.doc_id,
      filename: doc.filename,
    }));
    const userTimestamp = Date.now();
    const tempUserMessageId = `temp-${userTimestamp}`;

    const optimisticUserMessage: Message = {
      id: tempUserMessageId,
      conversationId: targetConversationId,
      userId: currentUser.uid,
      role: 'user',
      content: trimmed,
      createdAt: userTimestamp,
      edited: false,
      metadata: { documents: documentSnapshot },
    };

    setMessages(prev => [...prev, optimisticUserMessage]);
    setInputText('');
    setIsThinking(true);

    try {
      const persistedUserMessageId = await firestoreService.addMessage(
        currentUser.uid,
        targetConversationId,
        'user',
        trimmed,
        undefined,
        { documents: documentSnapshot }
      );

      setMessages(prev =>
        prev.map(msg =>
          msg.id === tempUserMessageId ? { ...msg, id: persistedUserMessageId } : msg
        )
      );
    } catch (err) {
      console.error('Error sending message:', err);
      setMessages(prev => prev.filter(msg => msg.id !== tempUserMessageId));
      setIsThinking(false);
      return;
    }

    setTimeout(async () => {
      const assistantTimestamp = Date.now();
      const tempAssistantMessageId = `temp-${assistantTimestamp}`;
      const assistantContent = `Based on your document 'Introduction to Neural Networks', neural networks learn by adjusting weights to minimize loss using the backpropagation algorithm. [Source: Slide 12]`;

      const optimisticAssistantMessage: Message = {
        id: tempAssistantMessageId,
        conversationId: targetConversationId,
        userId: currentUser.uid,
        role: 'assistant',
        content: assistantContent,
        createdAt: assistantTimestamp,
        edited: false,
        sources: ['Slide 12'],
        metadata: { documents: documentSnapshot },
      };

      setMessages(prev => [...prev, optimisticAssistantMessage]);

      try {
        const persistedAssistantId = await firestoreService.addMessage(
          currentUser.uid,
          targetConversationId,
          'assistant',
          assistantContent,
          optimisticAssistantMessage.sources,
          { documents: documentSnapshot }
        );

        setMessages(prev =>
          prev.map(msg =>
            msg.id === tempAssistantMessageId ? { ...msg, id: persistedAssistantId } : msg
          )
        );
      } catch (err) {
        console.error('Error saving assistant response:', err);
      } finally {
        setIsThinking(false);
      }
    }, 1200);
  };

  const createNewConversation = async (): Promise<string | null> => {
    if (!currentUser) return null;
    try {
      const newConvId = await firestoreService.createConversation(currentUser.uid, 'New Conversation');
      setActiveConversationId(newConvId);
      const newConv: Conversation = { 
        id: newConvId, 
        userId: currentUser.uid,
        title: 'New Conversation', 
        createdAt: Date.now(), 
        updatedAt: Date.now(), 
        messageCount: 0,
        archived: false,
        pinned: false
      };
      setConversations(prev => [newConv, ...prev]);
      setShowWelcome(false);
      return newConvId;
    } catch (err) {
      console.error('Error creating conversation:', err);
      return null;
    }
  };

  const deleteConversation = async (conversationId: string) => {
    if (!currentUser) return;
    try {
      await firestoreService.deleteConversation(currentUser.uid, conversationId);
      setConversations(prev => prev.filter(c => c.id !== conversationId));
      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        setShowWelcome(true);
      }
    } catch (err) {
      console.error('Error deleting conversation:', err);
    }
  };

  const handleLogout = async () => {
    await firebaseService.logout();
    navigate('/login');
  };

  if (!authReady) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-500">
        <span className="text-sm">Preparing your workspace...</span>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={setActiveConversationId}
        onNewConversation={createNewConversation}
        onLogout={handleLogout}
        onDeleteConversation={deleteConversation}
        loading={loading}
      />

      <main className="flex-1 flex flex-col h-full bg-slate-50 relative min-w-0">
        <Header
          sidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          title={activeConversationId ? conversations.find(c => c.id === activeConversationId)?.title : 'Dashboard'}
          subtitle={activeConversationId ? 'Continue your conversation' : 'Welcome to your AI workspace'}
          user={currentUser}
          onLogout={handleLogout}
        />

        <div className="flex-1 overflow-y-auto px-8 py-8 scroll-smooth">
          {showWelcome ? (
            <div className="max-w-5xl mx-auto space-y-10">
              <DashboardHero
                userName={currentUser?.displayName || 'User'}
                onUploadClick={() => setShowUploadCard(true)}
                onNewChatClick={createNewConversation}
                onViewDocsClick={() => navigate('/documents')}
                documentCount={documents.length}
                conversationCount={conversations.length}
              />

              <QuickStats
                documentCount={documents.length}
                conversationCount={conversations.length}
                isLoading={loading}
              />

              {showUploadCard && (
                <DocumentUploadCard
                  userId={currentUser?.uid}
                  onUploadSuccess={() => {
                    refetchDocuments();
                    setShowUploadCard(false);
                  }}
                  onSelectFiles={() => setShowUploadCard(false)}
                />
              )}
            </div>
          ) : messages.length === 0 ? (
            <EmptyState
              type="chat"
              onAction={createNewConversation}
              actionLabel="Start New Conversation"
            />
          ) : (
            <div className="max-w-4xl mx-auto space-y-4">
              {messages.map((msg, idx) => (
                <ChatMessageItem key={idx} msg={msg} />
              ))}
              {isThinking && (
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center text-white shrink-0">
                    <Sparkles size={20} />
                  </div>
                  <div className="bg-white p-6 rounded-2xl rounded-tl-none border border-slate-100 shadow-soft">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-slate-200 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-slate-200 rounded-full animate-bounce delay-75"></div>
                      <div className="w-1.5 h-1.5 bg-slate-200 rounded-full animate-bounce delay-150"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-6 bg-slate-50/80 sticky bottom-0">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="max-w-4xl mx-auto flex flex-col gap-2 bg-white p-4 pr-4 rounded-3xl shadow-xl border border-slate-200"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <textarea 
                ref={composerRef}
                rows={1}
                autoComplete="off"
                placeholder={activeConversationId ? "Ask anything about your documents..." : "Start typing to create a conversation..."}
                className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 py-2 text-sm leading-relaxed resize-none min-h-[44px] max-h-56 overflow-y-auto"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    if (hasInput) {
                      handleSendMessage();
                    }
                  }
                }}
              />
              <button 
                type="button" 
                aria-label="Send message"
                aria-disabled={!hasInput}
                onClick={handleSendMessage}
                className={`w-full sm:w-auto min-w-[120px] h-12 px-4 flex items-center justify-center gap-2 rounded-2xl shrink-0 font-semibold text-sm transition-all ${hasInput ? 'bg-brand text-white shadow-md hover:shadow-lg focus:ring-2 focus:ring-indigo-200' : 'bg-slate-100 text-slate-500 border border-slate-200 shadow-inner'}`}
              >
                <Send size={18} className={!hasInput ? 'text-slate-400' : ''} />
                <span className="tracking-wide">{isThinking ? 'Thinking…' : 'Send'}</span>
              </button>
            </div>
            <p className="text-xs text-slate-400 pl-1">
              Press Enter to send · Ctrl+Enter for a new line
            </p>
          </form>
        </div>
      </main>
    </div>
  );
};

const ChatMessageItem: React.FC<{ msg: Message }> = ({ msg }) => {
  const isUser = msg.role === 'user';
  const metadataDocuments = msg.metadata?.documents ?? [];
  const sourcesCount = msg.sources?.length ?? 0;
  const isDocGrounded = !isUser && (sourcesCount > 0 || metadataDocuments.length > 0);
  const modeLabel = isDocGrounded ? 'Based on your documents' : 'General knowledge';
  const modeDescription = isDocGrounded
    ? sourcesCount > 0
      ? `${sourcesCount} reference${sourcesCount === 1 ? '' : 's'} cited below`
      : `Linked to ${metadataDocuments.length} document${metadataDocuments.length === 1 ? '' : 's'}`
    : 'No matching document context';
  const badgeClasses = isDocGrounded
    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
    : 'bg-slate-100 text-slate-500 border-slate-200';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-4 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${isUser ? 'bg-white border border-slate-200 text-slate-600' : 'bg-brand text-white'}`}>
        {isUser ? <User size={20} /> : <Sparkles size={20} />}
      </div>
      <div className={`flex flex-col max-w-[80%] md:max-w-2xl ${isUser ? 'items-end' : ''}`}>
        <div className={`p-5 rounded-3xl border ${isUser ? 'bg-brand text-white rounded-tr-none border-brand/10' : 'bg-white text-slate-800 rounded-tl-none border-slate-100 shadow-soft'}`}>
          {!isUser && (
            <div className="flex items-center gap-2 mb-3">
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[10px] font-semibold tracking-wide uppercase ${badgeClasses}`}>
                {isDocGrounded ? <FileText size={11} /> : <Sparkles size={11} />}
                {modeLabel}
              </span>
              <span className="text-[11px] text-slate-400">{modeDescription}</span>
            </div>
          )}
          <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{msg.content}</p>
          {!isUser && msg.sources && msg.sources.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-50 flex gap-2 flex-wrap">
              {msg.sources.map((s, idx) => (
                <span key={idx} className="bg-indigo-50 text-brand text-[10px] font-bold px-2 py-1 rounded-lg border border-indigo-100 flex items-center gap-1">
                  <FileText size={10} />{s}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ChatPage;
