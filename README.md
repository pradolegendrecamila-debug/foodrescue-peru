# FoodRescue Perú 🇵🇪🌾

FoodRescue Perú es una aplicación mobile-first (diseñada y optimizada para iPhone 14 / 390×844px) construida para reducir el desperdicio de comida en la ciudad de Trujillo. Permite conectar a consumidores con negocios de comida (panaderías, cafeterías, juguerías) que venden sus excedentes del día con descuentos de entre el 40 % y 70 %.

---

## 🛠️ Stack Tecnológico

1. **Framework Principal**: Next.js 15 (App Router) + TypeScript + React 19.
2. **Estilos**: Vanilla CSS con variables personalizadas (sistema de diseño en `app/globals.css`).
3. **Base de Datos**: Simulación client-side en `localStorage` (`lib/db.ts` y `lib/seed.ts`), lo que permite que el proyecto sea 100 % interactivo y funcional sin dependencias de base de datos externas.
4. **Gestión de Estado**: Zustand (`lib/store.ts`) para sincronización del carrito, localización del usuario y datos de sesión.
5. **Animaciones**: Custom CSS animations (sello cayendo, micro-interacciones al hacer hover y clic).
6. **Librerías Clave**:
   - `qrcode.react` para la generación del ticket troquelado PWA.
   - `recharts` para los gráficos de impacto y KPIs en el panel B2C y B2B.
   - `lucide-react` para la iconografía.

---

## 🔑 Credenciales de Acceso Demo

Para probar todos los flujos de extremo a extremo, puedes iniciar sesión con las siguientes cuentas de prueba (contraseña común: `demo1234`):

| Rol / Tipo de Cuenta | Correo de Acceso | Descripción |
| :--- | :--- | :--- |
| **Consumidora Nueva** | `andrea@demo.pe` | Cuenta nueva sin compras, ideal para probar onboarding, permisos, y cupones de bienvenida de S/ 15. |
| **Consumidor Recurrente** | `luis@demo.pe` | Cuenta con historial de 14 pedidos ya completados. Permite probar métricas de impacto acumulado y insignias desbloqueadas. |
| **Negocio (Café Aroma)** | `aroma@demo.pe` | Cuenta de negocio para gestionar packs de Café Aroma, publicar excedentes, ver dashboard de ingresos y validar códigos QR. |
| **Administrador** | `admin@demo.pe` | Cuenta de administrador de plataforma para aprobar/rechazar locales y analizar el embudo de conversión AAARRR. |

---

## 🧭 Flujos del Sistema

### 1. Flujo del Consumidor (B2C)
- **Splash & Onboarding**: Explicación de la aplicación en 3 pasos con asistente para activar ubicación.
- **Inicio/Feed**: Carrusel "Se acaban pronto", toggles para cambiar a Mapa Interactivo, banners de cupones y listado de packs sorpresa.
- **Buscador Avanzado**: Filtros de categorías, distancias (hasta 5km), precio máximo y orden por stock/proximidad.
- **Ficha del Pack**: Información detallada de la tienda, opiniones de otros usuarios, horario de recojo y mapa de ubicación.
- **Checkout**: Aplicación de cupones de bienvenida y FoodCoins. Pasarela simuladora de pagos con validación por Algoritmo de Luhn.
- **Confirmación**: Generación de ticket troquelado con código QR para el local.
- **Impacto & Recompensas**: Panel de estadísticas en kg de comida salvados, CO₂ evitado e historial de transacciones de FoodCoins.

### 2. Flujo del Negocio (B2B)
- **Registro**: Formulario interactivo de 4 pasos (nombre, RUC, geolocalización, subida de foto de fachada y firma de términos).
- **Dashboard**: Panel financiero con KPIs del negocio (packs vendidos, ingresos netos al 80 %, kg salvados) y gráfico lineal de ventas.
- **Gestión de Packs**: CRUD de packs sorpresa con limitador automático de descuentos (obligatorio entre 40 % y 70 % según regla de negocio).
- **Validador QR**: Lector integrado y formulario de código de 6 dígitos para marcar los pedidos como entregados.

### 3. Flujo del Administrador
- **Aprobaciones**: Panel de auditoría de nuevos locales que permite aprobar o rechazar solicitudes de negocios trujillanos.
- **Analítica AAARRR**: Gráfico de embudo de conversión de usuarios (Conciencia → Adquisición → Activación → Aha Moment → Retención → Ingresos) y visualización de NSM (North Star Metric).

---

## 🚀 Ejecutar en Local

### 1. Clonar el proyecto y entrar al directorio
```bash
cd GROW
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Correr en modo desarrollo
```bash
npm run dev
```
Abre [http://localhost:3000](http://localhost:3000) en tu navegador e inspecciona con vista móvil (preferiblemente 390x844px) para una experiencia óptima.

### 4. Compilar para producción (Build)
```bash
npm run build
```
La aplicación compilará de forma optimizada sin errores ni advertencias de tipo.
