'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package, TrendingUp, Leaf, Star, AlertTriangle, ArrowRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { db, Order, Pack, Business } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { formatCurrency } from '@/lib/business-rules';

export default function BusinessDashboardPage() {
  const router = useRouter();
  const currentUser = useAppStore(state => state.currentUser);

  const [business, setBusiness] = useState<Business | null>(null);
  const [ordersToday, setOrdersToday] = useState<Order[]>([]);
  const [hasPublishedToday, setHasPublishedToday] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!currentUser) return;

    const biz = db.businesses.getByUserId(currentUser.id);
    if (!biz) return;
    setBusiness(biz);

    // Get orders of today
    const allOrders = db.orders.getByBusiness(biz.id);
    const todayStr = new Date().toISOString().split('T')[0];
    
    const todayOrders = allOrders.filter(o => 
      o.creado_en.startsWith(todayStr) && o.estado === 'recogido'
    );
    setOrdersToday(todayOrders);

    // Check if published today
    const bizPacks = db.packs.getForBusiness(biz.id);
    const publishedToday = bizPacks.some(p => p.fecha === todayStr && p.estado !== 'borrador');
    setHasPublishedToday(publishedToday);
  }, [currentUser]);

  if (!business) return null;

  // KPI Calculations
  const packsSoldCount = ordersToday.reduce((sum, o) => sum + o.cantidad, 0);
  const totalIncome = ordersToday.reduce((sum, o) => sum + o.neto_negocio, 0); // B2B net income
  const totalRescuedKg = packsSoldCount * 1.2;

  // Chart data: Mock last 7 days of sales
  const lineChartData = [
    { day: 'Lun', ventas: 40 },
    { name: 'Mar', ventas: 60 },
    { day: 'Mie', ventas: 45 },
    { day: 'Jue', ventas: 80 },
    { day: 'Vie', ventas: 120 },
    { day: 'Sab', ventas: 150 },
    { day: 'Hoy', ventas: totalIncome || 30 }
  ];

  return (
    <main className="flex-1 p-5 space-y-6">
      
      {/* 1. Orange alert warning banner if not published today */}
      {!hasPublishedToday && (
        <div className="bg-fr-naranja/10 border-2 border-dashed border-fr-naranja p-4 rounded-2xl flex flex-col gap-3 select-none">
          <div className="flex gap-2.5 items-start text-fr-naranja">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="font-bold">Aún no publicas tu pack de hoy.</strong>
              <p className="mt-0.5 text-fr-gris font-medium">Los usuarios buscan packs con descuento entre las 4 y 7 p. m.</p>
            </div>
          </div>
          <button
            onClick={() => router.push('/negocio/packs')}
            className="w-full bg-fr-naranja hover:bg-fr-naranja/90 text-fr-crema font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 transition-fr shadow cursor-pointer"
          >
            <span>Publicar pack ahora</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. KPI 2x2 grid */}
      <div className="grid grid-cols-2 gap-3.5">
        
        {/* Packs vendidos */}
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm flex flex-col justify-between h-28 select-none">
          <div className="flex justify-between items-center text-fr-gris">
            <span className="text-[10px] font-bold uppercase tracking-wider">Vendidos hoy</span>
            <Package className="w-4 h-4 text-fr-verde" />
          </div>
          <div>
            <h3 className="font-util text-2xl font-bold text-fr-carbon">{packsSoldCount}</h3>
            <span className="text-[9px] text-fr-gris">bolsas rescatadas</span>
          </div>
        </div>

        {/* Ingresos netos */}
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm flex flex-col justify-between h-28 select-none">
          <div className="flex justify-between items-center text-fr-gris">
            <span className="text-[10px] font-bold uppercase tracking-wider">Tus ingresos</span>
            <TrendingUp className="w-4 h-4 text-fr-verde" />
          </div>
          <div>
            <h3 className="font-util text-2xl font-bold text-fr-verde">{formatCurrency(totalIncome)}</h3>
            <span className="text-[9px] text-fr-gris">neto a recibir (80%)</span>
          </div>
        </div>

        {/* Kg rescatados */}
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm flex flex-col justify-between h-28 select-none">
          <div className="flex justify-between items-center text-fr-gris">
            <span className="text-[10px] font-bold uppercase tracking-wider">Kg Salvados</span>
            <Leaf className="w-4 h-4 text-fr-verde" />
          </div>
          <div>
            <h3 className="font-util text-2xl font-bold text-fr-carbon">{totalRescuedKg.toFixed(1)} kg</h3>
            <span className="text-[9px] text-fr-gris">de comida rescatada</span>
          </div>
        </div>

        {/* Calificación promedio */}
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm flex flex-col justify-between h-28 select-none">
          <div className="flex justify-between items-center text-fr-gris">
            <span className="text-[10px] font-bold uppercase tracking-wider">Calificación</span>
            <Star className="w-4 h-4 fill-fr-oro text-fr-oro" />
          </div>
          <div>
            <h3 className="font-util text-2xl font-bold text-fr-carbon">{business.rating_promedio.toFixed(1)}</h3>
            <span className="text-[9px] text-fr-gris">de {business.total_resenas} opiniones</span>
          </div>
        </div>
      </div>

      {/* 3. Recharts Line / Area Chart */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm flex flex-col select-none">
        <h4 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-4">Evolución de ventas (S/)</h4>
        <div className="w-full h-44">
          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={lineChartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1B7A4B" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#1B7A4B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6B7269', fontFamily: 'monospace' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6B7269', fontFamily: 'monospace' }} />
                <Tooltip formatter={(value) => [`S/ ${value}`, 'Ingresos']} labelStyle={{ color: 'var(--fr-carbon)' }} />
                <Area type="monotone" dataKey="ventas" stroke="#1B7A4B" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </main>
  );
}
