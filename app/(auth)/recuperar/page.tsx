'use client';

import React, { useState } from 'react';
import Link from 'next/navigation';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function RecoverPasswordPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correo.trim() || loading) return;

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1000);
  };

  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-6 select-none justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3 mb-6">
          <button 
            onClick={() => router.back()} 
            className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon hover:bg-fr-kraft transition-fr"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-xl font-bold text-fr-verde-hondo">
            Recuperar contraseña
          </h1>
        </div>

        {submitted ? (
          <div className="bg-fr-blanco border border-fr-kraft rounded-[14px] p-5 shadow-sm space-y-3">
            <h3 className="font-display text-base font-bold text-fr-verde">
              Enlace enviado
            </h3>
            <p className="text-fr-carbon text-sm leading-relaxed">
              Si ese correo tiene una cuenta, te llegará un enlace para crear una contraseña nueva.
            </p>
            <button
              onClick={() => router.push('/login')}
              className="mt-2 text-fr-verde font-semibold hover:underline text-sm block"
            >
              Volver al inicio de sesión
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-fr-carbon text-sm leading-relaxed mb-4">
              Ingresa tu correo registrado y te enviaremos las instrucciones para restablecer tu contraseña.
            </p>

            {/* Email Field */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-fr-gris mb-1.5 font-semibold">
                Correo electrónico
              </label>
              <input
                type="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-[12px] h-12 px-4 text-sm text-fr-carbon focus:outline-none focus:border-fr-verde transition-fr"
                placeholder="correo@ejemplo.com"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading || !correo}
                className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow-md flex items-center justify-center cursor-pointer active:scale-98 disabled:opacity-40"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Enviando...
                  </>
                ) : (
                  'Enviar enlace'
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Footer */}
      <div />
    </main>
  );
}
