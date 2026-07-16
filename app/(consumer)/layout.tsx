'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Search, ShoppingBag, Leaf, User } from 'lucide-react';
import { useAppStore } from '@/lib/store';

const TABS = [
  { label: 'Inicio', href: '/inicio', Icon: Home },
  { label: 'Buscar', href: '/buscar', Icon: Search },
  { label: 'Pedidos', href: '/pedidos', Icon: ShoppingBag },
  { label: 'Impacto', href: '/impacto', Icon: Leaf },
  { label: 'Perfil', href: '/perfil', Icon: User }
];

export default function ConsumerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const init = useAppStore(state => state.init);
  const currentUser = useAppStore(state => state.currentUser);
  const online = useAppStore(state => state.online);

  useEffect(() => {
    init();
  }, [init]);

  // Protect route
  useEffect(() => {
    const savedUserId = localStorage.getItem('fr_session_user_id');
    if (!savedUserId) {
      router.push('/login');
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return (
      <div className="flex-1 flex items-center justify-center bg-fr-crema">
        <div className="animate-pulse font-display text-fr-verde text-lg">Cargando aplicación...</div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen pb-[72px] relative">
      {/* Offline Banner */}
      {!online && (
        <div className="bg-fr-naranja text-fr-blanco font-semibold text-center text-xs py-2 px-4 sticky top-0 z-50 animate-pulse select-none">
          Sin conexión. Estamos mostrando lo último que cargamos.
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-fr-crema">
        {children}
      </div>

      {/* Bottom Sticky Tab Bar */}
      <nav className="fixed bottom-0 w-full max-w-[430px] bg-fr-blanco border-t border-fr-kraft h-16 px-4 flex justify-around items-center z-40 shadow-[0_-2px_12px_rgba(14,59,38,0.04)]">
        {TABS.map(({ label, href, Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link 
              key={href} 
              href={href} 
              className={`flex flex-col items-center justify-center flex-1 h-full select-none cursor-pointer transition-fr active:scale-95 ${
                isActive ? 'text-fr-verde' : 'text-fr-gris'
              }`}
            >
              <Icon className={`w-5.5 h-5.5 ${isActive ? 'fill-fr-verde/15' : ''}`} />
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
