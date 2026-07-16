'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { db } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { track } from '@/lib/analytics';

export default function LoginPage() {
  const router = useRouter();
  const setCurrentUser = useAppStore(state => state.setCurrentUser);

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Locked out security rules
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldown, setCooldown] = useState(0);

  // Cooldown countdown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || cooldown > 0) return;

    setError('');

    if (!correo.trim() || !password) {
      setError('Por favor, ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      // Find user
      const user = db.users.getByEmail(correo.trim());
      if (user && user.password_hash === password) {
        // Success
        setFailedAttempts(0);
        setCurrentUser(user);
        
        // Track Login Success
        track('login_complete', { email: user.email, rol: user.rol });

        setLoading(false);
        if (user.rol === 'admin') {
          router.push('/admin');
        } else if (user.rol === 'negocio') {
          router.push('/negocio/dashboard');
        } else {
          router.push('/inicio');
        }
      } else {
        // Fail
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        setLoading(false);

        if (nextAttempts >= 5) {
          setCooldown(300); // 5 minutes block
          setError('Demasiados intentos. Espera 5 minutos.');
        } else {
          setError('Correo o contraseña incorrectos.');
        }
      }
    }, 1000);
  };

  const minutes = Math.floor(cooldown / 60);
  const seconds = cooldown % 60;
  const cooldownStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-6 select-none justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Link href="/rol" className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon hover:bg-fr-kraft transition-fr">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display text-xl font-bold text-fr-verde-hondo">
            Hola de nuevo
          </h1>
        </div>

        {/* Social logins */}
        <div className="space-y-2.5 mb-5">
          <button
            type="button"
            onClick={() => {
              // Simulated Google Login
              const andrea = db.users.getByEmail('andrea@demo.pe');
              if (andrea) {
                setCurrentUser(andrea);
                track('login_complete', { email: andrea.email, rol: 'google' });
                router.push('/inicio');
              }
            }}
            className="w-full bg-fr-blanco hover:bg-fr-crema text-fr-carbon font-semibold rounded-[12px] h-12 border border-fr-kraft transition-fr flex items-center justify-center gap-3 cursor-pointer"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
            </svg>
            <span>Continuar con Google</span>
          </button>

          <button
            type="button"
            onClick={() => {
              // Simulated Apple Login
              const andrea = db.users.getByEmail('andrea@demo.pe');
              if (andrea) {
                setCurrentUser(andrea);
                track('login_complete', { email: andrea.email, rol: 'apple' });
                router.push('/inicio');
              }
            }}
            className="w-full bg-fr-carbon hover:bg-fr-carbon/90 text-fr-blanco font-semibold rounded-[12px] h-12 transition-fr flex items-center justify-center gap-3 cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-.96.04-2.13.64-2.82 1.45-.6.69-1.12 1.83-.98 2.94.97.08 2.05-.52 2.81-1.33Z" />
            </svg>
            <span>Continuar con Apple</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-fr-kraft"></div>
          </div>
          <span className="relative px-3 bg-fr-crema text-xs text-fr-gris uppercase font-semibold">o</span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Correo */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-fr-gris mb-1.5 font-semibold">
              Correo electrónico
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="w-full bg-fr-blanco border border-fr-kraft rounded-[12px] h-12 px-4 text-sm text-fr-carbon focus:outline-none focus:border-fr-verde transition-fr"
              placeholder="correo@demo.pe"
            />
          </div>

          {/* Contraseña */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs uppercase tracking-wider text-fr-gris font-semibold">
                Contraseña
              </label>
              <Link href="/recuperar" className="text-xs text-fr-verde font-semibold hover:underline">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-[12px] h-12 pl-4 pr-12 text-sm text-fr-carbon focus:outline-none focus:border-fr-verde transition-fr"
                placeholder="Ingresa tu contraseña"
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

          {/* Lock message */}
          {cooldown > 0 && (
            <p className="text-fr-naranja text-xs font-semibold mt-2">
              Se bloquearon temporalmente los intentos por seguridad. Espera {cooldownStr}.
            </p>
          )}

          {/* Submit */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading || cooldown > 0}
              className={`w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow-md flex items-center justify-center cursor-pointer active:scale-98 ${
                (loading || cooldown > 0) ? 'opacity-40 cursor-not-allowed' : ''
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Iniciando sesión…
                </>
              ) : cooldown > 0 ? (
                `Bloqueado (${cooldownStr})`
              ) : (
                'Iniciar sesión'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Footer redirection links */}
      <div className="space-y-3 pt-6 border-t border-fr-kraft">
        <div className="text-center text-sm text-fr-carbon">
          <span>¿Eres un negocio? </span>
          <Link href="/negocio/login" className="text-fr-verde font-semibold hover:underline">
            Entra al panel
          </Link>
        </div>

        <div className="text-center text-sm text-fr-carbon">
          <span>¿No tienes cuenta? </span>
          <Link href="/rol" className="text-fr-verde font-semibold hover:underline">
            Créala
          </Link>
        </div>
      </div>
    </main>
  );
}
