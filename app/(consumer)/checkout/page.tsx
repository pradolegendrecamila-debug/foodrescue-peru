'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CreditCard, Loader2, Plus, Info, X } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { db, Coupon, Order, Pack, Business } from '@/lib/db';
import { formatCurrency, format12hTime, validateLuhn, calculateFoodCoinsGained, calculateCommission } from '@/lib/business-rules';
import { track } from '@/lib/analytics';

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useAppStore(state => state.cart);
  const clearCart = useAppStore(state => state.clearCart);
  const currentUser = useAppStore(state => state.currentUser);
  const setCurrentUser = useAppStore(state => state.setCurrentUser);

  // Form inputs
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [useFoodCoins, setUseFoodCoins] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'yape' | 'plin' | 'tarjeta' | 'efectivo'>('yape');
  
  // Card inputs
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');

  // Errors & States
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Business entities
  const [pack, setPack] = useState<Pack | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);

  useEffect(() => {
    if (!cart) {
      router.push('/inicio');
      return;
    }
    setPack(cart.pack);
    const selectedBiz = db.businesses.get(cart.pack!.business_id);
    if (selectedBiz) setBusiness(selectedBiz);

    // Auto-apply welcome coupon if available
    if (currentUser) {
      const welcome = db.coupons.getAll().find(
        c => c.user_id === currentUser.id && c.tipo === 'bienvenida' && !c.usado
      );
      if (welcome) {
        // Only autoapply if it satisfies welcome coupon rule: subtotal >= S/ 15
        const rescueSubtotal = cart.pack!.precio_rescate * cart.cantidad;
        if (rescueSubtotal >= 15.00) {
          setAppliedCoupon(welcome);
        }
      }
    }
  }, [cart, currentUser]);

  if (!cart || !pack || !business || !currentUser) {
    return null;
  }

  const quantity = cart.cantidad;
  const originalSubtotal = pack.precio_original * quantity;
  const rescueSubtotal = pack.precio_rescate * quantity;
  const discountRescate = originalSubtotal - rescueSubtotal;

  // Calculate discounts
  let couponDiscount = 0;
  if (appliedCoupon) {
    // Welcome coupon can only apply if rescue subtotal >= S/ 15
    if (rescueSubtotal >= appliedCoupon.minimo_compra) {
      couponDiscount = appliedCoupon.monto;
    }
  }

  // Subtotal after coupon
  const subtotalAfterCoupon = Math.max(0, rescueSubtotal - couponDiscount);

  // FoodCoins conversion: max 50% of the total amount can be paid with FoodCoins (RN-03)
  const maxFoodCoinsToUse = Math.min(
    currentUser.foodcoins_saldo, 
    Math.round((subtotalAfterCoupon * 0.50) / 0.10)
  );

  let foodcoinsDiscount = 0;
  if (useFoodCoins) {
    foodcoinsDiscount = maxFoodCoinsToUse * 0.10;
  }

  // Calculate final total (never let total fall below S/ 1.00 - RN-02)
  const calculatedTotal = rescueSubtotal - couponDiscount - foodcoinsDiscount;
  const finalTotal = Math.max(1.00, calculatedTotal);

  // Adjust display offsets for capped welcome coupon if needed
  const adjustedCouponDiscount = appliedCoupon 
    ? Math.min(couponDiscount, rescueSubtotal - foodcoinsDiscount - 1.00)
    : 0;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');

    if (!couponCode.trim()) return;

    const coupon = db.coupons.getByCode(couponCode.trim());
    if (!coupon) {
      setCouponError('Ese código de cupón no es válido o ya fue usado.');
      return;
    }

    if (rescueSubtotal < coupon.minimo_compra) {
      setCouponError(`Este cupón requiere una compra mínima de ${formatCurrency(coupon.minimo_compra)}.`);
      return;
    }

    setAppliedCoupon(coupon);
    setCouponSuccess('¡Cupón aplicado con éxito!');
    setCouponCode('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess('');
  };

  const handleCardNumberChange = (val: string) => {
    // Format digits as 0000 0000 0000 0000
    const clean = val.replace(/\D/g, '').slice(0, 16);
    const parts = [];
    for (let i = 0; i < clean.length; i += 4) {
      parts.push(clean.substring(i, i + 4));
    }
    setCardNumber(parts.join(' '));
  };

  const handleCardExpiryChange = (val: string) => {
    // Format MM/AA
    const clean = val.replace(/\D/g, '').slice(0, 4);
    if (clean.length > 2) {
      setCardExpiry(`${clean.slice(0, 2)}/${clean.slice(2, 4)}`);
    } else {
      setCardExpiry(clean);
    }
  };

  const handleValidateForm = () => {
    const newErrors: Record<string, string> = {};

    if (paymentMethod === 'tarjeta') {
      if (!validateLuhn(cardNumber)) {
        newErrors.cardNumber = 'Ese número de tarjeta no es válido.';
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        newErrors.cardExpiry = 'Fecha inválida. Usa MM/AA.';
      }
      if (cardCvv.length < 3) {
        newErrors.cardCvv = 'CVV inválido (3 dígitos).';
      }
      if (cardName.trim().length < 3) {
        newErrors.cardName = 'Escribe el nombre del titular.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePay = () => {
    if (!handleValidateForm() || loading) return;

    setLoading(true);

    setTimeout(() => {
      // 1. Fetch latest pack stock from DB to prevent race conditions
      const latestPack = db.packs.get(pack.id);
      if (!latestPack || latestPack.stock_actual < quantity) {
        setLoading(false);
        alert('Alguien reservó la última bolsa. Te devolvemos al pack.');
        router.push(`/pack/${pack.id}`);
        return;
      }

      // 2. Decrement stock in DB
      const updatedStock = latestPack.stock_actual - quantity;
      db.packs.update(pack.id, {
        stock_actual: updatedStock,
        estado: updatedStock === 0 ? 'agotado' : 'activo'
      });

      // 3. Mark coupon as used
      if (appliedCoupon) {
        db.coupons.update(appliedCoupon.id, { usado: true });
      }

      // 4. Update user FoodCoins balance if redeemed
      let userCoins = currentUser.foodcoins_saldo;
      if (useFoodCoins) {
        userCoins -= maxFoodCoinsToUse;
        db.foodcoins.create({
          id: `fc-tx-${Math.random().toString(36).substr(2, 9)}`,
          user_id: currentUser.id,
          tipo: 'canje',
          motivo: `Rescate de ${pack.nombre}`,
          cantidad: -maxFoodCoinsToUse,
          vence_en: '',
          creado_en: new Date().toISOString()
        });
      }

      // Calculate earned FoodCoins from this purchase (10% of total paid)
      const earnedCoins = calculateFoodCoinsGained(finalTotal);
      userCoins += earnedCoins;

      db.foodcoins.create({
        id: `fc-tx-${Math.random().toString(36).substr(2, 9)}`,
        user_id: currentUser.id,
        tipo: 'gana',
        motivo: `Compra completada en ${business.nombre}`,
        cantidad: earnedCoins,
        vence_en: new Date(Date.now() + 3600000 * 24 * 90).toISOString(), // 90 days expiration (RN-03)
        creado_en: new Date().toISOString()
      });

      // 5. Update user model
      const updatedUser = db.users.update(currentUser.id, {
        foodcoins_saldo: userCoins,
        ultimo_pedido_en: new Date().toISOString()
      });
      setCurrentUser(updatedUser);

      // 6. Generate pickup code & platform commissions (20% platform / 80% business - RN-05)
      const { platform, business: bizNet } = calculateCommission(finalTotal);
      const code6Digit = Math.floor(100000 + Math.random() * 900000).toString();

      // Create Order
      const newOrder = db.orders.create({
        id: `ord-${Math.random().toString(36).substr(2, 9)}`,
        user_id: currentUser.id,
        pack_id: pack.id,
        business_id: business.id,
        cantidad: quantity,
        subtotal: rescueSubtotal,
        descuento_cupon: adjustedCouponDiscount,
        descuento_foodcoins: foodcoinsDiscount,
        total: finalTotal,
        comision_plataforma: platform,
        neto_negocio: bizNet,
        cupon_usado: appliedCoupon?.codigo,
        foodcoins_usados: useFoodCoins ? maxFoodCoinsToUse : 0,
        metodo_pago: paymentMethod,
        codigo_recojo: code6Digit,
        estado: 'reservado', // Initial state
        kg_rescatados: quantity * 1.2, // RN-09
        co2_evitado: quantity * 2.5,
        creado_en: new Date().toISOString(),
      });

      // 7. Track analytics purchase
      track('purchase', {
        pack_id: pack.id,
        total: finalTotal,
        cupon_usado: appliedCoupon?.codigo || 'ninguno'
      });

      // Track revenue
      track('revenue_recorded', {
        total: finalTotal,
        comision: platform
      });

      clearCart();
      setLoading(false);
      router.push(`/pedido/${newOrder.id}/confirmado`);
    }, 1500);
  };

  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-5 select-none justify-between">
      
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3 mb-5">
          <button 
            onClick={() => router.back()} 
            className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon hover:bg-fr-kraft transition-fr cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-xl font-bold text-fr-verde-hondo">
            Confirma tu pedido
          </h1>
        </div>

        {/* Resumen Pack Card */}
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 flex gap-4 mb-5 shadow-sm">
          <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-fr-kraft shrink-0">
            <Image
              src={pack.foto_url}
              alt={pack.nombre}
              fill
              className="object-cover"
              sizes="64px"
            />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-fr-verde">
              {business.nombre}
            </span>
            <h4 className="font-display text-sm font-bold text-fr-carbon truncate mt-0.5">{pack.nombre}</h4>
            <div className="flex justify-between items-center mt-1.5">
              <span className="text-xs text-fr-gris">Cantidad: {quantity}</span>
              <span className="text-sm font-bold text-fr-verde">{formatCurrency(rescueSubtotal)}</span>
            </div>
          </div>
        </div>

        {/* Recojo Details Card */}
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 space-y-2.5 mb-5 shadow-sm">
          <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider">Detalles de recojo</h3>
          <div className="space-y-1.5 text-xs text-fr-carbon">
            <p className="font-semibold">{business.direccion}</p>
            <p className="text-fr-gris">
              Recoge hoy entre <strong className="text-fr-carbon font-bold">{format12hTime(pack.recojo_inicio)}</strong> y <strong className="text-fr-carbon font-bold">{format12hTime(pack.recojo_fin)}</strong>
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] text-fr-naranja font-semibold">
              <Info className="w-3.5 h-3.5" />
              <span>Solo tú puedes recoger este pedido con tu código.</span>
            </div>
          </div>
        </div>

        {/* Coupon input */}
        <div className="space-y-3 mb-5">
          <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider">¿Tienes un cupón?</h3>
          {appliedCoupon ? (
            <div className="bg-fr-verde/10 border border-fr-verde/30 rounded-xl p-3 flex justify-between items-center">
              <div>
                <span className="text-xs font-bold text-fr-verde font-util">{appliedCoupon.codigo}</span>
                <p className="text-xs text-fr-carbon mt-0.5">Descuento de -{formatCurrency(appliedCoupon.monto)} aplicado.</p>
              </div>
              <button 
                onClick={handleRemoveCoupon}
                className="w-7 h-7 bg-fr-blanco rounded-full flex items-center justify-center text-fr-gris hover:text-fr-rojo transition-fr border border-fr-kraft cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                placeholder="Ingresa un cupón (ej: BIENVENIDO15)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="flex-1 bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr font-util"
              />
              <button
                type="submit"
                className="bg-transparent border border-fr-verde text-fr-verde hover:bg-fr-verde/5 font-semibold text-xs px-4 rounded-xl transition-fr cursor-pointer"
              >
                Aplicar
              </button>
            </form>
          )}
          {couponError && <p className="text-fr-rojo text-xs font-semibold">{couponError}</p>}
          {couponSuccess && <p className="text-fr-verde text-xs font-semibold">{couponSuccess}</p>}
        </div>

        {/* FoodCoins switch */}
        {currentUser.foodcoins_saldo >= 50 && (
          <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 flex justify-between items-center mb-5 shadow-sm">
            <div>
              <h4 className="text-xs font-bold text-fr-carbon uppercase tracking-wider">Usar mis FoodCoins</h4>
              <p className="text-xs text-fr-gris mt-0.5">
                Tienes <strong className="text-fr-oro">{currentUser.foodcoins_saldo} FoodCoins</strong> (= {formatCurrency(currentUser.foodcoins_saldo * 0.10)})
              </p>
            </div>
            <input
              type="checkbox"
              checked={useFoodCoins}
              onChange={(e) => setUseFoodCoins(e.target.checked)}
              className="w-5 h-5 accent-fr-verde cursor-pointer"
            />
          </div>
        )}

        {/* Payment Methods */}
        <div className="space-y-3 mb-5">
          <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider">Método de pago</h3>
          <div className="grid grid-cols-2 gap-3.5">
            {[
              { id: 'yape', label: 'Yape' },
              { id: 'plin', label: 'Plin' },
              { id: 'tarjeta', label: 'Tarjeta' },
              { id: 'efectivo', label: 'Efectivo local' }
            ].map((method) => (
              <button
                key={method.id}
                type="button"
                onClick={() => setPaymentMethod(method.id as any)}
                className={`py-3 px-4 rounded-xl text-xs font-semibold border transition-fr text-center cursor-pointer ${
                  paymentMethod === method.id 
                    ? 'bg-fr-verde text-fr-crema border-fr-verde shadow' 
                    : 'bg-fr-blanco text-fr-carbon border-fr-kraft hover:bg-fr-crema'
                }`}
              >
                {method.label}
              </button>
            ))}
          </div>

          {/* Credit Card Fields */}
          {paymentMethod === 'tarjeta' && (
            <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 space-y-3.5 shadow-inner mt-3 animate-fadeIn">
              <div>
                <label className="block text-[10px] uppercase font-bold text-fr-gris mb-1">Número de tarjeta</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => handleCardNumberChange(e.target.value)}
                  className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs font-util focus:outline-none focus:border-fr-verde transition-fr"
                  placeholder="0000 0000 0000 0000"
                />
                {errors.cardNumber && <p className="text-fr-rojo text-[11px] mt-1">{errors.cardNumber}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-fr-gris mb-1">Vencimiento</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => handleCardExpiryChange(e.target.value)}
                    className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs font-util focus:outline-none focus:border-fr-verde transition-fr text-center"
                    placeholder="MM/AA"
                  />
                  {errors.cardExpiry && <p className="text-fr-rojo text-[11px] mt-1">{errors.cardExpiry}</p>}
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-fr-gris mb-1">CVV</label>
                  <input
                    type="password"
                    maxLength={3}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                    className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs font-util focus:outline-none focus:border-fr-verde transition-fr text-center"
                    placeholder="123"
                  />
                  {errors.cardCvv && <p className="text-fr-rojo text-[11px] mt-1">{errors.cardCvv}</p>}
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-fr-gris mb-1">Nombre en la tarjeta</label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr"
                  placeholder="ANDREA PRADO"
                />
                {errors.cardName && <p className="text-fr-rojo text-[11px] mt-1">{errors.cardName}</p>}
              </div>
            </div>
          )}
        </div>

        {/* Pricing breakdown breakdown */}
        <div className="border-t border-fr-kraft pt-4 space-y-2 text-xs text-fr-carbon">
          <div className="flex justify-between">
            <span className="text-fr-gris">Subtotal original</span>
            <span className="text-fr-gris">{formatCurrency(originalSubtotal)}</span>
          </div>
          <div className="flex justify-between text-fr-verde font-semibold">
            <span>Descuento rescate ({pack.descuento_pct}%)</span>
            <span>-{formatCurrency(discountRescate)}</span>
          </div>
          
          {/* Base rescue price subtotal */}
          <div className="flex justify-between font-bold pt-1 border-t border-fr-kraft/20">
            <span>Precio base pack</span>
            <span>{formatCurrency(rescueSubtotal)}</span>
          </div>

          {appliedCoupon && (
            <div className="flex justify-between text-fr-verde font-semibold">
              <span>Cupón de bienvenida ({appliedCoupon.codigo})</span>
              <span>-{formatCurrency(adjustedCouponDiscount)}</span>
            </div>
          )}
          {useFoodCoins && (
            <div className="flex justify-between text-fr-verde font-semibold">
              <span>FoodCoins canjeados ({maxFoodCoinsToUse} FC)</span>
              <span>-{formatCurrency(foodcoinsDiscount)}</span>
            </div>
          )}
          
          <div className="flex justify-between items-baseline pt-3 border-t border-fr-kraft border-double">
            <span className="font-display text-sm font-bold text-fr-verde-hondo">Total a pagar</span>
            <span className="font-display text-2xl font-bold text-fr-verde">{formatCurrency(finalTotal)}</span>
          </div>
        </div>
      </div>

      {/* Footer Fixed Button */}
      <div className="pt-8">
        <button
          onClick={handlePay}
          disabled={loading}
          className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow-md flex items-center justify-center cursor-pointer active:scale-98 disabled:opacity-40"
        >
          {loading ? (
            <>
              <Loader2 className="w-5.5 h-5.5 animate-spin mr-2" />
              Procesando tu pago…
            </>
          ) : (
            `Pagar ${formatCurrency(finalTotal)}`
          )}
        </button>
      </div>
    </main>
  );
}
