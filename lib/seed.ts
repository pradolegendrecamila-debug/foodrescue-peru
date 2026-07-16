export interface User {
  id: string;
  nombre: string;
  email: string;
  password_hash: string;
  avatar_url: string;
  rol: 'consumidor' | 'negocio' | 'admin';
  telefono?: string;
  distrito: string;
  lat: number;
  lng: number;
  codigo_referido: string;
  referido_por?: string;
  email_verificado: boolean;
  foodcoins_saldo: number;
  creado_en: string;
  ultimo_pedido_en?: string;
}

export interface Business {
  id: string;
  user_id: string;
  nombre: string;
  ruc: string;
  categoria: string;
  direccion: string;
  distrito: string;
  lat: number;
  lng: number;
  referencia: string;
  logo_url: string;
  foto_fachada_url: string;
  estado: 'pendiente' | 'aprobado' | 'rechazado' | 'suspendido';
  plan: 'gratis' | 'premium';
  rating_promedio: number;
  total_resenas: number;
  creado_en: string;
}

export interface Pack {
  id: string;
  business_id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  foto_url: string;
  precio_original: number;
  precio_rescate: number;
  descuento_pct: number; // calculated
  stock_inicial: number;
  stock_actual: number;
  recojo_inicio: string; // e.g. "18:30"
  recojo_fin: string; // e.g. "20:00"
  fecha: string; // YYYY-MM-DD
  repetir_diario: boolean;
  estado: 'activo' | 'agotado' | 'vencido' | 'borrador';
  creado_en: string;
}

export interface Order {
  id: string;
  user_id: string;
  pack_id: string;
  business_id: string;
  cantidad: number;
  subtotal: number;
  descuento_cupon: number;
  descuento_foodcoins: number;
  total: number;
  comision_plataforma: number;
  neto_negocio: number;
  cupon_usado?: string;
  foodcoins_usados: number;
  metodo_pago: 'yape' | 'plin' | 'tarjeta' | 'efectivo';
  codigo_recojo: string; // 6 digits
  estado: 'reservado' | 'listo' | 'recogido' | 'cancelado' | 'no_recogido';
  kg_rescatados: number;
  co2_evitado: number;
  creado_en: string;
  recogido_en?: string;
  cancelado_en?: string;
}

export interface Coupon {
  id: string;
  codigo: string;
  tipo: 'bienvenida' | 'referido' | 'campana';
  monto: number;
  user_id?: string;
  vence_en: string;
  usado: boolean;
  minimo_compra: number;
}

export interface FoodCoinTx {
  id: string;
  user_id: string;
  order_id?: string;
  tipo: 'gana' | 'canje' | 'vence';
  motivo: string;
  cantidad: number;
  vence_en: string;
  creado_en: string;
}

export interface Referral {
  id: string;
  invitador_id: string;
  invitado_id: string;
  estado: 'registrado' | 'compro';
  premio_pagado: boolean;
  creado_en: string;
}

export interface Review {
  id: string;
  user_id: string;
  user_nombre: string;
  business_id: string;
  order_id: string;
  estrellas: number;
  comentario: string;
  creado_en: string;
}

export interface Notification {
  id: string;
  user_id: string;
  tipo: string;
  titulo: string;
  cuerpo: string;
  leida: boolean;
  deep_link: string;
  creado_en: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  business_id: string;
}

export interface AnalyticsEvent {
  id: string;
  event: string;
  props: string; // JSON stringified
  timestamp: string;
}

// Generate dynamic local dates for "today"
const getTodayStr = () => new Date().toISOString().split('T')[0];

