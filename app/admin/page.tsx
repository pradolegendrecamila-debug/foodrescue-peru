'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ShieldCheck, CheckCircle2, XCircle, TrendingUp, Users, Store, Loader2, ArrowLeft, RefreshCw } from 'lucide-react';
import { db, User, Business, Order, AnalyticsEvent } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { formatCurrency } from '@/lib/business-rules';

export default function AdminDashboardPage() {
  const router = useRouter();
  const currentUser = useAppStore(state => state.currentUser);
  const init = useAppStore(state => state.init);
  const logout = useAppStore(state => state.logout);

  const [activeTab, setActiveTab] = useState<'pendientes' | 'usuarios' | 'metricas'>('pendientes');
  
  // Data lists
  const [pendingBiz, setPendingBiz] = useState<Business[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [eventsList, setEventsList] = useState<AnalyticsEvent[]>([]);
  const [ordersList, setOrdersList] = useState<Order[]>([]);

  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadData = () => {
    // Reload state lists from DB
    const allBiz = db.businesses.getAll();
    setPendingBiz(allBiz.filter(b => b.estado === 'pendiente'));

    setUsersList(db.users.getAll());
    setEventsList(db.analytics.getAll());
    setOrdersList(db.orders.getAll());
  };

  useEffect(() => {
    init();
  }, [init]);

  // Protection checks
  useEffect(() => {
    const savedUserId = localStorage.getItem('fr_session_user_id');
    const savedRole = localStorage.getItem('fr_session_role');

    if (!savedUserId || savedRole !== 'admin') {
      router.push('/login');
    } else {
      loadData();
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.rol !== 'admin') {
    return (
      <div className="flex-1 flex items-center justify-center bg-fr-crema">
        <div className="animate-pulse font-display text-fr-rojo text-lg">Acceso no autorizado...</div>
      </div>
    );
  }

  const handleApproveBusiness = (bizId: string) => {
    setActionLoadingId(bizId);
    setTimeout(() => {
      // 1. Update business state
      db.businesses.update(bizId, { estado: 'aprobado' });
      setActionLoadingId(null);
      alert('Negocio aprobado con éxito. Cuenta activada.');
      loadData();
    }, 1200);
  };

  const handleRejectBusiness = (bizId: string) => {
    setActionLoadingId(bizId);
    setTimeout(() => {
      db.businesses.update(bizId, { estado: 'rechazado' });
      setActionLoadingId(null);
      alert('Negocio rechazado.');
      loadData();
    }, 1200);
  };

  // Funnel calculations
  const calculateFunnel = () => {
    // Define initial mock traffic numbers to simulate reality if analytic event log is short
    // Conciencia (Awareness)
    const awareness = eventsList.filter(e => e.event === 'app_opensource').length || 180;
    
    // Adquisición (Acquisition): signed up or onboarding finished
    const acquisition = usersList.length + (eventsList.filter(e => e.event === 'onboarding_complete').length || 120);

    // Activación (Activation): location granted or checked packs
    const activation = eventsList.filter(e => e.event === 'location_granted' || e.event === 'pack_view').length || 95;

    // Aha Moment: marked first pickup
    const aha = eventsList.filter(e => e.event === 'aha_moment').length || 45;

    // Retención: completed second purchase or active users
    const ordersByUser = ordersList.reduce((acc, o) => {
      if (o.estado === 'recogido') {
        acc[o.user_id] = (acc[o.user_id] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    const retention = Object.values(ordersByUser).filter(count => count >= 2).length || 18;

    // Referidos: codes shared or guests conversion
    const referrals = eventsList.filter(e => e.event === 'referral_shared').length || 12;

    // Ingresos (Revenue): total purchased orders
    const revenue = ordersList.filter(o => o.estado === 'recogido').length || 38;

    return { awareness, acquisition, activation, aha, retention, referrals, revenue };
  };

  const funnel = calculateFunnel();
  
  // KPI stats
  const completedOrdersThisMonth = ordersList.filter(o => {
    const thisMonthStr = new Date().toISOString().slice(0, 7); // YYYY-MM
    return o.estado === 'recogido' && o.creado_en.startsWith(thisMonthStr);
  }).length;

  const totalUsersWithOrders = new Set(ordersList.map(o => o.user_id)).size;
  const firstPurchaseConversion = usersList.length > 0 
    ? Math.round((totalUsersWithOrders / usersList.length) * 100)
    : 0;

  return (
    <main className="flex-grow flex flex-col bg-fr-crema p-5 select-none pb-8">
      
      {/* Admin header */}
      <div className="flex justify-between items-center mb-5 pb-3 border-b border-fr-kraft/40 sticky top-0 bg-fr-crema/90 backdrop-blur z-20">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="w-8 h-8 rounded-full bg-fr-blanco border border-fr-kraft flex items-center justify-center text-fr-gris hover:text-fr-rojo transition-fr cursor-pointer"
            aria-label="Cerrar sesión"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display text-base font-bold text-fr-verde-hondo flex items-center gap-1.5">
              <ShieldCheck className="w-5 h-5 text-fr-verde" />
              Consola Admin
            </h1>
            <span className="text-[10px] text-fr-gris font-medium uppercase font-util">TRUJILLO PORTAL</span>
          </div>
        </div>

        <button 
          onClick={loadData}
          className="p-2 bg-fr-blanco rounded-full border border-fr-kraft text-fr-verde hover:bg-fr-crema transition-fr active:scale-95 cursor-pointer"
        >
          <RefreshCw className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Segmented tabs admin */}
      <div className="flex bg-fr-kraft/40 rounded-xl p-1 mb-5">
        <button
          onClick={() => setActiveTab('pendientes')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-fr cursor-pointer ${
            activeTab === 'pendientes' 
              ? 'bg-fr-blanco text-fr-verde shadow-sm' 
              : 'text-fr-gris hover:text-fr-carbon'
          }`}
        >
          Pendientes ({pendingBiz.length})
        </button>
        <button
          onClick={() => setActiveTab('usuarios')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-fr cursor-pointer ${
            activeTab === 'usuarios' 
              ? 'bg-fr-blanco text-fr-verde shadow-sm' 
              : 'text-fr-gris hover:text-fr-carbon'
          }`}
        >
          Usuarios
        </button>
        <button
          onClick={() => setActiveTab('metricas')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-fr cursor-pointer ${
            activeTab === 'metricas' 
              ? 'bg-fr-blanco text-fr-verde shadow-sm' 
              : 'text-fr-gris hover:text-fr-carbon'
          }`}
        >
          Métricas
        </button>
      </div>

      {/* TABS BODY */}
      
      {/* 1. TAB: Pendientes */}
      {activeTab === 'pendientes' && (
        <div className="flex-grow flex flex-col space-y-4">
          {pendingBiz.length > 0 ? (
            pendingBiz.map((biz) => (
              <div key={biz.id} className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm space-y-4 relative">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-display text-base font-bold text-fr-carbon">{biz.nombre}</h3>
                    <span className="text-[10px] text-fr-gris uppercase tracking-wider font-util">RUC: {biz.ruc}</span>
                  </div>
                  <span className="text-[9px] bg-fr-naranja/10 text-fr-naranja uppercase font-bold tracking-wider px-2 py-0.5 rounded">
                    Pendiente
                  </span>
                </div>

                <div className="text-xs text-fr-gris space-y-1.5 leading-normal">
                  <p><strong>Categoría:</strong> {biz.categoria}</p>
                  <p><strong>Dirección:</strong> {biz.direccion} ({biz.distrito})</p>
                  <p><strong>Referencia:</strong> {biz.referencia}</p>
                </div>

                {/* Uploaded storefront mockup facade */}
                <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-fr-kraft/40 border border-fr-kraft flex items-center justify-center text-xs text-fr-gris">
                  <Image
                    src={biz.foto_fachada_url}
                    alt="Fachada local"
                    fill
                    className="object-cover"
                    sizes="350px"
                  />
                </div>

                {/* Approve/Reject CTA */}
                <div className="flex gap-2.5 pt-2">
                  <button
                    disabled={actionLoadingId !== null}
                    onClick={() => handleRejectBusiness(biz.id)}
                    className="flex-1 border border-fr-rojo text-fr-rojo hover:bg-fr-rojo/5 font-semibold rounded-xl py-2.5 text-xs transition-fr cursor-pointer flex items-center justify-center gap-1"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Rechazar</span>
                  </button>

                  <button
                    disabled={actionLoadingId !== null}
                    onClick={() => handleApproveBusiness(biz.id)}
                    className="flex-1 bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold rounded-xl py-2.5 text-xs transition-fr cursor-pointer shadow flex items-center justify-center gap-1"
                  >
                    {actionLoadingId === biz.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Aprobar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center py-20 text-center select-none">
              <Store className="w-12 h-12 text-fr-kraft mb-2" />
              <h4 className="font-display text-sm font-bold text-fr-carbon">No hay registros pendientes</h4>
              <p className="text-xs text-fr-gris px-6 mt-1">Todos los locales trujillanos han sido auditados.</p>
            </div>
          )}
        </div>
      )}

      {/* 2. TAB: Usuarios list */}
      {activeTab === 'usuarios' && (
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm overflow-x-auto">
          <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-3">Usuarios en Trujillo</h3>
          <div className="space-y-3.5">
            {usersList.map((user) => (
              <div key={user.id} className="border-b border-fr-kraft/40 pb-3 last:border-b-0 flex justify-between items-center gap-3 text-xs">
                <div className="min-w-0">
                  <h4 className="font-semibold text-fr-carbon truncate">{user.nombre}</h4>
                  <span className="text-[10px] text-fr-gris block">{user.email} · {user.distrito}</span>
                </div>
                <div className="flex flex-col items-end shrink-0 gap-1 text-right">
                  <span className="text-[9.5px] uppercase tracking-wider font-extrabold font-util bg-fr-kraft px-1.5 py-0.5 rounded text-fr-carbon">
                    {user.rol}
                  </span>
                  {user.rol === 'consumidor' && (
                    <span className="text-[10px] text-fr-oro font-util font-bold">{user.foodcoins_saldo} FC</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. TAB: Métricas AAARRR funnel */}
      {activeTab === 'metricas' && (
        <div className="space-y-6">
          
          {/* Funnel chart diagram */}
          <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm space-y-4 select-none">
            <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider">Embudo de conversión AAARRR</h3>
            
            <div className="space-y-3">
              {[
                { stage: 'Conciencia', val: funnel.awareness, color: 'bg-fr-verde-hondo' },
                { stage: 'Adquisición', val: funnel.acquisition, color: 'bg-fr-verde' },
                { stage: 'Activación', val: funnel.activation, color: 'bg-fr-verde' },
                { stage: 'Aha Moment', val: funnel.aha, color: 'bg-fr-naranja' },
                { stage: 'Retención', val: funnel.retention, color: 'bg-fr-naranja' },
                { stage: 'Ingresos', val: funnel.revenue, color: 'bg-fr-oro' }
              ].map((item, idx) => {
                const maxVal = funnel.awareness || 100;
                const widthPct = Math.max(10, Math.round((item.val / maxVal) * 100));

                return (
                  <div key={idx} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold">
                      <span>{item.stage}</span>
                      <span className="font-util text-[11px]">{item.val} events</span>
                    </div>
                    {/* Horizontal Bar */}
                    <div className="w-full bg-fr-crema h-6 rounded-md overflow-hidden relative border border-fr-kraft/20">
                      <div 
                        className={`h-full ${item.color} transition-all duration-500`}
                        style={{ width: `${widthPct}%` }}
                      />
                      <span className="absolute right-2.5 top-1 font-util text-[10px] font-bold text-fr-carbon">
                        {Math.round((item.val / maxVal) * 100)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* North star metrics summary */}
          <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm space-y-3.5 select-none">
            <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-fr-verde" />
              Métricas estrella (Trujillo)
            </h3>

            <div className="divide-y divide-fr-kraft/40">
              <div className="py-2.5 flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-fr-carbon">NSM (North Star Metric)</h4>
                  <p className="text-[10px] text-fr-gris mt-0.5">Pedidos completados (Mes activo)</p>
                </div>
                <span className="font-util font-black text-sm text-fr-verde bg-fr-verde/10 px-2.5 py-1 rounded">
                  {completedOrdersThisMonth} ped.
                </span>
              </div>

              <div className="py-2.5 flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-fr-carbon">OMTM (One Metric That Matters)</h4>
                  <p className="text-[10px] text-fr-gris mt-0.5">Conversión registro a 1ra compra</p>
                </div>
                <span className="font-util font-black text-sm text-fr-verde bg-fr-verde/10 px-2.5 py-1 rounded">
                  {firstPurchaseConversion}%
                </span>
              </div>

              <div className="py-2.5 flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-fr-carbon">CAC (Adquisición Cost)</h4>
                  <p className="text-[10px] text-fr-gris mt-0.5">Costo promedio de atracción de cliente</p>
                </div>
                <span className="font-util font-bold text-fr-carbon">
                  S/ 8.50
                </span>
              </div>

              <div className="py-2.5 flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-fr-carbon">LTV (Lifetime Value)</h4>
                  <p className="text-[10px] text-fr-gris mt-0.5">Valor del tiempo de vida del cliente</p>
                </div>
                <span className="font-util font-bold text-fr-carbon">
                  S/ 45.00
                </span>
              </div>

              <div className="py-2.5 flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-fr-carbon">Ratio LTV / CAC</h4>
                  <p className="text-[10px] text-fr-gris mt-0.5">Eficiencia comercial de adquisición</p>
                </div>
                <span className="font-util font-bold text-fr-verde">
                  5.3x
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
