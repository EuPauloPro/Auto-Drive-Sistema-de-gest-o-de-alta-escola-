'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  DollarSign, 
  Settings, 
  LogOut,
  Car,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';
import { FinanceiroService } from '@/lib/financeiroService';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session } = useAuth();
  const [inadCount, setInadCount] = useState(0);

  useEffect(() => {
    if (session?.autoescolaId) {
      FinanceiroService.getStats(session.autoescolaId)
        .then(stats => setInadCount(stats.alunosInadimplentes))
        .catch(() => setInadCount(0));
    }
  }, [session?.autoescolaId, pathname]);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { name: 'Alunos', icon: Users, href: '/alunos' },
    { 
      name: 'Financeiro', 
      icon: DollarSign, 
      href: '/financeiro',
      subItems: [
        { name: 'Visão Geral', href: '/financeiro' },
        { name: 'Parcelas', href: '/financeiro/parcelas' },
        { name: 'Fluxo de Caixa', href: '/financeiro/fluxo-caixa' },
        { 
          name: 'Inadimplentes', 
          href: '/financeiro/inadimplentes',
          badge: inadCount > 0 ? inadCount : null
        },
      ]
    },
    { name: 'Contratos', icon: FileText, href: '/contratos' },
    { 
      name: 'Configurações', 
      icon: Settings, 
      href: '/configuracoes',
      subItems: [
        { name: 'Geral', href: '/configuracoes' },
        { name: 'Modelo de Contrato', href: '/configuracoes/contrato' },
      ]
    },
  ];

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-white flex flex-col overflow-y-auto z-20">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800 shrink-0">
        <div className="bg-emerald-500 p-2 rounded-lg">
          <Car className="w-6 h-6 text-white" />
        </div>
        <span className="font-bold text-xl tracking-tight">AutoDrive</span>
      </div>

      <nav className="flex-1 p-4 space-y-2 mt-4">
        {session?.role === 'SUPER_ADMIN' && (
          <div className="space-y-1 mb-4 border-b border-slate-800 pb-4">
            <Link
              href="/super-admin"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                pathname.startsWith('/super-admin')
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                  : 'text-emerald-400 hover:bg-slate-800 hover:text-emerald-300'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="font-bold">Portal Super Admin</span>
            </Link>
          </div>
        )}

        {menuItems.map((item) => {
          const isActive = pathname === item.href || (item.subItems && pathname.startsWith(item.href));
          return (
            <div key={item.name} className="space-y-1">
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium flex-1">{item.name}</span>
                {item.name === 'Financeiro' && inadCount > 0 && !isActive && (
                   <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                )}
              </Link>
              
              {isActive && item.subItems && (
                <div className="ml-12 space-y-1 py-1">
                  {item.subItems.map(sub => (
                    <Link 
                      key={sub.name}
                      href={sub.href}
                      className={`flex items-center justify-between text-sm py-2 transition-colors pr-2 ${
                        pathname === sub.href ? 'text-emerald-400 font-bold' : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <span>{sub.name}</span>
                      {sub.badge && (
                        <span className="bg-red-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full flex items-center gap-1">
                           <AlertTriangle className="w-2.5 h-2.5" />
                           {sub.badge}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sair</span>
        </button>
      </div>
    </aside>
  );
}
