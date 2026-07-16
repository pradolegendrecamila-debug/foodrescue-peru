'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { LayoutDashboard, PackagePlus, QrCode, TrendingUp, Sparkles, LogOut } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { db, Business } from '@/lib/db';

const BUSINESS_TABS = [
  { label: 'Resumen', href: '/negocio/dashboard', Icon: LayoutDashboard },
  { label: 'Packs', href: '/negocio/packs', Icon: PackagePlus },
  { label: 'Validar', href: '/negocio/validar', Icon: QrCode },
  { label: 'Ventas', href: '/negocio/ventas', Icon: TrendingUp },
  { label: 'Plan', href: '/negocio/plan', Icon: Sparkles }
];

export default function BusinessLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const init = useAppStore(state => state.init);
  const currentUser = useAppStore(state => state.currentUser);
  const logout = useAppStore(state => state.logout);

  const [business, setBusiness] = useState<Business | null>(null);

  useEffect(() => {
    init();
  }, [init]);

  // Protection checks
  useEffect(() => {
    const savedUserId = localStorage.getItem('fr_session_user_id');
    const savedRole = localStorage.getItem('fr_session_role');

    if (!savedUserId || (savedRole !== 'negocio' && savedRole !== 'admin')) {
      router.push('/negocio/login');
      return;
    }

    if (currentUser) {
      const biz = db.businesses.getByUserId(currentUser.id);
      if (biz) {
        setBusiness(biz);
      } else {
        // Fallback for demo
        const demoBiz = db.businesses.getAll().find(b => b.estado === 'aprobado');
        if (demoBiz) setBusiness(demoBiz);
      }
    }
  }, [currentUser, router]);

  if (!currentUser || !business) {
    return (
      <div className="flex-1 flex items-center justify-center bg-fr-crema">
        <div className="animate-pulse font-display text-fr-verde-hondo text-lg">Cargando panel comercial...</div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen pb-[72px] relative bg-fr-crema">
      
      {/* Dark green header B2B */}
      <header className="bg-fr-verde-hondo text-fr-crema px-5 py-4 flex justify-between items-center shadow-md select-none sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-fr-kraft/40 bg-fr-blanco">
            <Image
              src={business.logo_url}
              alt={business.nombre}
              fill
              className="object-cover"
              sizes="32px"
            />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold truncate max-w-[180px] leading-tight">
              {business.nombre}
            </h2>
            <span className="text-[9px] uppercase tracking-wider text-fr-kraft">
              Portal de Negocio · {business.distrito}
            </span>
          </div>
        </div>

        {/* Logout session item */}
        <button
          onClick={() => {
            logout();
            router.push('/negocio/login');
          }}
          className="p-1.5 rounded-full hover:bg-fr-blanco/10 text-fr-crema hover:text-fr-rojo transition-fr cursor-pointer"
          aria-label="Cerrar sesión"
        >
          <LogOut className="w-4.5 h-4.5" />
        </button>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-fr-crema">
        {children}
      </div>

      {/* Bottom Sticky Tab Bar B2B */}
      <nav className="fixed bottom-0 w-full max-w-[430px] bg-fr-blanco border-t border-fr-kraft h-16 px-4 flex justify-around items-center z-40 shadow-[0_-2px_12px_rgba(14,59,38,0.04)]">
        {BUSINESS_TABS.map(({ label, href, Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link 
              key={href} 
              href={href} 
              className={`flex flex-col items-center justify-center flex-1 h-full select-none cursor-pointer transition-fr active:scale-95 ${
                isActive ? 'text-fr-verde' : 'text-fr-gris'
              }`}
            >
              <Icon className="w-5.5 h-5.5" />
              <span className="text-[11px] font-semibold mt-1 tracking-wider uppercase">
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
