'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { useAuth } from '@/hooks/useAuth';
import { motion } from 'motion/react';
import ChangePasswordModal from '@/components/auth/ChangePasswordModal';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { session, loading: isAuthLoading } = useAuth();

  useEffect(() => {
    if (!isAuthLoading && !session) {
      router.push('/login');
    }
  }, [isAuthLoading, session, router]);

  if (isAuthLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!session) {
    return null; // Avoid flashing content before redirect
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {session.deve_mudar_senha && (
        <ChangePasswordModal 
          userId={session.userId} 
          onSuccess={() => window.location.reload()} 
        />
      )}
      <Sidebar />
      <main className="flex-1 ml-64 flex flex-col">
        <Header />
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="p-8"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
