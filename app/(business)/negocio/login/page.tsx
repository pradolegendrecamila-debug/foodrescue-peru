'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { db } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { track } from '@/lib/analytics';

export default function BusinessLoginPage() {
  const router = useRouter();
  const setCurrentUser = useAppStore(state => state.setCurrentUser);

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setError('');

    if (!correo.trim() || !password) {
      setError('Por favor, ingresa el correo y contraseña.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      // Find business user
      const user = db.users.getByEmail(correo.trim());
      if (user && user.password_hash === password && (user.rol === 'negocio' || user.rol === 'admin')) {
        
        // Find associated business details
        const biz = db.businesses.getByUserId(user.id);
        
        // Set user session in App Store
        setCurrentUser(user);

        // Track Login Complete
        track('login_complete', { email: user.email, rol: user.rol, portal: 'business' });

        setLoading(false);
        if (user.rol === 'admin') {
          router.push('/admin');
        } else {
          router.push('/negocio/dashboard');
        }
      } else {
        setLoading(false);
        setError('Correo o contraseña incorrectos, o no tienes permisos de negocio.');
      }
    }, 1000);
  };

  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-6 select-none justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Link href="/login" className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon hover:bg-fr-kraft transition-fr">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display text-xl font-bold text-fr-verde-hondo">
            Panel de Negocio
          </h1>
        </div>

        <p className="text-fr-carbon text-sm leading-relaxed mb-6">
          Ingresa tus credenciales comerciales para administrar tus packs y verificar recojos.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Correo */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-fr-gris mb-1.5 font-semibold">
              Correo corporativo
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="w-full bg-fr-blanco border border-fr-kraft rounded-[12px] h-12 px-4 text-sm text-fr-carbon focus:outline-none focus:border-fr-verde transition-fr"
              placeholder="negocio@demo.pe (aroma@demo.pe)"
            />
          </div>

          {/* Contraseña */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-fr-gris mb-1.5 font-semibold">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-[12px] h-12 pl-4 pr-12 text-sm text-fr-carbon focus:outline-none focus:border-fr-verde transition-fr"
                placeholder="Ingresa tu contraseña (demo1234)"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-3 text-fr-gris hover:text-fr-carbon cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && <p className="text-fr-rojo text-xs font-semibold mt-2">{error}</p>}

          {/* Submit */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow flex items-center justify-center cursor-pointer active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Iniciando sesión…
                </>
              ) : (
                'Entrar al panel'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Footer link */}
      <div className="text-center text-sm text-fr-carbon pt-6 border-t border-fr-kraft/40">
        <span>¿Quieres vender tus excedentes? </span>
        <Link href="/registro-negocio" className="text-fr-verde font-semibold hover:underline">
          Regístrate aquí
        </Link>
      </div>
    </main>
  );
}
