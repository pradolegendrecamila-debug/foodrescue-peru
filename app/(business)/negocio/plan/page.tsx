'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Check, Crown, Flame, ShieldCheck, Loader2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { db, Business } from '@/lib/db';
import { formatCurrency } from '@/lib/business-rules';
import { track } from '@/lib/analytics';

const PREMIUM_BENEFITS = [
  { title: 'Estadísticas avanzadas', desc: 'Gráficos detallados de retención, funnel de clientes y descargas de reportes extendidos.' },
  { title: 'Posición preferente en el feed', desc: 'Aparece en los primeros lugares de búsqueda de Trujillo a menos de 5 km.' },
  { title: 'Campañas destacadas', desc: 'Notificaciones push automatizadas de tus excedentes enviadas a usuarios recurrentes.' },
  { title: 'Soporte prioritario 24/7', desc: 'Atención personalizada vía WhatsApp con nuestro equipo de operaciones.' }
];

export default function BusinessPlanPage() {
  const currentUser = useAppStore(state => state.currentUser);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = () => {
    if (!currentUser) return;
    const biz = db.businesses.getByUserId(currentUser.id);
    if (biz) setBusiness(biz);
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const handleUpgrade = () => {
    if (!business || loading) return;

    if (business.plan === 'premium') {
      alert('Ya cuentas con el Plan Premium de FoodRescue.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      // Upgrade business plan in DB
      const updatedBiz = db.businesses.update(business.id, { plan: 'premium' });
      setBusiness(updatedBiz);
      setLoading(false);
      track('business_plan_upgraded', { business_id: business.id, plan: 'premium' });
      alert('¡Felicidades! Tu cuenta ha sido actualizada al Plan Premium.');
      loadData();
    }, 1500);
  };

  if (!business) return null;

  const isPremium = business.plan === 'premium';

  return (
    <main className="flex-1 p-5 space-y-6">
      
      {/* Plan Status Header Hero */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-5 text-center shadow-sm select-none relative overflow-hidden">
        
        {/* Decorative crowns */}
        <div className="absolute top-2 right-2 opacity-10">
          <Crown className="w-20 h-20 text-fr-verde" />
        </div>

        <div className="w-12 h-12 bg-fr-verde/10 rounded-full flex items-center justify-center text-fr-verde mx-auto mb-3">
          {isPremium ? <Crown className="w-6 h-6 text-fr-oro fill-fr-oro" /> : <Sparkles className="w-6 h-6" />}
        </div>

        <h2 className="font-display text-lg font-bold text-fr-verde-hondo">
          {isPremium ? 'Eres Socio Premium' : 'Maximiza tu rescate'}
        </h2>
        
        <p className="text-xs text-fr-gris mt-1 max-w-xs mx-auto">
          {isPremium 
            ? 'Cuentas con todos los beneficios premium activos en la ciudad de Trujillo.'
            : 'Súmate al Plan Premium de FoodRescue por S/ 49.00 al mes.'
          }
        </p>

        {isPremium && (
          <div className="mt-4 inline-flex items-center gap-1.5 bg-fr-verde/15 text-fr-verde px-3 py-1 rounded-full text-xs font-bold font-util">
            <ShieldCheck className="w-4 h-4" />
            <span>Premium Activo</span>
          </div>
        )}
      </div>

      {/* Benefits Comparison Cards */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider">Beneficios Premium (S/ 49.00/mes)</h3>
        
        <div className="space-y-3.5 select-none">
          {PREMIUM_BENEFITS.map((benefit, idx) => (
            <div key={idx} className="bg-fr-blanco border border-fr-kraft rounded-xl p-4 flex gap-3.5 shadow-sm">
              <div className="w-7 h-7 bg-fr-verde/10 rounded-full flex items-center justify-center text-fr-verde shrink-0 mt-0.5">
                <Check className="w-4.5 h-4.5 stroke-[2.5]" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-fr-carbon">{benefit.title}</h4>
                <p className="text-[11px] text-fr-gris leading-normal">{benefit.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upgrade CTA button */}
      {!isPremium && (
        <div className="pt-4">
          <button
            onClick={handleUpgrade}
            disabled={loading}
            className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold rounded-xl h-[52px] transition-fr shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-40"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Actualizando plan…
              </>
            ) : (
              'Activar Plan Premium por S/ 49.00/mes'
            )}
          </button>
        </div>
      )}
    </main>
  );
}
