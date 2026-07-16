'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAppStore } from '@/lib/store';
import { track } from '@/lib/analytics';

export default function SplashPage() {
  const router = useRouter();
  const init = useAppStore(state => state.init);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    // Initialize DB and load session from local storage
    init();
    
    // Trigger entrance animation delay
    const animationTimer = setTimeout(() => setAnimate(true), 50);

    // Track Awareness event (Funnel AAARRR)
    track('app_opensource');

    // Splash timeout of 1.2s then redirect
    const redirectTimer = setTimeout(() => {
      const savedUserId = localStorage.getItem('fr_session_user_id');
      const savedRole = localStorage.getItem('fr_session_role');

      if (savedUserId && savedRole) {
        if (savedRole === 'admin') {
          router.push('/admin');
        } else if (savedRole === 'negocio') {
          router.push('/negocio/dashboard');
        } else {
          router.push('/inicio');
        }
      } else {
        router.push('/onboarding');
      }
    }, 1200);

    return () => {
      clearTimeout(animationTimer);
      clearTimeout(redirectTimer);
    };
  }, [init, router]);

  return (
    <main className="flex-1 flex flex-col items-center justify-center bg-fr-verde relative kraft-texture select-none">
      {/* Centered Logo Container */}
      <div 
        className={`flex flex-col items-center gap-4 transition-all duration-400 ease-out transform ${
          animate ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
      >
        <div className="relative w-24 h-24">
          <Image
            src="/img/isotipo.svg"
            alt="FoodRescue Isotipo"
            fill
            priority
            className="object-contain"
          />
        </div>
        
        {/* Wordmark logo */}
        <h1 className="font-display text-3xl font-extrabold text-fr-crema tracking-tight">
          FoodRescue
        </h1>

        {/* Location Badge */}
        <div className="font-util text-xs text-fr-kraft tracking-[0.2em] mt-2">
          TRUJILLO · PERÚ
        </div>
      </div>
    </main>
  );
}
