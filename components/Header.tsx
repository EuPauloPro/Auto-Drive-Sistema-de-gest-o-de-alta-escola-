'use client';

import { Bell, Search, User, X, AlertTriangle, CheckCircle } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { FinanceiroService } from '@/lib/financeiroService';
import { Parcela } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function Header() {
  const [inadimplentes, setInadimplentes] = useState<Parcela[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [lastViewedCount, setLastViewedCount] = useState(0);
  const { session } = useAuth();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (session?.autoescolaId) {
      FinanceiroService.getInadimplentes(session.autoescolaId)
        .then(setInadimplentes)
        .catch(() => setInadimplentes([]));
      
      // Load last viewed count from localStorage
      const saved = localStorage.getItem(`last_notif_count_${session.autoescolaId}`);
      if (saved) setLastViewedCount(parseInt(saved));
    }
  }, [session?.autoescolaId]);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const count = inadimplentes.length;
  const hasNew = count > lastViewedCount;

  const toggleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen && count > 0) {
      // When opening, mark as viewed (save current count)
      setLastViewedCount(count);
      if (session?.autoescolaId) {
        localStorage.setItem(`last_notif_count_${session.autoescolaId}`, count.toString());
      }
    }
  };

  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex items-center gap-4 bg-slate-100 px-4 py-2 rounded-2xl w-96">
        <Search className="w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar alunos ou contratos..."
          className="bg-transparent border-none outline-none text-sm w-full text-slate-600 placeholder:text-slate-400"
        />
      </div>

      <div className="flex items-center gap-6">
        <div className="relative" ref={panelRef}>
          <button
            onClick={toggleOpen}
            className={`relative p-2 transition-colors ${isOpen ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'}`}
            aria-label="Notificações"
          >
            <Bell className="w-6 h-6" />
            {(hasNew || (isOpen && count > 0)) && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-white text-white text-[9px] font-extrabold flex items-center justify-center animate-bounce">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-3 w-96 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              {/* Header */}
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-slate-600" />
                  <h3 className="font-bold text-slate-900">Notificações</h3>
                  {count > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                      {count}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Notification List */}
              <div className="max-h-[450px] overflow-y-auto">
                {count === 0 ? (
                  <div className="py-16 text-center px-8">
                    <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-emerald-500" />
                    </div>
                    <p className="text-slate-900 font-bold">Tudo em dia!</p>
                    <p className="text-slate-500 text-sm mt-1">Nenhuma parcela em atraso ou notificação pendente.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {inadimplentes.map((p) => {
                      const diasAtraso = Math.floor(
                        (new Date().getTime() - new Date(p.dataVencimento + 'T12:00:00').getTime()) / (1000 * 3600 * 24)
                      );
                      return (
                        <Link
                          key={p.id}
                          href="/financeiro/inadimplentes"
                          onClick={() => setIsOpen(false)}
                          className="flex items-start gap-4 px-6 py-5 hover:bg-red-50/50 transition-colors group"
                        >
                          <div className="w-10 h-10 bg-red-100 text-red-500 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-red-200 transition-all shadow-sm">
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate leading-tight">{p.alunoNome || 'Aluno'}</p>
                            <p className="text-xs text-slate-500 mt-1">
                              Venceu há <span className="text-red-500 font-bold">{diasAtraso} dia(s)</span>
                            </p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs font-extrabold text-slate-900 bg-slate-100 px-2 py-1 rounded-lg">
                                Parcel #{p.numeroParcela}
                              </span>
                              <span className="text-sm font-extrabold text-red-600">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.valor)}
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer */}
              {count > 0 && (
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                  <Link
                    href="/financeiro/inadimplentes"
                    onClick={() => setIsOpen(false)}
                    className="text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors flex items-center justify-center gap-2"
                  >
                    Ver todos os inadimplentes
                    <span className="text-lg">→</span>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900">
              {session?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Administrador'}
            </p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {session?.role === 'SUPER_ADMIN' ? 'Plataforma AutoDrive' : (session?.autoescolaId ? 'Sua Autoescola' : 'Buscando...')}
            </p>
          </div>
          <div className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 border border-slate-200 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-100 transition-all cursor-pointer">
            <User className="w-6 h-6" />
          </div>
        </div>
      </div>
    </header>
  );
}
