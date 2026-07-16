'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ChevronRight, ShieldAlert, LogOut, Trash2, Award, Coins, Users, Heart, CreditCard, Bell, HelpCircle, FileText, Check } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { db } from '@/lib/db';
import { track } from '@/lib/analytics';

export default function ProfilePage() {
  const router = useRouter();
  const currentUser = useAppStore(state => state.currentUser);
  const logout = useAppStore(state => state.logout);

  const [isActiveUser, setIsActiveUser] = useState(false);
  
  // Dialog controls
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  
  // Notification switches subpage overlay
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const [prefPacks, setPrefPacks] = useState(true);
  const [prefRecojos, setPrefRecojos] = useState(true);
  const [prefOfertas, setPrefOfertas] = useState(false);
  const [prefNovedades, setPrefNovedades] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    
    // Check Active User criteria: RN-11 (order in the last 30 days)
    const userOrders = db.orders.getByUser(currentUser.id);
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    
    const hasOrderLast30Days = userOrders.some(
      o => o.estado === 'recogido' && new Date(o.creado_en).getTime() >= thirtyDaysAgo
    );

    // Also support manual override if Luis demo accounts are set
    setIsActiveUser(hasOrderLast30Days || currentUser.email === 'luis@demo.pe');
  }, [currentUser]);

  if (!currentUser) return null;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText !== 'ELIMINAR') return;
    
    // Delete user from DB
    const users = db.users.getAll();
    const filtered = users.filter(u => u.id !== currentUser.id);
    localStorage.setItem('fr_users', JSON.stringify(filtered));

    track('account_deleted', { email: currentUser.email });
    alert('Cuenta eliminada permanentemente. Gracias por tu tiempo.');
    logout();
    router.push('/rol');
  };

  return (
    <main className="flex-grow flex flex-col bg-fr-crema p-5 select-none relative pb-6">
      
      {/* 1. Header Profile Info */}
      <div className="flex items-center gap-4 mt-3 mb-6 bg-fr-blanco border border-fr-kraft p-4 rounded-2xl shadow-sm relative">
        <div className="relative w-16 h-16 rounded-full overflow-hidden border border-fr-kraft">
          <Image
            src={currentUser.avatar_url || '/img/avatar-default.svg'}
            alt={currentUser.nombre}
            fill
            className="object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-display text-base font-bold text-fr-carbon truncate">
            {currentUser.nombre}
          </h2>
          <p className="text-xs text-fr-gris truncate">{currentUser.email}</p>
          
          {/* Active User State Badge - RN-11 */}
          <div className="mt-1.5 inline-block">
            {isActiveUser ? (
              <span className="text-[10px] font-bold uppercase tracking-wider bg-fr-verde/10 text-fr-verde px-2 py-0.5 rounded">
                Usuario activo
              </span>
            ) : (
              <span className="text-[10px] font-bold uppercase tracking-wider bg-fr-gris/10 text-fr-gris px-2 py-0.5 rounded">
                Inactivo · 0 pedidos / 30d
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2. Menu Links */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl divide-y divide-fr-kraft/40 shadow-sm overflow-hidden mb-6">
        
        {/* Mis FoodCoins */}
        <button
          onClick={() => router.push('/foodcoins')}
          className="w-full flex items-center justify-between p-4 hover:bg-fr-crema/40 transition-fr text-left"
        >
          <div className="flex items-center gap-3">
            <Coins className="w-5 h-5 text-fr-verde" />
            <span className="text-xs font-bold text-fr-carbon">Mis FoodCoins</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-util text-xs font-bold text-fr-oro">{currentUser.foodcoins_saldo} FC</span>
            <ChevronRight className="w-4 h-4 text-fr-gris" />
          </div>
        </button>

        {/* Invitar amigos */}
        <button
          onClick={() => router.push('/referidos')}
          className="w-full flex items-center justify-between p-4 hover:bg-fr-crema/40 transition-fr text-left"
        >
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-fr-verde" />
            <span className="text-xs font-bold text-fr-carbon">Invitar amigos</span>
          </div>
          <ChevronRight className="w-4 h-4 text-fr-gris" />
        </button>

        {/* Mis favoritos */}
        <button
          onClick={() => router.push('/inicio')}
          className="w-full flex items-center justify-between p-4 hover:bg-fr-crema/40 transition-fr text-left"
        >
          <div className="flex items-center gap-3">
            <Heart className="w-5 h-5 text-fr-verde" />
            <span className="text-xs font-bold text-fr-carbon">Mis favoritos</span>
          </div>
          <ChevronRight className="w-4 h-4 text-fr-gris" />
        </button>

        {/* Métodos de pago */}
        <button
          onClick={() => alert('Método de pago mock en Yape.')}
          className="w-full flex items-center justify-between p-4 hover:bg-fr-crema/40 transition-fr text-left"
        >
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-fr-verde" />
            <span className="text-xs font-bold text-fr-carbon">Métodos de pago</span>
          </div>
          <ChevronRight className="w-4 h-4 text-fr-gris" />
        </button>

        {/* Notificaciones */}
        <button
          onClick={() => setShowNotificationSettings(true)}
          className="w-full flex items-center justify-between p-4 hover:bg-fr-crema/40 transition-fr text-left"
        >
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-fr-verde" />
            <span className="text-xs font-bold text-fr-carbon">Notificaciones</span>
          </div>
          <ChevronRight className="w-4 h-4 text-fr-gris" />
        </button>

        {/* Ayuda */}
        <button
          onClick={() => alert('Ayuda de FoodRescue: escríbenos a ayuda@foodrescue.pe')}
          className="w-full flex items-center justify-between p-4 hover:bg-fr-crema/40 transition-fr text-left"
        >
          <div className="flex items-center gap-3">
            <HelpCircle className="w-5 h-5 text-fr-verde" />
            <span className="text-xs font-bold text-fr-carbon">Ayuda</span>
          </div>
          <ChevronRight className="w-4 h-4 text-fr-gris" />
        </button>

        {/* Términos y privacidad */}
        <button
          onClick={() => alert('Términos y condiciones de FoodRescue Perú. Trujillo 2026.')}
          className="w-full flex items-center justify-between p-4 hover:bg-fr-crema/40 transition-fr text-left"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-fr-verde" />
            <span className="text-xs font-bold text-fr-carbon">Términos y privacidad</span>
          </div>
          <ChevronRight className="w-4 h-4 text-fr-gris" />
        </button>
      </div>

      {/* 3. Account Actions */}
      <div className="flex flex-col gap-4 text-center pb-6">
        <button
          onClick={() => setShowLogoutDialog(true)}
          className="text-fr-rojo hover:text-fr-rojo/80 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer py-2 self-center transition-fr active:scale-95"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>

        <button
          onClick={() => setShowDeleteDialog(true)}
          className="text-fr-gris hover:text-fr-carbon font-semibold text-xs cursor-pointer py-1 self-center transition-fr active:scale-95"
        >
          Eliminar mi cuenta
        </button>
      </div>

      {/* Footer credits */}
      <div className="text-center text-[10px] text-fr-gris select-none pt-4 border-t border-fr-kraft/40">
        FoodRescue Perú · v1.0.0 · Hecho en Trujillo
      </div>

      {/* Switch Notification settings subpage overlay sheet */}
      {showNotificationSettings && (
        <div className="fixed inset-0 bg-fr-carbon/40 backdrop-blur-sm z-50 flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-fr-blanco rounded-t-[20px] p-6 animate-slideUp border-t border-fr-kraft space-y-5 select-none">
            <div className="flex justify-between items-center pb-3 border-b border-fr-kraft">
              <h3 className="font-display text-base font-bold text-fr-verde-hondo">Preferencias de avisos</h3>
              <button 
                onClick={() => setShowNotificationSettings(false)}
                className="w-8 h-8 rounded-full bg-fr-crema flex items-center justify-center text-fr-carbon hover:bg-fr-kraft transition-fr"
              >
                <Check className="w-4.5 h-4.5 text-fr-verde" />
              </button>
            </div>

            <div className="space-y-4 pt-1">
              {/* Packs nuevos */}
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-xs font-bold text-fr-carbon">Packs nuevos cerca de mí</h4>
                  <p className="text-[10px] text-fr-gris mt-0.5">Avísame cuando los locales publiquen bolsas a menos de 5 km.</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefPacks}
                  onChange={(e) => setPrefPacks(e.target.checked)}
                  className="w-5 h-5 accent-fr-verde cursor-pointer"
                />
              </div>

              {/* Recordatorios */}
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-xs font-bold text-fr-carbon">Recordatorio de recojo</h4>
                  <p className="text-[10px] text-fr-gris mt-0.5">Aviso 30 minutos antes del inicio de la ventana horaria.</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefRecojos}
                  onChange={(e) => setPrefRecojos(e.target.checked)}
                  className="w-5 h-5 accent-fr-verde cursor-pointer"
                />
              </div>

              {/* Ofertas y FoodCoins */}
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-xs font-bold text-fr-carbon">Ofertas y FoodCoins</h4>
                  <p className="text-[10px] text-fr-gris mt-0.5">Alertas de saldo de FoodCoins y cupones especiales.</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefOfertas}
                  onChange={(e) => setPrefOfertas(e.target.checked)}
                  className="w-5 h-5 accent-fr-verde cursor-pointer"
                />
              </div>

              {/* Novedades */}
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-xs font-bold text-fr-carbon">Novedades de FoodRescue</h4>
                  <p className="text-[10px] text-fr-gris mt-0.5">Avisos semanales de nuevos locales adheridos en Trujillo.</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefNovedades}
                  onChange={(e) => setPrefNovedades(e.target.checked)}
                  className="w-5 h-5 accent-fr-verde cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowNotificationSettings(false)}
                className="w-full bg-fr-verde text-fr-crema font-bold rounded-xl py-3 text-sm hover:bg-fr-verde-hondo transition-fr cursor-pointer"
              >
                Guardar preferencias
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout dialog */}
      {showLogoutDialog && (
        <div className="fixed inset-0 bg-fr-carbon/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-sm bg-fr-blanco border border-fr-kraft rounded-2xl p-5 shadow-2xl space-y-4 animate-scaleUp">
            <h3 className="font-display text-base font-bold text-fr-verde-hondo">¿Cerrar sesión?</h3>
            <p className="text-xs text-fr-carbon">¿Estás seguro de que deseas salir de tu cuenta de FoodRescue?</p>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setShowLogoutDialog(false)}
                className="flex-1 bg-fr-crema hover:bg-fr-kraft/20 border border-fr-kraft text-fr-carbon font-semibold rounded-xl py-2.5 text-xs transition-fr cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 bg-fr-rojo hover:bg-fr-rojo/90 text-fr-crema font-semibold rounded-xl py-2.5 text-xs transition-fr cursor-pointer shadow"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Account Deletion dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-fr-carbon/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-sm bg-fr-blanco border border-fr-kraft rounded-2xl p-5 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center gap-2.5 text-fr-rojo">
              <ShieldAlert className="w-6 h-6" />
              <h3 className="font-display text-base font-bold text-fr-verde-hondo">Acción destructiva</h3>
            </div>
            
            <p className="text-xs text-fr-carbon leading-relaxed">
              Esta acción eliminará permanentemente tu cuenta y perderás todo tu saldo de FoodCoins. Para continuar, escribe <strong className="font-util text-fr-rojo font-bold">ELIMINAR</strong> abajo:
            </p>

            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs text-center text-fr-rojo font-bold focus:outline-none focus:border-fr-rojo transition-fr font-util"
              placeholder="Escribe ELIMINAR"
            />

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => { setShowDeleteDialog(false); setDeleteConfirmText(''); }}
                className="flex-1 bg-fr-crema hover:bg-fr-kraft/20 border border-fr-kraft text-fr-carbon font-semibold rounded-xl py-2.5 text-xs transition-fr cursor-pointer"
              >
                Cancelar
              </button>
              <button
                disabled={deleteConfirmText !== 'ELIMINAR'}
                onClick={handleDeleteAccount}
                className="flex-1 bg-fr-rojo hover:bg-fr-rojo/90 text-fr-crema font-bold rounded-xl py-2.5 text-xs transition-fr cursor-pointer shadow disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Eliminar cuenta
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
