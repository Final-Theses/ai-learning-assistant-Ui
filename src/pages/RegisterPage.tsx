import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { 

  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ChevronLeft,
  User as UserIcon,
  CheckCircle2
} from 'lucide-react';
import { firebaseService } from '../services/firebaseService';

const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }
    setLoading(true);
    setError('');

    try {
      await firebaseService.register(email, password, displayName);
      setSuccess(true);
    } catch (err: any) {
      const errorCode = err.code;
      let userFriendlyMessage = 'Failed to create account. Please try again.';

      if (errorCode === 'auth/email-already-in-use') {
        userFriendlyMessage = 'This email is already registered. Please sign in instead.';
      } else if (errorCode === 'auth/invalid-email') {
        userFriendlyMessage = 'The email address is not valid.';
      } else if (errorCode === 'auth/weak-password') {
        userFriendlyMessage = 'Password is too weak. Please use at least 6 characters.';
      } else if (errorCode === 'auth/operation-not-allowed') {
        userFriendlyMessage = 'Registration is currently disabled. Please contact support.';
      }

      setError(userFriendlyMessage);
    } finally {
      setLoading(false);
    }
  };
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-white p-10 rounded-3xl shadow-premium text-center"
        >
          <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Account Created!</h2>
          <p className="text-slate-500 mb-8">We've sent a verification email to <span className="font-bold text-slate-800">{email}</span>. Please verify your email to continue.</p>
          <div className="animate-pulse flex justify-center">
            <div className="h-1.5 w-12 bg-brand rounded-full"></div>
          </div>
        </motion.div>
      </div>
    );
  }
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white overflow-hidden font-sans">
      {}
      <div className="hidden lg:flex flex-col bg-brand p-12 relative overflow-hidden h-full items-center justify-center text-white">
        <div className="absolute top-10 left-10">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-brand font-bold group-hover:scale-110 transition-transform">L</div>
            <span className="font-bold text-white tracking-tight">AI Learning Assistant</span>
          </Link>
        </div>
        <div className="relative z-10 text-center max-w-md">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-4xl font-bold mb-6">Master any subject with AI</h2>
            <p className="text-brand-100 leading-relaxed text-lg mb-10 opacity-90">
              Create your personalized workspace and start learning from your own documents today.
            </p>
          </motion.div>
          <div className="grid grid-cols-2 gap-4 text-left">
             <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
                <p className="font-bold text-xl mb-1">100%</p>
                <p className="text-xs text-brand-100 uppercase font-bold tracking-widest">Grounded Answers</p>
             </div>
             <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
                <p className="font-bold text-xl mb-1">Secure</p>
                <p className="text-xs text-brand-100 uppercase font-bold tracking-widest">Document Storage</p>
             </div>
          </div>
        </div>
        {}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>
      </div>
      {}
      <div className="flex flex-col p-8 md:p-16 lg:p-20 justify-center relative bg-white h-full min-h-screen overflow-y-auto">
        <div className="absolute top-8 left-8 lg:hidden">
          <Link to="/" className="text-slate-500 hover:text-brand flex items-center gap-1 transition-colors">
            <ChevronLeft size={20} />
            <span className="text-sm font-medium">Home</span>
          </Link>
        </div>
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md mx-auto w-full pt-10"
        >
          <div className="mb-8 text-center lg:text-left">
            <h1 className="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">Create Account</h1>
            <p className="text-slate-500 font-medium">Start your 14-day free trial today.</p>
          </div>
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 font-medium animate-fade-in">
              {error}
            </div>
          )}
          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 tracking-wide uppercase text-[10px]">Full Name</label>
              <div className="relative group">
                <input 
                  type="text" 
                  required
                  placeholder="John Doe"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-400 outline-none transition-all group-hover:border-slate-300 text-slate-800 font-medium"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 tracking-wide uppercase text-[10px]">Email Address</label>
              <div className="relative group">
                <input 
                  type="email" 
                  required
                  placeholder="john@example.com"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-400 outline-none transition-all group-hover:border-slate-300 text-slate-800 font-medium"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 tracking-wide uppercase text-[10px]">Password</label>
                <div className="relative group">
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    required
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-400 outline-none transition-all group-hover:border-slate-300 text-slate-800"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 tracking-wide uppercase text-[10px]">Confirm</label>
                <div className="relative group">
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    required
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-400 outline-none transition-all group-hover:border-slate-300 text-slate-800"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
            <button 
              type="submit" 
              className="w-full btn-primary h-12 text-sm font-bold tracking-wide uppercase transition-all flex items-center justify-center mt-2"
              disabled={loading}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
          <div className="mt-8 text-center">
            <p className="text-sm font-medium text-slate-500">
              Already have an account? {' '}
              <Link to="/login" className="text-brand font-bold hover:text-brand-700 hover:underline transition-all">Sign In</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
