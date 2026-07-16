import { Pack } from './db';

// RN-01: El precio del pack siempre muestra el precio original tachado y el precio rescate. El descuento nunca es menor a 40 % ni mayor a 70 %.
export const calculateDiscountPct = (original: number, rescue: number): number => {
  if (original <= 0) return 0;
  return Math.round(((original - rescue) / original) * 100);
};

export const isValidDiscount = (original: number, rescue: number): boolean => {
  const pct = calculateDiscountPct(original, rescue);
  return pct >= 40 && pct <= 70;
};

// RN-02: Cupón de bienvenida: todo usuario nuevo recibe BIENVENIDO15 = S/ 15 de descuento en su primera compra. Vence a las 72 horas del registro. Solo aplica a pedidos de S/ 15 o más.
export const validateWelcomeCoupon = (
  userCreatedAt: string, 
  orderCount: number, 
  subtotal: number
): { valid: boolean; error?: string } => {
  if (orderCount > 0) {
    return { valid: false, error: 'El cupón es válido solo para tu primera compra.' };
  }
  
  const createdTime = new Date(userCreatedAt).getTime();
  const timeElapsed = Date.now() - createdTime;
  const seventyTwoHours = 72 * 60 * 60 * 1000;
  
  if (timeElapsed > seventyTwoHours) {
    return { valid: false, error: 'El cupón de bienvenida ya expiró (vence a las 72 horas del registro).' };
  }
  
  if (subtotal < 15.00) {
    return { valid: false, error: 'El cupón solo aplica a pedidos de S/ 15.00 o más.' };
  }
  
  return { valid: true };
};

// RN-03: FoodCoins: cada compra completada otorga FoodCoins equivalentes al 10 % del valor pagado (1 FoodCoin = S/ 0.10). Se pueden canjear desde 50 FoodCoins. Vencen a los 90 días.
export const calculateFoodCoinsGained = (totalPaid: number): number => {
  // 10% of total paid. E.g. S/ 10 paid -> 10 FoodCoins.
  // 1 FoodCoin = S/ 0.10, so 10 FoodCoins = S/ 1.00.
  // Let's round to nearest integer.
  return Math.round(totalPaid); // S/ 10 paid -> S/ 1.00 value -> 10 FoodCoins.
};

export const foodCoinsToSoles = (coins: number): number => {
  return coins * 0.10;
};

export const solesToFoodCoins = (soles: number): number => {
  return Math.round(soles / 0.10);
};

// RN-05: Comisión de la plataforma: 20 % del valor de cada pack vendido. El negocio recibe el 80 %.
export const calculateCommission = (total: number) => {
  const platform = Math.round(total * 0.20 * 100) / 100;
  const business = Math.round(total * 0.80 * 100) / 100;
  return { platform, business };
};

// RN-06: Un pack tiene stock limitado y ventana de recojo (ej. 7:00 p. m. – 9:00 p. m.). Al agotarse el stock o pasar la hora, el pack desaparece del listado.
export const isPackActive = (pack: Pack): boolean => {
  if (pack.stock_actual <= 0) return false;
  if (pack.estado !== 'activo') return false;

  // Check pickup window (format "HH:MM", e.g. "19:00")
  const [finHours, finMinutes] = pack.recojo_fin.split(':').map(Number);
  const now = new Date();
  
  // Create Date object for window end today
  const packEndToday = new Date();
  packEndToday.setHours(finHours, finMinutes, 0, 0);

  // If the current time is past the window end, the pack is inactive
  if (now.getTime() > packEndToday.getTime()) {
    return false;
  }

  return true;
};

// RN-08: Cancelación: el usuario puede cancelar y recibir reembolso hasta 2 horas antes del inicio de la ventana de recojo. Después, no hay reembolso.
export const canCancelOrder = (recojoInicio: string, fecha: string): boolean => {
  // recojoInicio format "HH:MM", e.g., "17:00"
  // fecha format "YYYY-MM-DD"
  const [hours, minutes] = recojoInicio.split(':').map(Number);
  
  const pickupStart = new Date(fecha);
  // Set date to YYYY-MM-DD and hours/minutes
  pickupStart.setHours(hours, minutes, 0, 0);

  const twoHoursInMs = 2 * 60 * 60 * 1000;
  const now = Date.now();

  return pickupStart.getTime() - now >= twoHoursInMs;
};

// RN-09: Impacto: cada pack recogido equivale a 1.2 kg de alimentos rescatados y 2.5 kg de CO₂ evitados.
export const IMPACT_KG_PER_PACK = 1.2;
export const IMPACT_CO2_PER_PACK = 2.5;

// Helper to calculate distance between two coordinates in km (Haversine formula)
export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return Math.round(d * 10) / 10;
};

const deg2rad = (deg: number): number => {
  return deg * (Math.PI / 180);
};

// Formatter for currency S/
export const formatCurrency = (amount: number): string => {
  return `S/ ${amount.toFixed(2)}`;
};

// Formatter for 12h time (e.g. "6:30 p. m.")
export const format12hTime = (time24: string): string => {
  if (!time24) return '';
  const [hoursStr, minutesStr] = time24.split(':');
  let hours = parseInt(hoursStr);
  const minutes = parseInt(minutesStr);
  const ampm = hours >= 12 ? 'p. m.' : 'a. m.';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const minutesFormatted = minutes < 10 ? '0' + minutes : minutes;
  return `${hours}:${minutesFormatted} ${ampm}`;
};

// Luhn algorithm for credit card validation
export const validateLuhn = (cardNumber: string): boolean => {
  const cleanNumber = cardNumber.replace(/\s+/g, '');
  if (!/^\d{16}$/.test(cleanNumber)) return false;

  let sum = 0;
  let shouldDouble = false;
  
  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber.charAt(i));

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
};
