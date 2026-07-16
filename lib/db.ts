import { getSeedData, User, Business, Pack, Order, Coupon, FoodCoinTx, Referral, Review, Notification, Favorite, AnalyticsEvent } from './seed';

const IS_CLIENT = typeof window !== 'undefined';

const getStorageItem = <T>(key: string, defaultValue: T): T => {
  if (!IS_CLIENT) return defaultValue;
  const item = localStorage.getItem(key);
  if (!item) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(item);
  } catch (e) {
    console.error('Error parsing localStorage key:', key, e);
    return defaultValue;
  }
};

const setStorageItem = <T>(key: string, value: T): void => {
  if (!IS_CLIENT) return;
  localStorage.setItem(key, JSON.stringify(value));
};

// Initialize DB with seed data if empty
export const initializeDB = () => {
  if (!IS_CLIENT) return;
  if (!localStorage.getItem('fr_users')) {
    const seed = getSeedData();
    localStorage.setItem('fr_users', JSON.stringify(seed.users));
    localStorage.setItem('fr_businesses', JSON.stringify(seed.businesses));
    localStorage.setItem('fr_packs', JSON.stringify(seed.packs));
    localStorage.setItem('fr_orders', JSON.stringify(seed.orders));
    localStorage.setItem('fr_coupons', JSON.stringify(seed.coupons));
    localStorage.setItem('fr_foodcoins', JSON.stringify(seed.foodCoinTxs));
    localStorage.setItem('fr_referrals', JSON.stringify(seed.referrals));
    localStorage.setItem('fr_reviews', JSON.stringify(seed.reviews));
    localStorage.setItem('fr_notifications', JSON.stringify(seed.notifications));
    localStorage.setItem('fr_favorites', JSON.stringify(seed.favorites));
    localStorage.setItem('fr_analytics', JSON.stringify(seed.analyticsEvents));
    console.log('FoodRescue DB seeded successfully in LocalStorage!');
  }
};

// Re-export interface types
export type { User, Business, Pack, Order, Coupon, FoodCoinTx, Referral, Review, Notification, Favorite, AnalyticsEvent };

