import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { firebaseService } from './services/firebaseService';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';
import DocumentsPage from './pages/DocumentsPage';
import VerifyEmailPage from './pages/VerifyEmailPage';

function ProtectedRoute({ children, user, requireVerification = true }: { children: React.ReactNode, user: User | null, requireVerification?: boolean }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (requireVerification && !user.emailVerified) {
    return <Navigate to="/verify-email" replace />;
  }
  return <>{children}</>;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const unsubscribe = firebaseService.onAuthStateChanged((u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
          <p className="text-slate-600 font-bold uppercase tracking-widest text-[10px]">AI Learning Assistant</p>
        </div>
      </div>
    );
  }
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/chat" />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={
          <ProtectedRoute user={user} requireVerification={false}>
            <VerifyEmailPage />
          </ProtectedRoute>
        } />
        <Route path="/chat" element={
          <ProtectedRoute user={user}>
            <ChatPage />
          </ProtectedRoute>
        } />
        <Route path="/documents" element={
          <ProtectedRoute user={user}>
            <DocumentsPage />
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={<Navigate to="/chat" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
