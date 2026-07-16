'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { db } from '@/lib/db';
import { useAppStore } from '@/lib/store';

export default function VerifyPage() {
  const router = useRouter();
  const setCurrentUser = useAppStore(state => state.setCurrentUser);

  const [email, setEmail] = useState('andrea@demo.pe');
  const [userId, setUserId] = useState<string | null>(null);
  const [code, setCode] = useState<string[]>(Array(6).fill(''));
  const [attempts, setAttempts] = useState(3);
  const [countdown, setCountdown] = useState(45);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef<HTMLInputElement[]>([]);

  useEffect(() => {
    // Read verify email and userId from session storage
    if (typeof window !== 'undefined') {
      const savedEmail = sessionStorage.getItem('fr_verify_email');
      const savedUserId = sessionStorage.getItem('fr_pending_user_id');
      if (savedEmail) setEmail(savedEmail);
      if (savedUserId) setUserId(savedUserId);
    }
  }, []);

  // OTP Countdown
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (index: number, val: string) => {
    const cleanVal = val.replace(/[^0-9]/g, '');
    if (!cleanVal) {
      const newCode = [...code];
      newCode[index] = '';
      setCode(newCode);
      return;
    }

    const singleDigit = cleanVal.slice(-1);
    const newCode = [...code];
    newCode[index] = singleDigit;
    setCode(newCode);

    // Auto-advance to next input
    if (index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!code[index] && index > 0 && inputRefs.current[index - 1]) {
        // Backspace empty cell: go back and erase prior cell
        const newCode = [...code];
        newCode[index - 1] = '';
        setCode(newCode);
        inputRefs.current[index - 1].focus();
      } else {
        const newCode = [...code];
        newCode[index] = '';
        setCode(newCode);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().replace(/[^0-9]/g, '');
    if (pasteData.length >= 6) {
      const newCode = pasteData.slice(0, 6).split('');
      setCode(newCode);
      // Focus last input
      if (inputRefs.current[5]) {
        inputRefs.current[5].focus();
      }
    }
  };

  const handleVerify = () => {
    const otpCode = code.join('');
    if (otpCode.length < 6) return;

    setLoading(true);
    setError('');

    setTimeout(() => {
      // Demo validation accepts 123456
      if (otpCode === '123456' || otpCode === '111111') {
        let user = null;
        if (userId) {
          user = db.users.update(userId, { email_verificado: true });
        } else {
          // Fallback to demo user Andrea
          const andrea = db.users.getByEmail('andrea@demo.pe');
          if (andrea) {
            user = db.users.update(andrea.id, { email_verificado: true });
          }
        }

        if (user) {
          setCurrentUser(user);
        }
        
        setLoading(false);
        router.push('/permisos/ubicacion');
      } else {
        const remainingAttempts = attempts - 1;
        setAttempts(remainingAttempts);
        setLoading(false);
        setCode(Array(6).fill('')); // Clear inputs
        if (inputRefs.current[0]) {
          inputRefs.current[0].focus();
        }

        if (remainingAttempts > 0) {
          setError(`Ese código no es correcto. Te quedan ${remainingAttempts} intentos.`);
        } else {
          setError('Has agotado los intentos. Por favor, solicita un nuevo código.');
        }
      }
    }, 1000);
  };

  // Auto trigger verification when all 6 cells are filled
  useEffect(() => {
    if (code.every(cell => cell !== '') && code.length === 6) {
      handleVerify();
    }
  }, [code]);

  const handleResend = () => {
    if (countdown > 0) return;
    setCountdown(45);
    setAttempts(3);
    setError('');
    alert('Código de prueba enviado. Usa 123456 para verificar.');
  };

  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-6 select-none justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <Link href="/registro" className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon hover:bg-fr-kraft transition-fr">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display text-xl font-bold text-fr-verde-hondo">
            Revisa tu correo
          </h1>
        </div>
        <p className="text-fr-gris text-sm -mt-2 leading-relaxed">
          Te enviamos un código de 6 dígitos a <strong className="text-fr-carbon">{email}</strong>.
        </p>

        {/* 6 code inputs */}
        <div className="flex justify-between gap-2 mt-8">
          {code.map((val, index) => (
            <input
              key={index}
              ref={el => { inputRefs.current[index] = el!; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={val}
              onChange={e => handleChange(index, e.target.value)}
              onKeyDown={e => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className={`w-12 h-14 bg-fr-blanco border-2 rounded-[12px] text-center font-util text-2xl font-bold text-fr-carbon focus:outline-none focus:border-fr-verde transition-fr ${
                error ? 'border-fr-rojo focus:border-fr-rojo' : 'border-fr-kraft'
              }`}
            />
          ))}
        </div>

        {/* Error message */}
        {error && (
          <p className="text-fr-rojo text-xs font-semibold text-center mt-4">
            {error}
          </p>
        )}

        {/* Demo Helper message */}
        <p className="text-[11px] font-util text-fr-gris text-center mt-3 uppercase tracking-wider">
          Modo Demo: ingresa el código <strong className="text-fr-verde">123456</strong>
        </p>

        {/* Resend button */}
        <div className="text-center mt-8">
          {countdown > 0 ? (
            <span className="text-fr-gris text-sm">
              Reenviar código en <strong className="font-util">{Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}</strong>
            </span>
          ) : (
            <button
              onClick={handleResend}
              className="text-fr-verde hover:text-fr-verde-hondo font-bold text-sm hover:underline cursor-pointer"
            >
              Reenviar código
            </button>
          )}
        </div>
      </div>

      {/* Button footer wrapper */}
      <div className="pt-8">
        <button
          onClick={handleVerify}
          disabled={loading || code.join('').length < 6}
          className={`w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow-md flex items-center justify-center cursor-pointer active:scale-98 ${
            (loading || code.join('').length < 6) ? 'opacity-40 cursor-not-allowed' : ''
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Verificando…
            </>
          ) : (
            'Verificar código'
          )}
        </button>
      </div>
    </main>
  );
}
