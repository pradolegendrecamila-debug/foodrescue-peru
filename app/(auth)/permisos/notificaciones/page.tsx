'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import { track } from '@/lib/analytics';

export default function NotificationPermissionPage() {
  const router = useRouter();

  const handleGrantNotification = () => {
    track('push_opt_in', { granted: true });
    router.push('/inicio');
  };

  const handleSkipNotification = () => {
    track('push_opt_in', { granted: false });
    router.push('/inicio');
  };

  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-6 justify-between select-none">
      {/* Spacer */}
      <div />

      {/* Main Content */}
      <div className="flex flex-col items-center text-center">
        {/* Large Notification Graphic */}
        <div className="w-24 h-24 bg-fr-blanco rounded-full flex items-center justify-center border border-fr-kraft shadow-sm mb-6 text-fr-verde">
          <Bell className="w-12 h-12 stroke-[1.5]" />
        </div>

        <h1 className="font-display text-2xl font-bold text-fr-verde-hondo mb-3">
          Te avisamos cuando salgan packs cerca
        </h1>
        <p className="text-fr-carbon text-sm px-4 leading-relaxed">
          Sin spam. Solo ofertas nuevas a menos de 5 km y recordatorios de tu recojo.
        </p>
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-3">
        <button
          onClick={handleGrantNotification}
          className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow-md flex items-center justify-center cursor-pointer active:scale-98"
        >
          Activar avisos
        </button>

        <button
          onClick={handleSkipNotification}
          className="w-full bg-transparent hover:bg-fr-kraft/20 border-1.5 border-fr-verde text-fr-verde font-semibold rounded-[12px] h-[52px] transition-fr flex items-center justify-center cursor-pointer"
        >
          Ahora no
        </button>
      </div>
    </main>
  );
}
