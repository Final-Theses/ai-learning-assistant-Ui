import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 

  Mail as MailIcon, 
  Lock as LockIcon, 
  Eye as EyeIcon, 
  EyeOff as EyeOffIcon, 
  Home as HomeIcon,
  ChevronLeft,
  CheckCircle2
} from 'lucide-react';
import { firebaseService } from '../services/firebaseService';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const message = location.state?.message;
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await firebaseService.login(email, password);
      navigate('/chat');
    } catch (err: any) {
      const errorCode = err.code;
      let userFriendlyMessage = 'Failed to sign in. Please try again.';

      if (errorCode === 'auth/user-not-found' || errorCode === 'auth/wrong-password' || errorCode === 'auth/invalid-credential') {
        userFriendlyMessage = 'Incorrect email or password. Please try again.';
      } else if (errorCode === 'auth/too-many-requests') {
        userFriendlyMessage = 'Too many failed attempts. Please try again later or reset your password.';
      } else if (errorCode === 'auth/user-disabled') {
        userFriendlyMessage = 'This account has been disabled. Please contact support.';
      } else if (errorCode === 'auth/invalid-email') {
        userFriendlyMessage = 'The email address is not valid.';
      }

      setError(userFriendlyMessage);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white overflow-hidden font-sans">
      {}
      <div className="hidden lg:flex flex-col bg-slate-50 p-12 relative overflow-hidden h-full items-center justify-center">
        <div className="absolute top-10 left-10">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">L</div>
            <span className="font-bold text-slate-800 tracking-tight">AI Learning Assistant</span>
          </Link>
        </div>
        {}
        <div className="relative mt-12 w-full max-w-md mx-auto aspect-square flex items-center justify-center">
           {}
           <div className="absolute inset-0 bg-gradient-to-tr from-brand/5 to-indigo-500/10 rounded-full blur-3xl opacity-50"></div>
           <motion.div 
             initial={{ scale: 0.8, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             transition={{ duration: 0.8 }}
             className="relative z-10 w-full p-8"
           >
             <div className="relative aspect-square flex items-center justify-center">
                <div className="absolute inset-0 bg-white/40 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl"></div>
                <img 
                  src="https://framerusercontent.com/images/kYhWMT57G6O7TNDvH0D4ZJ9kE.png" 
                  alt="Auth Visual" 
                  className="w-[85%] h-auto rounded-3xl relative z-10 shadow-2xl"
                />
             </div>
           </motion.div>
        </div>
        <div className="mt-12 text-center max-w-sm">
          <h2 className="text-2xl font-bold text-slate-800 mb-4 tracking-tight">Access Your Intelligent Learning Workspace</h2>
          <p className="text-slate-500 leading-relaxed text-sm">Join thousands of students transforming static documents into dynamic learning experiences with AI.</p>
        </div>
      </div>
      {}
      <div className="flex flex-col p-8 md:p-16 lg:p-24 justify-center relative bg-white h-full min-h-screen">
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
          className="max-w-md mx-auto w-full"
        >
          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-4xl font-extrabold text-slate-900 mb-2 tracking-tight">Sign In</h1>
            <p className="text-slate-500 font-medium">Welcome back! Please enter your details.</p>
          </div>
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 font-medium animate-fade-in flex items-center gap-3">
              <span className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center shrink-0">!</span>
              {error}
            </div>
          )}
          {message && (
            <div className="mb-6 p-4 bg-emerald-50 text-emerald-600 text-sm rounded-xl border border-emerald-100 font-medium animate-fade-in flex items-center gap-3">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 tracking-wide uppercase text-[10px]">Email Address</label>
              <div className="relative group">
                <input 
                  type="email" 
                  required
                  placeholder="Enter your email"
                  className="w-full px-4 pt-3.5 pb-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-400 outline-none transition-all group-hover:border-slate-300 text-slate-800 font-medium"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-slate-700 tracking-wide uppercase text-[10px]">Password</label>
                <Link to="/forgot-password" title="reset password" className="text-xs font-bold text-brand hover:text-brand-700 transition-colors">Forgot password?</Link>
              </div>
              <div className="relative group">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  required
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  className="w-full px-4 pt-3.5 pb-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-400 outline-none transition-all group-hover:border-slate-300 text-slate-800 tracking-wider"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
                >
                  {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
            </div>
            <button 
              type="submit" 
              className="w-full btn-primary h-12 text-sm font-bold tracking-wide uppercase transition-all flex items-center justify-center"
              disabled={loading}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
          <div className="mt-8">
            <div className="relative flex items-center justify-center mb-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-100"></div>
              </div>
              <span className="relative z-10 px-4 bg-white text-[10px] font-bold text-slate-400 uppercase tracking-widest">Or continue with</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button 
                type="button" 
                className="flex items-center justify-center gap-3 py-3 border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition-colors text-sm shadow-sm"
              >
                <ChromeIconFallback size={18} className="text-blue-500 shrink-0" />
                <span>Google</span>
              </button>
              <button 
                type="button" 
                className="flex items-center justify-center gap-3 py-3 border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition-colors text-sm shadow-sm"
              >
                <GithubIconFallback size={18} className="text-slate-900 shrink-0" />
                <span>GitHub</span>
              </button>
            </div>
          </div>
          <p className="mt-10 text-center text-sm font-medium text-slate-500">
            Don't have an account? {' '}
            <Link to="/register" className="text-brand font-bold hover:text-brand-700 hover:underline underline-offset-4 decoration-2 transition-all">Create Account</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

const ChromeIconFallback = ({ size, className }: { size: number, className: string }) => <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4"></circle><line x1="21.17" y1="8" x2="12" y2="8"></line><line x1="3.95" y1="6.06" x2="8.54" y2="14"></line><line x1="10.88" y1="21.94" x2="15.46" y2="14"></line></svg>;

const GithubIconFallback = ({ size, className }: { size: number, className: string }) => <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>;

export default LoginPage;
