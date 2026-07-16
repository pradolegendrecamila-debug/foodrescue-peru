'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { db } from '@/lib/db';
import { track } from '@/lib/analytics';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetRol = searchParams.get('rol') || 'consumidor';

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Password strength meter
  const [strength, setStrength] = useState<'debil' | 'medio' | 'buena' | null>(null);

  useEffect(() => {
    if (!password) {
      setStrength(null);
      return;
    }
    const hasNumber = /\d/.test(password);
    if (password.length < 5) {
      setStrength('debil');
    } else if (password.length < 8 || !hasNumber) {
      setStrength('medio');
    } else {
      setStrength('buena');
    }
  }, [password]);

  const handleValidate = () => {
    const newErrors: Record<string, string> = {};
    
    if (nombre.trim().length < 2) {
      newErrors.nombre = 'Escribe tu nombre.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
      newErrors.correo = 'Ese correo no parece válido.';
    } else {
      const existingUser = db.users.getByEmail(correo);
      if (existingUser) {
        newErrors.correo = 'Ese correo ya tiene una cuenta. Inicia sesión.';
      }
    }

    const hasNumber = /\d/.test(password);
    if (password.length < 8 || !hasNumber) {
      newErrors.password = 'Usa al menos 8 caracteres y un número.';
    }

    if (inviteCode.trim()) {
      const existingReferrer = db.users.getByReferralCode(inviteCode.trim());
      if (!existingReferrer) {
        newErrors.inviteCode = 'Ese código no existe. Puedes continuar sin él.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !acceptTerms) return;

    const isValid = handleValidate();
    if (!isValid) return;

    setLoading(true);

    // Simulate OTP / registration delay
    setTimeout(() => {
      // 1. Generate referral code for this new user
      const dynamicCode = nombre.trim().split(' ')[0].toUpperCase() + Math.floor(100 + Math.random() * 900);

      // 2. Check if signed up via referral
      let referrerId = undefined;
      const refCodeClean = inviteCode.trim().toUpperCase();
      if (refCodeClean) {
        const referrer = db.users.getByReferralCode(refCodeClean);
        if (referrer) {
          referrerId = referrer.id;
        }
      }

      // 3. Create the user
      const newUser = db.users.create({
        id: `usr-${Math.random().toString(36).substr(2, 9)}`,
        nombre: nombre.trim(),
        email: correo.trim().toLowerCase(),
        password_hash: password, // In-memory/localStorage mockup
        avatar_url: '/img/avatar-default.svg',
        rol: 'consumidor',
        distrito: 'Trujillo Centro', // default
        lat: -8.1116,
        lng: -79.0288,
        codigo_referido: dynamicCode,
        referido_por: referrerId,
        email_verificado: false,
        foodcoins_saldo: 0,
        creado_en: new Date().toISOString(),
      });

      // 4. Create coupon: Welcome coupon BIENVENIDO15 (expires in 72 hours)
      db.coupons.create({
        id: `coup-${Math.random().toString(36).substr(2, 9)}`,
        codigo: 'BIENVENIDO15',
        tipo: 'bienvenida',
        monto: 15.00,
        user_id: newUser.id,
        vence_en: new Date(Date.now() + 3600000 * 72).toISOString(),
        usado: false,
        minimo_compra: 15.00,
      });

      // 5. If referred, create Referral state
      if (referrerId) {
        db.referrals.create({
          id: `ref-${Math.random().toString(36).substr(2, 9)}`,
          invitador_id: referrerId,
          invitado_id: newUser.id,
          estado: 'registrado',
          premio_pagado: false,
          creado_en: new Date().toISOString(),
        });
      }

      // Track registration
      track('sign_up', {
        metodo: 'email',
        con_referido: !!referrerId,
      });

      // Temporarily store verification email in sessionStorage for /verificar OTP page
      sessionStorage.setItem('fr_verify_email', newUser.email);
      sessionStorage.setItem('fr_pending_user_id', newUser.id);

      setLoading(false);
      router.push('/verificar');
    }, 1000);
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
      <div className="space-y-4">
        {/* Nombre Input */}
        <div>
          <label className="block text-xs uppercase tracking-wider text-fr-gris mb-1.5 font-semibold">
            Nombre completo
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className={`w-full bg-fr-blanco border rounded-[12px] h-12 px-4 text-sm text-fr-carbon transition-fr focus:outline-none focus:border-fr-verde ${
              errors.nombre ? 'border-fr-rojo' : 'border-fr-kraft'
            }`}
            placeholder="Escribe tu nombre y apellido"
          />
          {errors.nombre && <p className="text-fr-rojo text-xs mt-1">{errors.nombre}</p>}
        </div>

        {/* Correo Input */}
        <div>
          <label className="block text-xs uppercase tracking-wider text-fr-gris mb-1.5 font-semibold">
            Correo electrónico
          </label>
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className={`w-full bg-fr-blanco border rounded-[12px] h-12 px-4 text-sm text-fr-carbon transition-fr focus:outline-none focus:border-fr-verde ${
              errors.correo ? 'border-fr-rojo' : 'border-fr-kraft'
            }`}
            placeholder="correo@ejemplo.com"
          />
          {errors.correo && <p className="text-fr-rojo text-xs mt-1">{errors.correo}</p>}
        </div>

        {/* Contraseña Input */}
        <div>
          <label className="block text-xs uppercase tracking-wider text-fr-gris mb-1.5 font-semibold">
            Contraseña
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full bg-fr-blanco border rounded-[12px] h-12 pl-4 pr-12 text-sm text-fr-carbon transition-fr focus:outline-none focus:border-fr-verde ${
                errors.password ? 'border-fr-rojo' : 'border-fr-kraft'
              }`}
              placeholder="Crea una contraseña"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3 text-fr-gris hover:text-fr-carbon cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && <p className="text-fr-rojo text-xs mt-1">{errors.password}</p>}

          {/* Password strength meter */}
          {password && (
            <div className="mt-2.5 space-y-1">
              <div className="flex gap-1">
                <div className={`h-1.5 flex-1 rounded-full ${
                  strength === 'debil' ? 'bg-fr-naranja' : strength === 'medio' ? 'bg-fr-naranja' : strength === 'buena' ? 'bg-fr-verde' : 'bg-fr-kraft'
                }`} />
                <div className={`h-1.5 flex-1 rounded-full ${
                  strength === 'medio' ? 'bg-fr-naranja' : strength === 'buena' ? 'bg-fr-verde' : 'bg-fr-kraft'
                }`} />
                <div className={`h-1.5 flex-1 rounded-full ${
                  strength === 'buena' ? 'bg-fr-verde' : 'bg-fr-kraft'
                }`} />
              </div>
              <p className="text-[11px] font-semibold text-fr-gris">
                {strength === 'debil' && 'Débil'}
                {strength === 'medio' && 'Va mejorando'}
                {strength === 'buena' && 'Buena'}
              </p>
            </div>
          )}
        </div>

        {/* Código Invitación (Opcional) */}
        <div>
          <label className="block text-xs uppercase tracking-wider text-fr-gris mb-1.5 font-semibold">
            Código de invitación (Opcional)
          </label>
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
            className={`w-full bg-fr-blanco border rounded-[12px] h-12 px-4 text-sm text-fr-carbon font-util transition-fr focus:outline-none focus:border-fr-verde ${
              errors.inviteCode ? 'border-fr-rojo' : 'border-fr-kraft'
            }`}
            placeholder="ANDREA4K2"
          />
          {errors.inviteCode && <p className="text-fr-rojo text-xs mt-1">{errors.inviteCode}</p>}
        </div>

        {/* Checkbox Terminos */}
        <div className="flex items-start gap-2.5 pt-2 select-none">
          <input
            type="checkbox"
            id="terms"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="mt-1 w-4 h-4 accent-fr-verde cursor-pointer"
          />
          <label htmlFor="terms" className="text-xs text-fr-carbon leading-normal">
            Acepto los{' '}
            <Link href="/terminos" className="text-fr-verde font-semibold hover:underline">
              Términos
            </Link>{' '}
            y la{' '}
            <Link href="/privacidad" className="text-fr-verde font-semibold hover:underline">
              Política de privacidad
            </Link>
            .
          </label>
        </div>
      </div>

      {/* Button footer wrapper */}
      <div className="pt-8">
        <button
          type="submit"
          disabled={loading || !acceptTerms}
          className={`w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow-md flex items-center justify-center cursor-pointer active:scale-98 ${
            (!acceptTerms || loading) ? 'opacity-40 cursor-not-allowed' : ''
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Creando tu cuenta…
            </>
          ) : (
            'Crear cuenta'
          )}
        </button>
      </div>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-6 select-none justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <Link href="/rol" className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon hover:bg-fr-kraft transition-fr">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display text-xl font-bold text-fr-verde-hondo">
            Crea tu cuenta
          </h1>
        </div>
        <p className="text-fr-gris text-sm -mt-2 mb-6">
          Te toma menos de un minuto.
        </p>

        {/* Social Buttons B2C */}
        <div className="space-y-2.5 mb-5">
          {/* Google signup */}
          <button
            type="button"
            onClick={() => {
              track('sign_up', { metodo: 'google', con_referido: false });
              alert('Registro simulado con Google. Completando cuenta...');
              window.location.href = '/verificar';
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

          {/* Apple signup */}
          <button
            type="button"
            onClick={() => {
              track('sign_up', { metodo: 'apple', con_referido: false });
              alert('Registro simulado con Apple. Completando cuenta...');
              window.location.href = '/verificar';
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
      </div>

      {/* Main Email Registration Form */}
      <Suspense fallback={<div className="text-center py-6 text-sm text-fr-gris">Cargando formulario...</div>}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}
