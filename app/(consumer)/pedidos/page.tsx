'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Clock, MapPin, CheckCircle2, XCircle, AlertCircle, RefreshCcw } from 'lucide-react';
import { db, Order, Pack, Business } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { formatCurrency, format12hTime, canCancelOrder, IMPACT_KG_PER_PACK } from '@/lib/business-rules';
import { track } from '@/lib/analytics';

export default function PedidosPage() {
  const router = useRouter();
  const currentUser = useAppStore(state => state.currentUser);

  const [activeTab, setActiveTab] = useState<'activos' | 'historial'>('activos');
  const [orders, setOrders] = useState<Order[]>([]);
  const [packs, setPacks] = useState<Pack[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  
  // Cancel dialog
  const [cancelOrderTarget, setCancelOrderTarget] = useState<Order | null>(null);
  
  // Celebration modal (Aha Moment - RN-10)
  const [showAhaModal, setShowAhaModal] = useState(false);
  const [ahaOrder, setAhaOrder] = useState<Order | null>(null);

  const loadData = () => {
    if (!currentUser) return;
    const userOrders = db.orders.getByUser(currentUser.id);
    
    // Sort orders by date descending
    userOrders.sort((a, b) => new Date(b.creado_en).getTime() - new Date(a.creado_en).getTime());
    setOrders(userOrders);

    setPacks(db.packs.getAll());
    setBusinesses(db.businesses.getAll());

    // Simulation check for Aha Moment (first completed rescue celebration)
    const completedOrders = userOrders.filter(o => o.estado === 'recogido');
    const hasSeenAha = localStorage.getItem('fr_seen_aha_moment') === 'true';
    if (completedOrders.length > 0 && !hasSeenAha) {
      // Find the first completed order
      const firstCompleted = completedOrders[completedOrders.length - 1]; // oldest first
      setAhaOrder(firstCompleted);
      setShowAhaModal(true);
      localStorage.setItem('fr_seen_aha_moment', 'true');
      
      // Track Aha Moment
      const hoursSinceRegister = Math.round(
        (Date.now() - new Date(currentUser.creado_en).getTime()) / 3600000
      );
      track('aha_moment', {
        horas_desde_registro: hoursSinceRegister,
        order_id: firstCompleted.id
      });
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const handleCancelOrder = () => {
    if (!cancelOrderTarget) return;

    // 1. Update order state in DB
    db.orders.update(cancelOrderTarget.id, {
      estado: 'cancelado',
      cancelado_en: new Date().toISOString()
    });

    // 2. Replenish pack stock
    const pack = db.packs.get(cancelOrderTarget.pack_id);
    if (pack) {
      db.packs.update(pack.id, {
        stock_actual: pack.stock_actual + cancelOrderTarget.cantidad,
        estado: 'activo'
      });
    }

    track('order_cancelled', { order_id: cancelOrderTarget.id });
    alert('Pedido cancelado con éxito. Se reembolsará el pago.');
    setCancelOrderTarget(null);
    loadData();
  };

  if (!currentUser) return null;

  // Filter active and historic orders
  const activeOrders = orders.filter(o => o.estado === 'reservado' || o.estado === 'listo');
  const historicOrders = orders.filter(o => o.estado === 'recogido' || o.estado === 'cancelado' || o.estado === 'no_recogido');

  // Compute aggregate stats
  const totalCompletedCount = historicOrders.filter(o => o.estado === 'recogido').length;
  const totalRescuedKg = totalCompletedCount * IMPACT_KG_PER_PACK;

  const getOrderStatusBadge = (order: Order, pack: Pack) => {
    // If state is 'reservado', let's check if the pickup window has started today
    // E.g., if recojo_inicio is "18:00" and current time is past 18:00, show "Listo para recoger"!
    let displayState = order.estado;
    if (order.estado === 'reservado') {
      const [startH, startM] = pack.recojo_inicio.split(':').map(Number);
      const startToday = new Date();
      startToday.setHours(startH, startM, 0, 0);
      if (Date.now() >= startToday.getTime()) {
        displayState = 'listo'; // Transition to listo!
      }
    }

    switch (displayState) {
      case 'reservado':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-fr-verde/10 text-fr-verde px-2 py-0.5 rounded">
            Reservado
          </span>
        );
      case 'listo':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-fr-naranja/10 text-fr-naranja px-2 py-0.5 rounded animate-pulse-slow">
            Listo para recoger
          </span>
        );
      case 'recogido':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-fr-gris/10 text-fr-gris px-2 py-0.5 rounded">
            Recogido
          </span>
        );
      case 'cancelado':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-fr-rojo/10 text-fr-rojo px-2 py-0.5 rounded">
            Cancelado
          </span>
        );
      case 'no_recogido':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-fr-rojo/10 text-fr-rojo px-2 py-0.5 rounded">
            No recogido
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <main className="flex-grow flex flex-col bg-fr-crema p-5 select-none relative">
      
      {/* Page Title */}
      <div className="flex justify-between items-center mb-5">
        <h1 className="font-display text-xl font-bold text-fr-verde-hondo">Mis pedidos</h1>
        <button 
          onClick={loadData}
          className="p-2 bg-fr-blanco rounded-full border border-fr-kraft text-fr-verde hover:bg-fr-crema transition-fr active:scale-95 cursor-pointer"
        >
          <RefreshCcw className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Segmented control tabs */}
      <div className="flex bg-fr-kraft/40 rounded-xl p-1 mb-5">
        <button
          onClick={() => setActiveTab('activos')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-fr cursor-pointer ${
            activeTab === 'activos' 
              ? 'bg-fr-blanco text-fr-verde shadow-sm' 
              : 'text-fr-gris hover:text-fr-carbon'
          }`}
        >
          Activos
        </button>
        <button
          onClick={() => setActiveTab('historial')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-fr cursor-pointer ${
            activeTab === 'historial' 
              ? 'bg-fr-blanco text-fr-verde shadow-sm' 
              : 'text-fr-gris hover:text-fr-carbon'
          }`}
        >
          Historial
        </button>
      </div>

      {/* Active Orders List */}
      {activeTab === 'activos' && (
        <div className="flex-grow flex flex-col">
          {activeOrders.length > 0 ? (
            <div className="space-y-4">
              {activeOrders.map((ord) => {
                const pack = packs.find(p => p.id === ord.pack_id);
                const biz = businesses.find(b => b.id === ord.business_id);
                if (!pack || !biz) return null;

                const isCancelable = canCancelOrder(pack.recojo_inicio, pack.fecha);

                return (
                  <div key={ord.id} className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm relative overflow-hidden">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] font-bold text-fr-gris uppercase tracking-wider">
                        {biz.nombre}
                      </span>
                      {getOrderStatusBadge(ord, pack)}
                    </div>

                    <div className="flex gap-3.5 mb-4">
                      <div className="relative w-12 h-12 bg-fr-kraft rounded-xl overflow-hidden shrink-0">
                        <Image
                          src={pack.foto_url}
                          alt={pack.nombre}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-display text-sm font-bold text-fr-carbon truncate">{pack.nombre}</h4>
                        <div className="flex items-center gap-1.5 text-xs text-fr-gris mt-1">
                          <Clock className="w-3.5 h-3.5 text-fr-verde" />
                          <span>Recoge hoy {format12hTime(pack.recojo_inicio)} – {format12hTime(pack.recojo_fin)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Order action footer buttons */}
                    <div className="flex gap-2 border-t border-fr-kraft/40 pt-3 mt-1.5">
                      <button
                        onClick={() => router.push(`/pedido/${ord.id}/confirmado`)}
                        className="flex-1 bg-fr-verde text-fr-crema font-bold rounded-xl py-2 text-xs hover:bg-fr-verde-hondo transition-fr cursor-pointer text-center"
                      >
                        Ver código QR
                      </button>
                      
                      {isCancelable && (
                        <button
                          onClick={() => setCancelOrderTarget(ord)}
                          className="px-3 border border-fr-rojo text-fr-rojo hover:bg-fr-rojo/5 font-semibold rounded-xl text-xs transition-fr cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            // Active list empty state
            <div className="flex-grow flex flex-col items-center justify-center py-16 text-center select-none">
              <div className="relative w-36 h-36 mb-4 opacity-75">
                <Image
                  src="/img/empty-pedidos.png"
                  alt="No hay pedidos activos"
                  fill
                  className="object-contain"
                />
              </div>
              <h4 className="font-display text-base font-bold text-fr-verde-hondo mb-1.5">
                Todavía no rescatas nada
              </h4>
              <p className="text-fr-gris text-xs px-6 leading-relaxed mb-6">
                Tu primer pack te espera con S/ 15 de descuento de bienvenida.
              </p>
              <button
                onClick={() => router.push('/inicio')}
                className="bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold px-5 py-2.5 rounded-xl text-sm transition-fr shadow-sm cursor-pointer"
              >
                Ver packs cerca
              </button>
            </div>
          )}
        </div>
      )}

      {/* Historic Orders List */}
      {activeTab === 'historial' && (
        <div className="flex-grow flex flex-col">
          {/* Environmental Aggregate Stats header */}
          {historicOrders.length > 0 && (
            <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 mb-4 flex justify-between items-center shadow-sm select-none">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-fr-verde/10 rounded-full flex items-center justify-center text-fr-verde">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-[11px] text-fr-gris uppercase tracking-wider font-semibold">Tus rescates</h4>
                  <p className="text-sm font-bold text-fr-verde-hondo">
                    Has rescatado {totalCompletedCount} {totalCompletedCount === 1 ? 'pack' : 'packs'}
                  </p>
                </div>
              </div>
              <span className="font-util text-sm text-fr-verde font-bold px-3 py-1 bg-fr-verde/10 rounded-lg">
                {totalRescuedKg.toFixed(1)} kg comida
              </span>
            </div>
          )}

          {historicOrders.length > 0 ? (
            <div className="space-y-3">
              {historicOrders.map((ord) => {
                const pack = packs.find(p => p.id === ord.pack_id);
                const biz = businesses.find(b => b.id === ord.business_id);
                if (!pack || !biz) return null;

                return (
                  <div key={ord.id} className="bg-fr-blanco/60 border border-fr-kraft rounded-xl p-3 flex justify-between items-center gap-3">
                    <div className="flex gap-3 min-w-0">
                      <div className="relative w-10 h-10 bg-fr-kraft rounded-lg overflow-hidden shrink-0">
                        <Image
                          src={pack.foto_url}
                          alt={pack.nombre}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-display text-xs font-bold text-fr-carbon truncate">{pack.nombre}</h4>
                        <span className="text-[10px] text-fr-gris block">{biz.nombre} · {new Date(ord.creado_en).toLocaleDateString('es-PE')}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0 gap-1.5">
                      <span className="text-xs font-bold text-fr-carbon">{formatCurrency(ord.total)}</span>
                      {getOrderStatusBadge(ord, pack)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            // History empty state
            <div className="flex-grow flex flex-col items-center justify-center py-16 text-center select-none">
              <div className="relative w-32 h-32 mb-4 opacity-75">
                <Image
                  src="/img/empty-pedidos.png"
                  alt="No hay historial"
                  fill
                  className="object-contain"
                />
              </div>
              <h4 className="font-display text-sm font-bold text-fr-verde-hondo">Historial vacío</h4>
              <p className="text-fr-gris text-xs px-6 mt-1">Completa tu primer rescate para ver tus métricas e impacto aquí.</p>
            </div>
          )}
        </div>
      )}

      {/* Cancellation confirmation Dialog */}
      {cancelOrderTarget && (
        <div className="fixed inset-0 bg-fr-carbon/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-sm bg-fr-blanco border border-fr-kraft rounded-2xl p-5 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center gap-2.5 text-fr-rojo">
              <AlertCircle className="w-6 h-6" />
              <h3 className="font-display text-base font-bold text-fr-verde-hondo">¿Cancelas tu pedido?</h3>
            </div>
            <p className="text-xs text-fr-carbon leading-relaxed">
              Te devolveremos <strong className="text-fr-verde">{formatCurrency(cancelOrderTarget.total)}</strong> al mismo método de pago en un plazo de 5 días hábiles.
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setCancelOrderTarget(null)}
                className="flex-1 bg-fr-crema hover:bg-fr-kraft/20 border border-fr-kraft text-fr-carbon font-semibold rounded-xl py-2.5 text-xs transition-fr cursor-pointer"
              >
                No, mantenerlo
              </button>
              <button
                onClick={handleCancelOrder}
                className="flex-1 bg-fr-rojo hover:bg-fr-rojo/90 text-fr-crema font-semibold rounded-xl py-2.5 text-xs transition-fr cursor-pointer shadow"
              >
                Sí, cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Celebration modal popup (Aha Moment - RN-10) */}
      {showAhaModal && ahaOrder && (
        <div className="fixed inset-0 bg-fr-carbon/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 select-none">
          <div className="w-full max-w-sm bg-fr-blanco border border-fr-kraft rounded-2xl p-6 shadow-2xl text-center space-y-4 relative animate-scaleUp">
            
            {/* Impact circular badge decoration */}
            <div className="relative w-28 h-28 mx-auto">
              <Image
                src="/img/impacto-badge.svg"
                alt="Medalla Rescate"
                fill
                className="object-contain"
              />
            </div>

            <h3 className="font-display text-xl font-bold text-fr-verde-hondo">
              ¡Rescataste tu primer pack!
            </h3>
            
            <p className="text-xs text-fr-carbon px-2 leading-relaxed">
              Salvaste <strong className="text-fr-verde">1.2 kg de comida buena</strong> del desperdicio y ganaste <strong className="text-fr-oro">10 FoodCoins</strong>. ¡Gracias por sumarte a FoodRescue!
            </p>

            <div className="pt-2">
              <button
                onClick={() => setShowAhaModal(false)}
                className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold rounded-xl h-11 transition-fr shadow cursor-pointer active:scale-95"
              >
                Genial
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
