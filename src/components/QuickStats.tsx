import React from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  MessageSquare,
} from 'lucide-react';

interface QuickStatsProps {
  documentCount: number;
  conversationCount: number;
  isLoading?: boolean;
}

const QuickStats: React.FC<QuickStatsProps> = ({
  documentCount,
  conversationCount,
  isLoading = false,
}) => {
  const stats = [
    {
      icon: FileText,
      label: 'Documents',
      value: isLoading ? '...' : documentCount.toString(),
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50',
    },
    {
      icon: MessageSquare,
      label: 'Conversations',
      value: isLoading ? '...' : conversationCount.toString(),
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`${stat.bgColor} p-6 rounded-2xl border border-slate-100 shadow-soft flex items-center gap-4`}
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} text-white flex items-center justify-center shadow-lg`}>
              <Icon size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900 leading-tight">{stat.value}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default QuickStats;
