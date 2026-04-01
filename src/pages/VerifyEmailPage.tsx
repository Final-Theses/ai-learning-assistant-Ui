import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { 

  Mail, 
  CheckCircle2, 
  RefreshCw, 
  ArrowLeft,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { firebaseService } from '../services/firebaseService';
import firestoreService from '../services/firestoreService';

const VerifyEmailPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  useEffect(() => {
    const currentUser = firebaseService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    if (currentUser.emailVerified) {
      firestoreService.getUserProfile(currentUser.uid).then(profile => {
        if (!profile) {
          firestoreService.createUserProfile(
            currentUser.uid, 
            currentUser.email!, 
            currentUser.displayName || 'User'
          ).then(() => {
            firebaseService.logout().then(() => navigate('/login', { replace: true, state: { message: 'Email verified! Please log in.' } }));
          });
        } else {
          firebaseService.logout().then(() => navigate('/login', { replace: true, state: { message: 'Email verified! Please log in.' } }));
        }
      });
    }
    const interval = setInterval(async () => {
      try {
        const currentUser = firebaseService.getAuth().currentUser;
        if (!currentUser) {
          clearInterval(interval);
          return;
        }

        await currentUser.reload();
        
        if (currentUser.emailVerified) {
          clearInterval(interval);
          
          const profile = await firestoreService.getUserProfile(currentUser.uid);
          if (!profile) {
            await firestoreService.createUserProfile(
              currentUser.uid, 
              currentUser.email!, 
              currentUser.displayName || 'User'
            );
          }
          
          await firebaseService.logout();
          window.location.href = '/login';
        }
      } catch (e) {
        console.error("Verification check failed:", e);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [navigate]);
  const handleResendEmail = async () => {
    setResending(true);
    setError('');
    setSuccess('');
    try {
      if (user) {
        await firebaseService.sendVerificationEmail(user);
        setSuccess('Verification email resent successfully!');
      } else {
        setError('Session expired. Please log in again.');
      }
    } catch (err: any) {
      if (err.code === 'auth/too-many-requests') {
        setError('Too many requests. Please wait a few minutes before trying again.');
      } else {
        setError('Failed to resend email. Please try again later.');
      }
    } finally {
      setResending(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      if (user) {
        await user.reload();
        if (user.emailVerified) {
          const profile = await firestoreService.getUserProfile(user.uid);
          if (!profile) {
            await firestoreService.createUserProfile(
              user.uid, 
              user.email!, 
              user.displayName || 'User'
            );
          }
          await firebaseService.logout();
          navigate('/login', { state: { message: 'Email verified! Please log in.' } });
        } else {
          setError('Email not verified yet. Please check your inbox and click the link.');
        }
      }
    } catch (err: any) {
      setError('Maintenance update in progress. Please refresh the page manually.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 font-sans">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-md w-full bg-white p-10 rounded-3xl shadow-premium text-center border border-slate-100"
      >
        <div className="w-20 h-20 bg-indigo-50 text-brand rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-soft">
          <Mail size={40} className="animate-bounce" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Verify Your Email</h2>
        <p className="text-slate-500 mb-8 leading-relaxed">
          We've sent a verification link to <br />
          <span className="font-bold text-slate-800 underline decoration-indigo-200 decoration-4 underline-offset-4">{user?.email}</span>
        </p>
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 font-medium flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 text-emerald-600 text-sm rounded-xl border border-emerald-100 font-medium flex items-center gap-2">
            <CheckCircle2 size={16} /> {success}
          </div>
        )}
        <div className="space-y-4">
          <button 
            onClick={handleRefresh}
            disabled={loading}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <RefreshCw size={20} />}
            I'VE VERIFIED MY EMAIL
          </button>
          <button 
            onClick={handleResendEmail}
            disabled={resending}
            className="w-full bg-white text-slate-600 py-3 rounded-2xl font-bold text-sm border border-slate-200 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            {resending ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
            RESEND EMAIL
          </button>
        </div>
        <div className="mt-10 pt-8 border-t border-slate-100">
          <Link to="/login" className="text-slate-400 hover:text-slate-600 font-bold text-sm flex items-center justify-center gap-2">
            <ArrowLeft size={16} /> BACK TO LOGIN
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default VerifyEmailPage;
