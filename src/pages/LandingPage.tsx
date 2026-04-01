import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 

  FileSearch, 
  MessageSquare, 
  BookOpen, 
  ShieldCheck, 
  ChevronRight, 
  ArrowRight,
  Zap
} from 'lucide-react';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden pt-16">
      {}
      <header className="fixed top-0 left-0 right-0 z-50 glass-morphism h-16 px-6">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold">L</div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand to-indigo-600">
              AI Learning Assistant
            </span>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-brand transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-brand transition-colors">How it works</a>
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-brand transition-colors">Login</Link>
            <Link to="/register" className="btn-primary py-2 px-5 text-sm">Get Started</Link>
          </nav>
        </div>
      </header>
      {}
      <section className="relative pt-20 pb-32 px-6 md:px-10 max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center md:text-left md:flex gap-12 items-center"
        >
          <div className="md:w-1/2 mb-12 md:mb-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-50 text-brand-600 rounded-full text-xs font-semibold mb-6">
              <Zap size={14} className="fill-brand-600" />
              <span>Next Generation Learning</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-[1.1] mb-6 tracking-tight">
              Unlock the <span className="text-brand">Power of AI</span> in Your Documents
            </h1>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-lg mx-auto md:mx-0">
              Transform your static PDF, Word, and text documents into interactive AI-powered learning modules. Ask questions, extract insights, and master any subject faster than ever.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
              <Link to="/register" className="btn-primary flex items-center gap-2 group">
                Get Started for Free
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
            </div>
          </div>
          <div className="md:w-1/2 relative">
            <div className="relative z-10 p-6 premium-card bg-indigo-50/30 backdrop-blur-sm border-white/50">
              <img 
                src="https://framerusercontent.com/images/kYhWMT57G6O7TNDvH0D4ZJ9kE.png" 
                alt="AI Chat Mockup" 
                className="w-full h-auto rounded-lg shadow-2xl"
              />
              <div className="absolute -top-6 -right-6 bg-white p-4 rounded-xl shadow-lg flex items-center gap-3 animate-subtle-bounce">
                <div className="bg-emerald-100 text-emerald-600 self-center p-2 rounded-lg">
                  <ShieldCheck size={18} />
                </div>
                <div>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Privacy First</p>
                   <p className="text-sm font-semibold text-slate-800">Your Data Saved</p>
                </div>
              </div>
            </div>
            {}
            <div className="absolute -z-10 -top-10 -left-10 w-40 h-40 bg-brand/10 blur-3xl rounded-full"></div>
            <div className="absolute -z-10 bottom-0 top-10 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] rounded-full"></div>
          </div>
        </motion.div>
      </section>
      {}
      <section id="features" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-4">Everything you need to learn smarter</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">Stop scrolling through endless pages. AI Learning Assistant makes complex documents understandable in seconds.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<BookOpen size={24} />}
              title="Document Upload"
              description="Upload PDF, Docx, or TXT. Our AI analyzes the content instantly and prepares to help you."
            />
            <FeatureCard 
              icon={<MessageSquare size={24} />}
              title="Interactive Chat"
              description="Ask natural language questions about your material. Get answers with direct citations from the source."
            />
            <FeatureCard 
              icon={<FileSearch size={24} />}
              title="Global Search"
              description="Instantly find relevant information across multiple documents in your library."
            />
          </div>
        </div>
      </section>
      {}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="bg-brand rounded-3xl p-10 md:p-16 text-center text-white relative overflow-hidden shadow-2xl shadow-brand/20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-black/10 blur-2xl rounded-full translate-y-1/2 -translate-x-1/2"></div>
          <h2 className="text-3xl md:text-5xl font-bold mb-8 relative z-10">Start your AI learning journey today</h2>
          <p className="text-brand-100 text-lg mb-12 max-w-xl mx-auto relative z-10">Join thousands of students and professionals using AI Learning Assistant to master complex information faster.</p>
          <div className="relative z-10">
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-brand font-bold py-4 px-8 rounded-2xl hover:bg-brand-50 transition-colors shadow-lg">
              Create Free Account
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>
      {}
      <footer className="py-12 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="bg-brand w-6 h-6 rounded-md flex items-center justify-center text-white font-bold text-xs">L</div>
            <span className="text-lg font-bold text-slate-800 tracking-tight">
              AI Learning Assistant
            </span>
          </div>
          <p className="text-slate-400 text-sm mb-6">&copy; 2026 AI Learning Assistant. All rights reserved.</p>
          <div className="flex justify-center space-x-6 text-sm text-slate-500 font-medium">
            <a href="#" className="hover:text-brand transition-colors">Terms</a>
            <a href="#" className="hover:text-brand transition-colors">Privacy</a>
            <a href="#" className="hover:text-brand transition-colors">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="p-8 rounded-2xl border border-slate-100 bg-slate-50 shadow-soft hover:shadow-lg transition-all duration-300"
  >
    <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center text-brand mb-6 shadow-sm border border-slate-50">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
    <p className="text-slate-500 leading-relaxed text-sm">{description}</p>
  </motion.div>
);

export default LandingPage;