// Getters and Setters
export const db = {
  users: {
    getAll: (): User[] => getStorageItem('fr_users', []),
    get: (id: string): User | undefined => db.users.getAll().find(u => u.id === id),
    getByEmail: (email: string): User | undefined => 
      db.users.getAll().find(u => u.email.toLowerCase() === email.toLowerCase()),
    getByReferralCode: (code: string): User | undefined => 
      db.users.getAll().find(u => u.codigo_referido.toUpperCase() === code.toUpperCase()),
    create: (user: User): User => {
      const list = db.users.getAll();
      list.push(user);
      setStorageItem('fr_users', list);
      return user;
    },
    update: (id: string, updates: Partial<User>): User => {
      const list = db.users.getAll();
      const index = list.findIndex(u => u.id === id);
      if (index === -1) throw new Error('User not found');
      list[index] = { ...list[index], ...updates };
      setStorageItem('fr_users', list);
      return list[index];
    }
  },

  businesses: {
    getAll: (): Business[] => getStorageItem('fr_businesses', []),
    get: (id: string): Business | undefined => db.businesses.getAll().find(b => b.id === id),
    getByUserId: (userId: string): Business | undefined => 
      db.businesses.getAll().find(b => b.user_id === userId),
    create: (biz: Business): Business => {
      const list = db.businesses.getAll();
      list.push(biz);
      setStorageItem('fr_businesses', list);
      return biz;
    },
    update: (id: string, updates: Partial<Business>): Business => {
      const list = db.businesses.getAll();
      const index = list.findIndex(b => b.id === id);
      if (index === -1) throw new Error('Business not found');
      list[index] = { ...list[index], ...updates };
      setStorageItem('fr_businesses', list);
      return list[index];
    }
  },

  packs: {
    getAll: (): Pack[] => getStorageItem('fr_packs', []),
    get: (id: string): Pack | undefined => db.packs.getAll().find(p => p.id === id),
    getForBusiness: (businessId: string): Pack[] => 
      db.packs.getAll().filter(p => p.business_id === businessId),
    create: (pack: Pack): Pack => {
      const list = db.packs.getAll();
      list.push(pack);
      setStorageItem('fr_packs', list);
      return pack;
    },
    update: (id: string, updates: Partial<Pack>): Pack => {
      const list = db.packs.getAll();
      const index = list.findIndex(p => p.id === id);
      if (index === -1) throw new Error('Pack not found');
      list[index] = { ...list[index], ...updates };
      setStorageItem('fr_packs', list);
      return list[index];
    }
  },

  orders: {
    getAll: (): Order[] => getStorageItem('fr_orders', []),
    get: (id: string): Order | undefined => db.orders.getAll().find(o => o.id === id),
    getByUser: (userId: string): Order[] => 
      db.orders.getAll().filter(o => o.user_id === userId),
    getByBusiness: (businessId: string): Order[] => 
      db.orders.getAll().filter(o => o.business_id === businessId),
    getByPickupCode: (code: string): Order | undefined => 
      db.orders.getAll().find(o => o.codigo_recojo === code),
    create: (order: Order): Order => {
      const list = db.orders.getAll();
      list.push(order);
      setStorageItem('fr_orders', list);
      return order;
    },
    update: (id: string, updates: Partial<Order>): Order => {
      const list = db.orders.getAll();
      const index = list.findIndex(o => o.id === id);
      if (index === -1) throw new Error('Order not found');
      list[index] = { ...list[index], ...updates };
      setStorageItem('fr_orders', list);
      return list[index];
    }
  },

  coupons: {
    getAll: (): Coupon[] => getStorageItem('fr_coupons', []),
    get: (id: string): Coupon | undefined => db.coupons.getAll().find(c => c.id === id),
    getByCode: (code: string): Coupon | undefined => 
      db.coupons.getAll().find(c => c.codigo.toUpperCase() === code.toUpperCase() && !c.usado),
    create: (coupon: Coupon): Coupon => {
      const list = db.coupons.getAll();
      list.push(coupon);
      setStorageItem('fr_coupons', list);
      return coupon;
    },
    update: (id: string, updates: Partial<Coupon>): Coupon => {
      const list = db.coupons.getAll();
      const index = list.findIndex(c => c.id === id);
      if (index === -1) throw new Error('Coupon not found');
      list[index] = { ...list[index], ...updates };
      setStorageItem('fr_coupons', list);
      return list[index];
    }
  },

  foodcoins: {
    getAll: (): FoodCoinTx[] => getStorageItem('fr_foodcoins', []),
    getByUser: (userId: string): FoodCoinTx[] => 
      db.foodcoins.getAll().filter(tx => tx.user_id === userId),
    create: (tx: FoodCoinTx): FoodCoinTx => {
      const list = db.foodcoins.getAll();
      list.push(tx);
      setStorageItem('fr_foodcoins', list);
      return tx;
    }
  },

  referrals: {
    getAll: (): Referral[] => getStorageItem('fr_referrals', []),
    getByInvitador: (invitadorId: string): Referral[] => 
      db.referrals.getAll().filter(r => r.invitador_id === invitadorId),
    getByInvitado: (invitadoId: string): Referral | undefined => 
      db.referrals.getAll().find(r => r.invitado_id === invitadoId),
    create: (ref: Referral): Referral => {
      const list = db.referrals.getAll();
      list.push(ref);
      setStorageItem('fr_referrals', list);
      return ref;
    },
    update: (id: string, updates: Partial<Referral>): Referral => {
      const list = db.referrals.getAll();
      const index = list.findIndex(r => r.id === id);
      if (index === -1) throw new Error('Referral not found');
      list[index] = { ...list[index], ...updates };
      setStorageItem('fr_referrals', list);
      return list[index];
    }
  },

  reviews: {
    getAll: (): Review[] => getStorageItem('fr_reviews', []),
    getForBusiness: (businessId: string): Review[] => 
      db.reviews.getAll().filter(r => r.business_id === businessId),
    create: (rev: Review): Review => {
      const list = db.reviews.getAll();
      list.push(rev);
      setStorageItem('fr_reviews', list);
      return rev;
    }
  },

  notifications: {
    getAll: (): Notification[] => getStorageItem('fr_notifications', []),
    getByUser: (userId: string): Notification[] => 
      db.notifications.getAll().filter(n => n.user_id === userId),
    create: (n: Notification): Notification => {
      const list = db.notifications.getAll();
      list.push(n);
      setStorageItem('fr_notifications', list);
      return n;
    },
    update: (id: string, updates: Partial<Notification>): Notification => {
      const list = db.notifications.getAll();
      const index = list.findIndex(n => n.id === id);
      if (index === -1) throw new Error('Notification not found');
      list[index] = { ...list[index], ...updates };
      setStorageItem('fr_notifications', list);
      return list[index];
    }
  },

  favorites: {
    getAll: (): Favorite[] => getStorageItem('fr_favorites', []),
    getByUser: (userId: string): Favorite[] => 
      db.favorites.getAll().filter(f => f.user_id === userId),
    create: (fav: Favorite): Favorite => {
      const list = db.favorites.getAll();
      list.push(fav);
      setStorageItem('fr_favorites', list);
      return fav;
    },
    delete: (userId: string, businessId: string): void => {
      const list = db.favorites.getAll();
      const filtered = list.filter(f => !(f.user_id === userId && f.business_id === businessId));
      setStorageItem('fr_favorites', filtered);
    }
  },

  analytics: {
    getAll: (): AnalyticsEvent[] => getStorageItem('fr_analytics', []),
    create: (evt: AnalyticsEvent): AnalyticsEvent => {
      const list = db.analytics.getAll();
      list.push(evt);
      setStorageItem('fr_analytics', list);
      return evt;
    }
  }
};
