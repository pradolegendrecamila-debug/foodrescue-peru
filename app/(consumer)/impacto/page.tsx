'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Share2, Lock, Trophy, Award, Landmark, HelpCircle, Check } from 'lucide-react';
import { db, Order, Pack } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { formatCurrency } from '@/lib/business-rules';
import { track } from '@/lib/analytics';

const BADGES = [
  { id: 'badge-1', label: 'Primer rescate', desc: 'Rescataste tu 1er pack', threshold: 1, Icon: Award },
  { id: 'badge-2', label: 'Rescatista', desc: 'Rescataste 10 packs', threshold: 10, Icon: Trophy },
  { id: 'badge-3', label: 'Guardián', desc: 'Rescataste 25 packs', threshold: 25, Icon: Landmark },
  { id: 'badge-4', label: 'Leyenda Trujillo', desc: 'Rescataste 50 packs', threshold: 50, Icon: Trophy },
];

export default function ImpactPage() {
  const currentUser = useAppStore(state => state.currentUser);
  
  const [mounted, setMounted] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [packs, setPacks] = useState<Pack[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (currentUser) {
      const userOrders = db.orders.getByUser(currentUser.id);
      setOrders(userOrders.filter(o => o.estado === 'recogido'));
      setPacks(db.packs.getAll());
    }
  }, [currentUser]);

  if (!currentUser) return null;

  // Impact calculations
  const totalCompletedPacks = orders.length;
  const totalRescuedKg = totalCompletedPacks * 1.2;
  const totalCo2Saved = totalCompletedPacks * 2.5;

  // Savings calculation: (original - paid)
  let totalSavings = 0;
  orders.forEach(o => {
    const pack = packs.find(p => p.id === o.pack_id);
    if (pack) {
      const originalValue = pack.precio_original * o.cantidad;
      totalSavings += (originalValue - o.total);
    } else {
      // Fallback
      totalSavings += (o.subtotal - o.total);
    }
  });

  // Recharts Bar Data: aggregate by month
  // Trujillo rescue months data mock aligned with user order history
  const chartData = [
    { name: 'Feb', kg: 2.4 },
    { name: 'Mar', kg: 4.8 },
    { name: 'Abr', kg: 3.6 },
    { name: 'May', kg: 6.0 },
    { name: 'Jun', kg: 4.8 },
    { name: 'Jul', kg: totalRescuedKg || 1.2 }
  ];

  const handleShare = () => {
    track('referral_shared', { source: 'impact_share' });
    
    if (navigator.share) {
      navigator.share({
        title: 'Mi impacto ambiental en FoodRescue',
        text: `¡He rescatado ${totalCompletedPacks} packs, salvando ${totalRescuedKg.toFixed(1)} kg de comida y evitando ${totalCo2Saved.toFixed(1)} kg de CO₂ en Trujillo! Sumate tú también 👉`,
        url: window.location.origin,
      });
    } else {
      setShowShareModal(true);
    }
  };

  return (
    <main className="flex-grow flex flex-col bg-fr-crema p-5 select-none pb-6">
      
      {/* 1. Header with Badge & Big Number */}
      <div className="flex flex-col items-center text-center mt-3 mb-6">
        <div className="relative w-32 h-32 mb-3">
          <Image
            src="/img/impacto-badge.svg"
            alt="FoodRescue Impact Medal"
            fill
            className="object-contain"
            priority
          />
        </div>
        
        {/* Rescued weight large text */}
        <h1 className="font-display text-4xl font-extrabold text-fr-verde-hondo leading-none">
          {totalRescuedKg.toFixed(1)} kg
        </h1>
        <p className="text-xs text-fr-gris font-semibold uppercase tracking-wider mt-1">
          de comida rescatada
        </p>
      </div>

      {/* 2. Kraft Cards Row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-3.5 text-center shadow-sm select-none">
          <span className="font-util text-base font-extrabold text-fr-carbon">{totalCompletedPacks}</span>
          <p className="text-[10px] text-fr-gris uppercase mt-1">Packs</p>
        </div>
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-3.5 text-center shadow-sm select-none">
          <span className="font-util text-base font-extrabold text-fr-carbon">-{totalCo2Saved.toFixed(1)} kg</span>
          <p className="text-[10px] text-fr-gris uppercase mt-1">CO₂ salvo</p>
        </div>
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-3.5 text-center shadow-sm select-none">
          <span className="font-util text-base font-extrabold text-fr-carbon">{formatCurrency(totalSavings)}</span>
          <p className="text-[10px] text-fr-gris uppercase mt-1">Ahorrado</p>
        </div>
      </div>

      {/* 3. Monthly Bar Chart (recharts) */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm mb-6 flex flex-col">
        <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-4">Comida rescatada por mes (kg)</h3>
        <div className="w-full h-40">
          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6B7269', fontFamily: 'monospace' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6B7269', fontFamily: 'monospace' }} />
                <Bar dataKey="kg" fill="#1B7A4B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 4. Insignias Grid */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm mb-6">
        <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-4">Tus insignias</h3>
        <div className="grid grid-cols-2 gap-4">
          {BADGES.map((badge) => {
            const isUnlocked = totalCompletedPacks >= badge.threshold;
            const IconComponent = badge.Icon;
            
            return (
              <div 
                key={badge.id}
                className={`p-3.5 rounded-xl border flex flex-col items-center text-center transition-fr ${
                  isUnlocked 
                    ? 'bg-fr-crema/40 border-fr-verde/30 text-fr-carbon' 
                    : 'bg-fr-kraft/20 border-fr-kraft/40 opacity-40 select-none'
                }`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center mb-2 ${
                  isUnlocked ? 'bg-fr-verde/10 text-fr-verde' : 'bg-fr-gris/10 text-fr-gris'
                }`}>
                  {isUnlocked ? <IconComponent className="w-5 h-5" /> : <Lock className="w-4.5 h-4.5" />}
                </div>
                <span className="text-xs font-bold font-display truncate max-w-full leading-tight">{badge.label}</span>
                <span className="text-[10px] text-fr-gris mt-0.5">{badge.desc}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Share CTA button */}
      <div>
        <button
          onClick={handleShare}
          className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow flex items-center justify-center gap-2.5 cursor-pointer active:scale-98"
        >
          <Share2 className="w-4.5 h-4.5" />
          <span>Compartir mi impacto</span>
        </button>
      </div>

      {/* Share mockup dialog overlay */}
      {showShareModal && (
        <div className="fixed inset-0 bg-fr-carbon/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 select-none">
          <div className="w-full max-w-sm bg-fr-blanco border border-fr-kraft rounded-2xl p-6 shadow-2xl space-y-4 animate-scaleUp text-center">
            <h3 className="font-display text-base font-bold text-fr-verde-hondo">¡Comparte tus logros!</h3>
            
            {/* Visual template mock card for social networks */}
            <div className="bg-fr-crema border border-fr-kraft rounded-xl p-5 text-center space-y-3 relative kraft-texture shadow-inner">
              <div className="relative w-14 h-14 mx-auto">
                <Image src="/img/isotipo.svg" alt="FoodRescue Isotipo" fill className="object-contain" />
              </div>
              <h4 className="font-display text-2xl font-black text-fr-verde-hondo">-{totalRescuedKg.toFixed(1)} kg</h4>
              <p className="text-xs font-semibold text-fr-carbon uppercase tracking-wider font-util -mt-1.5">Comida rescatada</p>
              <p className="text-[10px] text-fr-gris">¿Sabías que salvé {totalCompletedPacks} packs del desperdicio en Trujillo? ¡Hazlo tú también en FoodRescue!</p>
              <div className="font-util text-[9px] text-fr-verde tracking-[0.2em] font-bold">FOODRESCUE PERÚ</div>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`¡Rescaté ${totalRescuedKg.toFixed(1)} kg de comida en Trujillo! Únete a FoodRescue`);
                  alert('¡Enlace de logro copiado!');
                  setShowShareModal(false);
                }}
                className="flex-1 bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold rounded-xl py-2.5 text-xs transition-fr cursor-pointer"
              >
                Copiar Enlace
              </button>
              <button
                onClick={() => setShowShareModal(false)}
                className="px-4 bg-fr-crema hover:bg-fr-kraft/20 border border-fr-kraft text-fr-carbon font-semibold rounded-xl py-2.5 text-xs transition-fr cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