export const getSeedData = () => {
  const today = getTodayStr();

  // DEMO USERS
  const users: User[] = [
    {
      id: 'usr-andrea',
      nombre: 'Andrea Prado',
      email: 'andrea@demo.pe',
      password_hash: 'demo1234',
      avatar_url: '/img/avatar-default.svg',
      rol: 'consumidor',
      telefono: '948123456',
      distrito: 'Víctor Larco',
      lat: -8.1250,
      lng: -79.0350,
      codigo_referido: 'ANDREA4K2',
      email_verificado: true,
      foodcoins_saldo: 0,
      creado_en: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    },
    {
      id: 'usr-luis',
      nombre: 'Luis Legendre',
      email: 'luis@demo.pe',
      password_hash: 'demo1234',
      avatar_url: '/img/avatar-default.svg',
      rol: 'consumidor',
      telefono: '945987654',
      distrito: 'Trujillo Centro',
      lat: -8.1130,
      lng: -79.0280,
      codigo_referido: 'LUIS987X',
      email_verificado: true,
      foodcoins_saldo: 120, // 120 FoodCoins = S/ 12
      creado_en: new Date(Date.now() - 3600000 * 24 * 40).toISOString(), // 40 days ago
      ultimo_pedido_en: new Date(Date.now() - 3600000 * 24 * 10).toISOString(), // 10 days ago (Active User! RN-11)
    },
    {
      id: 'usr-aroma',
      nombre: 'Café Aroma Responsable',
      email: 'aroma@demo.pe',
      password_hash: 'demo1234',
      avatar_url: '/img/avatar-default.svg',
      rol: 'negocio',
      telefono: '984556677',
      distrito: 'Víctor Larco',
      lat: -8.1206,
      lng: -79.0407,
      codigo_referido: 'AROMA555',
      email_verificado: true,
      foodcoins_saldo: 0,
      creado_en: new Date(Date.now() - 3600000 * 24 * 100).toISOString(),
    },
    {
      id: 'usr-admin',
      nombre: 'Administrador FoodRescue',
      email: 'admin@demo.pe',
      password_hash: 'demo1234',
      avatar_url: '/img/avatar-default.svg',
      rol: 'admin',
      distrito: 'Trujillo Centro',
      lat: -8.1116,
      lng: -79.0288,
      codigo_referido: 'ADMINFR',
      email_verificado: true,
      foodcoins_saldo: 0,
      creado_en: new Date().toISOString(),
    },
    // User of pending business
    {
      id: 'usr-pending',
      nombre: 'Panadería Sabor Criollo',
      email: 'criollo@demo.pe',
      password_hash: 'demo1234',
      avatar_url: '/img/avatar-default.svg',
      rol: 'negocio',
      telefono: '912345678',
      distrito: 'Huanchaco',
      lat: -8.0770,
      lng: -79.1170,
      codigo_referido: 'CRIOLLO1',
      email_verificado: true,
      foodcoins_saldo: 0,
      creado_en: new Date().toISOString(),
    }
  ];

  // 6 APPROVED BUSINESSES + 1 PENDING
  const businesses: Business[] = [
    {
      id: 'biz-cafe-aroma',
      user_id: 'usr-aroma',
      nombre: 'Café Aroma',
      ruc: '20123456789',
      categoria: 'Cafetería',
      direccion: 'Av. Larco 1234',
      distrito: 'Víctor Larco',
      lat: -8.1206,
      lng: -79.0407,
      referencia: 'Frente al Parque Larco',
      logo_url: '/img/neg-cafe-aroma.png',
      foto_fachada_url: '/img/neg-cafe-aroma.png',
      estado: 'aprobado',
      plan: 'premium',
      rating_promedio: 4.8,
      total_resenas: 12,
      creado_en: new Date(Date.now() - 3600000 * 24 * 100).toISOString(),
    },
    {
      id: 'biz-panaderia-san-jose',
      user_id: 'usr-panaderia-dummy',
      nombre: 'Panadería San José',
      ruc: '20234567891',
      categoria: 'Panadería',
      direccion: 'Jr. Pizarro 456',
      distrito: 'Trujillo Centro',
      lat: -8.1120,
      lng: -79.0290,
      referencia: 'A media cuadra de la Plaza de Armas',
      logo_url: '/img/neg-panaderia-san-jose.png',
      foto_fachada_url: '/img/neg-panaderia-san-jose.png',
      estado: 'aprobado',
      plan: 'gratis',
      rating_promedio: 4.6,
      total_resenas: 8,
      creado_en: new Date(Date.now() - 3600000 * 24 * 90).toISOString(),
    },
    {
      id: 'biz-market-express',
      user_id: 'usr-market-dummy',
      nombre: 'Market Express',
      ruc: '20345678912',
      categoria: 'Supermercado',
      direccion: 'Av. España 1010',
      distrito: 'Trujillo Centro',
      lat: -8.1150,
      lng: -79.0250,
      referencia: 'Cerca al C.C. Zona Franca',
      logo_url: '/img/neg-market-express.png',
      foto_fachada_url: '/img/neg-market-express.png',
      estado: 'aprobado',
      plan: 'gratis',
      rating_promedio: 4.3,
      total_resenas: 5,
      creado_en: new Date(Date.now() - 3600000 * 24 * 80).toISOString(),
    },
    {
      id: 'biz-sabor-norteno',
      user_id: 'usr-sabor-dummy',
      nombre: 'Sabor Norteño',
      ruc: '20456789123',
      categoria: 'Menú del día',
      direccion: 'Av. Condorcanqui 1580',
      distrito: 'La Esperanza',
      lat: -8.0790,
      lng: -79.0490,
      referencia: 'Cerca al hospital Jerusalén',
      logo_url: '/img/neg-sabor-norteno.png',
      foto_fachada_url: '/img/neg-sabor-norteno.png',
      estado: 'aprobado',
      plan: 'gratis',
      rating_promedio: 4.5,
      total_resenas: 3,
      creado_en: new Date(Date.now() - 3600000 * 24 * 50).toISOString(),
    },
    {
      id: 'biz-dulce-trujillo',
      user_id: 'usr-dulce-dummy',
      nombre: 'Dulce Trujillo',
      ruc: '20567891234',
      categoria: 'Postres',
      direccion: 'Calle Los Cedros 340',
      distrito: 'Víctor Larco',
      lat: -8.1290,
      lng: -79.0370,
      referencia: 'Espalda del Colegio San José Obrero',
      logo_url: '/img/neg-dulce-trujillo.png',
      foto_fachada_url: '/img/neg-dulce-trujillo.png',
      estado: 'aprobado',
      plan: 'premium',
      rating_promedio: 4.7,
      total_resenas: 2,
      creado_en: new Date(Date.now() - 3600000 * 24 * 40).toISOString(),
    },
    {
      id: 'biz-frutas-vida',
      user_id: 'usr-frutas-dummy',
      nombre: 'Frutas y Vida',
      ruc: '20678912345',
      categoria: 'Frutas',
      direccion: 'Av. Sánchez Carrión 720',
      distrito: 'El Porvenir',
      lat: -8.0830,
      lng: -79.0150,
      referencia: 'Paradero 4',
      logo_url: '/img/neg-frutas-vida.png',
      foto_fachada_url: '/img/neg-frutas-vida.png',
      estado: 'aprobado',
      plan: 'gratis',
      rating_promedio: 4.2,
      total_resenas: 0,
      creado_en: new Date(Date.now() - 3600000 * 24 * 30).toISOString(),
    },
    // PENDING BUSINESS FOR DEMO ADMIN (RN-12 / §11)
    {
      id: 'biz-sabor-criollo',
      user_id: 'usr-pending',
      nombre: 'Sabor Criollo',
      ruc: '20999888777',
      categoria: 'Menú del día',
      direccion: 'Av. Larco 2200',
      distrito: 'Huanchaco',
      lat: -8.0770,
      lng: -79.1170,
      referencia: 'Frente al muelle',
      logo_url: '/img/neg-sabor-norteno.png',
      foto_fachada_url: '/img/neg-sabor-norteno.png',
      estado: 'pendiente',
      plan: 'gratis',
      rating_promedio: 0,
      total_resenas: 0,
      creado_en: new Date().toISOString(),
    }
  ];

  // 12 ACTIVE PACKS
  const packs: Pack[] = [
    // Café Aroma
    {
      id: 'pack-aroma-1',
      business_id: 'biz-cafe-aroma',
      nombre: 'Pack Cafetería Delicias',
      descripcion: 'Bolsa sorpresa que puede contener croissants horneados, brownies de fudge de chocolate y porciones de keke del día.',
      categoria: 'Cafetería',
      foto_url: '/img/pack-cafeteria.webp',
      precio_original: 25.00,
      precio_rescate: 10.00, // 60% discount
      descuento_pct: 60,
      stock_inicial: 5,
      stock_actual: 3,
      recojo_inicio: '18:30',
      recojo_fin: '20:00',
      fecha: today,
      repetir_diario: true,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    {
      id: 'pack-aroma-2',
      business_id: 'biz-cafe-aroma',
      nombre: 'Pack Desayuno Sorpresa',
      descripcion: 'Empanadas de carne o pollo acompañadas de muffins de arándanos y jugos naturales.',
      categoria: 'Cafetería',
      foto_url: '/img/pack-sorpresa.webp',
      precio_original: 30.00,
      precio_rescate: 12.00, // 60% discount
      descuento_pct: 60,
      stock_inicial: 4,
      stock_actual: 1, // Orange Alert! (stock <= 2)
      recojo_inicio: '17:00',
      recojo_fin: '18:45',
      fecha: today,
      repetir_diario: true,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    // Panadería San José
    {
      id: 'pack-sanjose-1',
      business_id: 'biz-panaderia-san-jose',
      nombre: 'Pack Panes del Día',
      descripcion: 'Bolsa kraft variada con panes franceses crujientes, panes ciabatta y baguettes recién horneados.',
      categoria: 'Panadería',
      foto_url: '/img/pack-panaderia.webp',
      precio_original: 15.00,
      precio_rescate: 6.00, // 60% discount
      descuento_pct: 60,
      stock_inicial: 8,
      stock_actual: 8,
      recojo_inicio: '19:00',
      recojo_fin: '21:00',
      fecha: today,
      repetir_diario: true,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    {
      id: 'pack-sanjose-2',
      business_id: 'biz-panaderia-san-jose',
      nombre: 'Dulces de Antaño',
      descripcion: 'Pasteles y bollos dulces tradicionales trujillanos listos para disfrutar con la familia.',
      categoria: 'Panadería',
      foto_url: '/img/pack-pasteleria.webp',
      precio_original: 22.00,
      precio_rescate: 11.00, // 50% discount
      descuento_pct: 50,
      stock_inicial: 3,
      stock_actual: 0, // Agotado pack!
      recojo_inicio: '19:30',
      recojo_fin: '21:30',
      fecha: today,
      repetir_diario: true,
      estado: 'agotado',
      creado_en: new Date().toISOString(),
    },
    // Market Express
    {
      id: 'pack-market-1',
      business_id: 'biz-market-express',
      nombre: 'Pack Lácteos & Fiambres',
      descripcion: 'Yogurt frutado, quesos frescos andinos y jamón del país próximos a vencer pero en excelente estado.',
      categoria: 'Supermercado',
      foto_url: '/img/pack-supermercado.webp',
      precio_original: 35.00,
      precio_rescate: 14.00, // 60% discount
      descuento_pct: 60,
      stock_inicial: 3,
      stock_actual: 2, // Orange Alert! (stock <= 2)
      recojo_inicio: '17:30',
      recojo_fin: '19:30',
      fecha: today,
      repetir_diario: true,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    {
      id: 'pack-market-2',
      business_id: 'biz-market-express',
      nombre: 'Pack Despensa Básica',
      descripcion: 'Pan de molde integral, cereales andinos y conservas seleccionadas.',
      categoria: 'Supermercado',
      foto_url: '/img/pack-sorpresa.webp',
      precio_original: 28.00,
      precio_rescate: 15.00, // 46% discount
      descuento_pct: 46,
      stock_inicial: 6,
      stock_actual: 6,
      recojo_inicio: '18:00',
      recojo_fin: '20:30',
      fecha: today,
      repetir_diario: true,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    // Sabor Norteño
    {
      id: 'pack-norteno-1',
      business_id: 'biz-sabor-norteno',
      nombre: 'Almuerzo Criollo Rescate',
      descripcion: 'Exquisitos platos del día como Seco de Cabrito o Lomo Saltado en porciones generosas listas para llevar.',
      categoria: 'Menú del día',
      foto_url: '/img/pack-menu.webp',
      precio_original: 24.00,
      precio_rescate: 12.00, // 50% discount
      descuento_pct: 50,
      stock_inicial: 6,
      stock_actual: 4,
      recojo_inicio: '17:00',
      recojo_fin: '19:00',
      fecha: today,
      repetir_diario: false,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    {
      id: 'pack-norteno-2',
      business_id: 'biz-sabor-norteno',
      nombre: 'Entradas & Criollos',
      descripcion: 'Porciones de papa a la huancaína, causa rellena trujillana o tamalitos norteños.',
      categoria: 'Menú del día',
      foto_url: '/img/pack-sorpresa.webp',
      precio_original: 16.00,
      precio_rescate: 8.00, // 50% discount
      descuento_pct: 50,
      stock_inicial: 5,
      stock_actual: 5,
      recojo_inicio: '17:30',
      recojo_fin: '19:30',
      fecha: today,
      repetir_diario: false,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    // Dulce Trujillo
    {
      id: 'pack-dulce-1',
      business_id: 'biz-dulce-trujillo',
      nombre: 'Pack Antojo de Torta',
      descripcion: 'Porciones del día de torta de chocolate húmeda, pie de limón o tres leches de la casa.',
      categoria: 'Postres',
      foto_url: '/img/pack-pasteleria.webp',
      precio_original: 26.00,
      precio_rescate: 11.00, // 58% discount
      descuento_pct: 58,
      stock_inicial: 3,
      stock_actual: 3,
      recojo_inicio: '18:00',
      recojo_fin: '20:00',
      fecha: today,
      repetir_diario: true,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    {
      id: 'pack-dulce-2',
      business_id: 'biz-dulce-trujillo',
      nombre: 'Dulces Bocaditos',
      descripcion: 'Caja con alfajores de manjarblanco, trufas de chocolate y muffins.',
      categoria: 'Postres',
      foto_url: '/img/pack-sorpresa.webp',
      precio_original: 20.00,
      precio_rescate: 9.00, // 55% discount
      descuento_pct: 55,
      stock_inicial: 4,
      stock_actual: 4,
      recojo_inicio: '19:00',
      recojo_fin: '21:00',
      fecha: today,
      repetir_diario: true,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    // Frutas y Vida
    {
      id: 'pack-frutas-1',
      business_id: 'biz-frutas-vida',
      nombre: 'Bolsa Frutas Maduras',
      descripcion: 'Mangos jugosos, papayas, piñas y plátanos de seda maduros listos para preparar deliciosos jugos en casa.',
      categoria: 'Frutas',
      foto_url: '/img/pack-jugueria.webp',
      precio_original: 18.00,
      precio_rescate: 7.00, // 61% discount
      descuento_pct: 61,
      stock_inicial: 6,
      stock_actual: 6,
      recojo_inicio: '17:00',
      recojo_fin: '19:00',
      fecha: today,
      repetir_diario: true,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    },
    {
      id: 'pack-frutas-2',
      business_id: 'biz-frutas-vida',
      nombre: 'Pack Jugos Saludables',
      descripcion: 'Bolsa con frutas variadas y jugos embotellados naturales listos para consumir.',
      categoria: 'Frutas',
      foto_url: '/img/pack-sorpresa.webp',
      precio_original: 14.00,
      precio_rescate: 6.00, // 57% discount
      descuento_pct: 57,
      stock_inicial: 5,
      stock_actual: 5,
      recojo_inicio: '17:30',
      recojo_fin: '19:30',
      fecha: today,
      repetir_diario: true,
      estado: 'activo',
      creado_en: new Date().toISOString(),
    }
  ];

  // 30 REVIEWS (SECTORIZED RATING OUTSTANDING)
  const reviews: Review[] = [
    {
      id: 'rev-1',
      user_id: 'usr-luis',
      user_nombre: 'Luis L.',
      business_id: 'biz-cafe-aroma',
      order_id: 'ord-past-1',
      estrellas: 5,
      comentario: '¡Excelente atención y los postres estaban riquísimos y súper frescos!',
      creado_en: new Date(Date.now() - 3600000 * 24 * 10).toISOString(),
    },
    {
      id: 'rev-2',
      user_id: 'usr-luis',
      user_nombre: 'Luis L.',
      business_id: 'biz-panaderia-san-jose',
      order_id: 'ord-past-2',
      estrellas: 4,
      comentario: 'Buena cantidad de pan por el precio. Volveré definitivamente.',
      creado_en: new Date(Date.now() - 3600000 * 24 * 15).toISOString(),
    },
    {
      id: 'rev-3',
      user_id: 'usr-luis',
      user_nombre: 'Luis L.',
      business_id: 'biz-market-express',
      order_id: 'ord-past-3',
      estrellas: 4,
      comentario: 'Los quesos y yogurt estaban en perfecto estado, súper recomendado.',
      creado_en: new Date(Date.now() - 3600000 * 24 * 20).toISOString(),
    }
  ];

  // Populate remaining mock reviews dynamically to hit 30 total
  const names = ['Carlos M.', 'Maria F.', 'Diego R.', 'Ana P.', 'Gaston A.', 'Sandra T.', 'Renzo K.'];
  const comments = [
    'Súper rápido y muy barato. Todo rico.',
    'Gran iniciativa para reducir el desperdicio. ¡Apoyemos!',
    'Excelente relación calidad-precio. Las empanadas estaban calientes.',
    'Me tocó una bolsa con panes variados y keke. Muy bueno.',
    'Todo perfecto. Recojo sin problemas.',
    'Rico, higiénico y sobre todo un gran ahorro.',
    'Un golazo esta aplicación. Trujillo lo necesitaba.',
  ];

  for (let i = 4; i <= 30; i++) {
    const bizId = businesses[i % 6].id;
    const name = names[i % names.length];
    const comm = comments[i % comments.length];
    const rating = Math.floor(Math.random() * 2) + 4; // 4 or 5 stars

    reviews.push({
      id: `rev-${i}`,
      user_id: `usr-dummy-${i}`,
      user_nombre: name,
      business_id: bizId,
      order_id: `ord-past-${i}`,
      estrellas: rating,
      comentario: comm,
      creado_en: new Date(Date.now() - 3600000 * 24 * (i + 1)).toISOString(),
    });
  }

  // 1 WELCOME COUPON FOR ANDREA AND OTHER GENERAL DUMMY COUPONS
  // Andrea: BIENVENIDO15 (S/ 15, expires in 72h)
  const coupons: Coupon[] = [
    {
      id: 'coup-welcome-andrea',
      codigo: 'BIENVENIDO15',
      tipo: 'bienvenida',
      monto: 15.00,
      user_id: 'usr-andrea',
      vence_en: new Date(Date.now() + 3600000 * 72).toISOString(), // 72 hours from now
      usado: false,
      minimo_compra: 15.00,
    },
    {
      id: 'coup-welcome-luis',
      codigo: 'BIENVENIDO15',
      tipo: 'bienvenida',
      monto: 15.00,
      user_id: 'usr-luis',
      vence_en: new Date(Date.now() - 3600000).toISOString(), // Expired welcome coupon
      usado: true,
      minimo_compra: 15.00,
    }
  ];

  // Referral transactions / histories for Luis (14 orders, 120 FoodCoins, 3 referrals)
  const referrals: Referral[] = [
    {
      id: 'ref-1',
      invitador_id: 'usr-luis',
      invitado_id: 'usr-ref-dummy-1',
      estado: 'compro',
      premio_pagado: true,
      creado_en: new Date(Date.now() - 3600000 * 24 * 30).toISOString(),
    },
    {
      id: 'ref-2',
      invitador_id: 'usr-luis',
      invitado_id: 'usr-ref-dummy-2',
      estado: 'compro',
      premio_pagado: true,
      creado_en: new Date(Date.now() - 3600000 * 24 * 20).toISOString(),
    },
    {
      id: 'ref-3',
      invitador_id: 'usr-luis',
      invitado_id: 'usr-ref-dummy-3',
      estado: 'compro',
      premio_pagado: true,
      creado_en: new Date(Date.now() - 3600000 * 24 * 10).toISOString(),
    }
  ];

  // FoodCoins history for Luis
  const foodCoinTxs: FoodCoinTx[] = [
    {
      id: 'fc-1',
      user_id: 'usr-luis',
      tipo: 'gana',
      motivo: 'Compra completada en Café Aroma',
      cantidad: 50,
      vence_en: new Date(Date.now() + 3600000 * 24 * 60).toISOString(),
      creado_en: new Date(Date.now() - 3600000 * 24 * 10).toISOString(),
    },
    {
      id: 'fc-2',
      user_id: 'usr-luis',
      tipo: 'gana',
      motivo: 'Invitado completó primera compra',
      cantidad: 100, // S/ 10
      vence_en: new Date(Date.now() + 3600000 * 24 * 80).toISOString(),
      creado_en: new Date(Date.now() - 3600000 * 24 * 10).toISOString(),
    },
    {
      id: 'fc-3',
      user_id: 'usr-luis',
      tipo: 'canje',
      motivo: 'Descuento en compra',
      cantidad: -30,
      vence_en: '',
      creado_en: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    }
  ];

  // 14 Past orders for Luis to reflect stats
  // Every completed pack rescue yields 1.2 kg rescued and 2.5 kg CO2 avoided
  const orders: Order[] = [];
  for (let i = 1; i <= 14; i++) {
    const biz = businesses[i % 6];
    orders.push({
      id: `ord-luis-${i}`,
      user_id: 'usr-luis',
      pack_id: `pack-${biz.id.substring(4)}-1`,
      business_id: biz.id,
      cantidad: 1,
      subtotal: 20.00,
      descuento_cupon: 0,
      descuento_foodcoins: 0,
      total: 10.00,
      comision_plataforma: 2.00,
      neto_negocio: 8.00,
      foodcoins_usados: 0,
      metodo_pago: 'yape',
      codigo_recojo: `10020${i}`,
      estado: 'recogido',
      kg_rescatados: 1.2,
      co2_evitado: 2.5,
      creado_en: new Date(Date.now() - 3600000 * 24 * (i * 2)).toISOString(),
      recogido_en: new Date(Date.now() - 3600000 * 24 * (i * 2) + 3600000).toISOString(),
    });
  }

  // Pre-seed some notifications for Luis
  const notifications: Notification[] = [
    {
      id: 'not-1',
      user_id: 'usr-luis',
      tipo: 'pack_new',
      titulo: 'Nuevo pack cerca 🥖',
      cuerpo: 'Panadería San José publicó 4 bolsas a S/ 6. Recojo 7:00 – 9:00 p. m.',
      leida: false,
      deep_link: '/inicio',
      creado_en: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'not-2',
      user_id: 'usr-luis',
      tipo: 'referral_converted',
      titulo: 'Ganaste S/ 10 🎉',
      cuerpo: 'Luis hizo su primera compra con tu código.',
      leida: true,
      deep_link: '/referidos',
      creado_en: new Date(Date.now() - 3600000 * 24).toISOString(),
    }
  ];

  return {
    users,
    businesses,
    packs,
    orders,
    coupons,
    foodCoinTxs,
    referrals,
    reviews,
    notifications,
    favorites: [] as Favorite[],
    analyticsEvents: [] as AnalyticsEvent[],
  };
};
