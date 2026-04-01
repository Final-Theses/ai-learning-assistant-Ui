import React from 'react';
import { motion } from 'framer-motion';
import {
  Menu,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import ProfileMenu from './ProfileMenu';

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  title?: string;
  subtitle?: string;
  user?: FirebaseUser | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({
  sidebarOpen,
  onToggleSidebar,
  title = 'AI Workspace',
  subtitle,
  user,
  onLogout,
}) => {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="h-20 px-8 bg-white border-b border-slate-200 flex items-center justify-between sticky top-0 z-10"
    >
      <div className="flex items-center gap-6 flex-1">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg hover:bg-slate-100 transition-colors lg:hidden"
        >
          <Menu size={20} className="text-slate-600" />
        </button>
        <div>
          <h1 className="text-lg font-black text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 font-medium">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user && <ProfileMenu user={user} onLogout={onLogout} />}
      </div>
    </motion.header>
  );
};

export default Header;
