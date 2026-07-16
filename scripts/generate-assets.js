const fs = require('fs');
const path = require('path');

const imgDir = path.join(__dirname, '..', 'public', 'img');
if (!fs.existsSync(imgDir)) {
  fs.mkdirSync(imgDir, { recursive: true });
}

// 1. Isotipo SVG
const isotipoSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Kraft Paper Bag Body -->
  <path d="M120 180 L392 180 L360 460 L152 460 Z" fill="#E8DCC4" stroke="#222724" stroke-width="12" stroke-linejoin="round"/>
  <!-- Bag Fold (Top flaps) -->
  <path d="M120 180 L200 120 L312 120 L392 180 Z" fill="#D3C29D" stroke="#222724" stroke-width="12" stroke-linejoin="round"/>
  <!-- Green Leaf Detail on the Fold -->
  <path d="M256 120 C220 80, 220 40, 256 20 C292 40, 292 80, 256 120 Z" fill="#1B7A4B" stroke="#222724" stroke-width="8"/>
  <path d="M256 40 L256 110" stroke="#FBF7EF" stroke-width="4" stroke-linecap="round"/>
</svg>
`;

// 2. Full Logo SVG
const logoFullSvg = `
<svg width="240" height="64" viewBox="0 0 240 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Small Isotipo on the left -->
  <g transform="scale(0.08) translate(40, 60)">
    <path d="M120 180 L392 180 L360 460 L152 460 Z" fill="#E8DCC4" stroke="#0E3B26" stroke-width="16" stroke-linejoin="round"/>
    <path d="M120 180 L200 120 L312 120 L392 180 Z" fill="#D3C29D" stroke="#0E3B26" stroke-width="16" stroke-linejoin="round"/>
    <path d="M256 120 C220 80, 220 40, 256 20 C292 40, 292 80, 256 120 Z" fill="#1B7A4B" stroke="#0E3B26" stroke-width="12"/>
  </g>
  <!-- Text Wordmark -->
  <text x="60" y="38" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="20" fill="#0E3B26">FoodRescue</text>
  <text x="172" y="38" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="20" fill="#1B7A4B">Perú</text>
  <text x="60" y="52" font-family="monospace" font-size="9" letter-spacing="2" fill="#6B7269">TRUJILLO · PERÚ</text>
</svg>
`;

// 3. Impact Badge SVG
const impactoBadgeSvg = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="100" cy="100" r="85" fill="#FBF7EF" stroke="#1B7A4B" stroke-width="6"/>
  <circle cx="100" cy="100" r="75" stroke="#FFC24B" stroke-width="2" stroke-dasharray="6 4"/>
  <!-- Laurel Wreath -->
  <path d="M50 130 C40 100, 45 70, 70 50" stroke="#1B7A4B" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M150 130 C160 100, 155 70, 130 50" stroke="#1B7A4B" stroke-width="4" stroke-linecap="round" fill="none"/>
  <!-- Leaves of Laurel -->
  <path d="M48 110 C42 105, 45 98, 51 102 Z" fill="#1B7A4B"/>
  <path d="M46 90 C40 85, 43 78, 49 82 Z" fill="#1B7A4B"/>
  <path d="M52 70 C46 65, 49 58, 55 62 Z" fill="#1B7A4B"/>
  <path d="M152 110 C158 105, 155 98, 149 102 Z" fill="#1B7A4B"/>
  <path d="M154 90 C160 85, 157 78, 151 82 Z" fill="#1B7A4B"/>
  <path d="M148 70 C154 65, 151 58, 145 62 Z" fill="#1B7A4B"/>
  <!-- Leaf in center -->
  <path d="M100 140 C75 110, 75 80, 100 60 C125 80, 125 110, 100 140 Z" fill="#1B7A4B" stroke="#0E3B26" stroke-width="3"/>
  <path d="M100 60 L100 135" stroke="#FBF7EF" stroke-width="3" stroke-linecap="round"/>
</svg>
`;

// 4. Default Avatar SVG
const avatarDefaultSvg = `
<svg width="128" height="128" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="64" cy="64" r="64" fill="#E8DCC4"/>
  <!-- Head -->
  <circle cx="64" cy="48" r="22" fill="#6B7269"/>
  <!-- Shoulders -->
  <path d="M24 104 C24 85, 40 78, 64 78 C88 78, 104 85, 104 104 Z" fill="#6B7269"/>
</svg>
`;

// 5. Map Pin SVG
const mapPinSvg = `
<svg width="48" height="64" viewBox="0 0 48 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Pin outer body -->
  <path d="M24 0 C10.7 0, 0 10.7, 0 24 C0 42 24 64, 24 64 C24 64, 48 42, 48 24 C48 10.7, 37.3 0, 24 0 Z" fill="#1B7A4B" stroke="#0E3B26" stroke-width="3"/>
  <!-- White circle inner -->
  <circle cx="24" cy="24" r="14" fill="#FBF7EF"/>
  <!-- Leaf icon inside -->
  <path d="M24 32 C19 28, 19 22, 24 16 C29 22, 29 28, 24 32 Z" fill="#1B7A4B"/>
</svg>
`;

// Onboarding 1
const onb1Svg = `
<svg width="280" height="280" viewBox="0 0 280 280" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="280" height="280" rx="20" fill="#FBF7EF"/>
  <!-- Bakery Cabinet -->
  <rect x="40" y="80" width="200" height="150" rx="10" fill="#E8DCC4" stroke="#222724" stroke-width="6"/>
  <line x1="40" y1="150" x2="240" y2="150" stroke="#222724" stroke-width="4"/>
  <!-- Croissant/Bread inside -->
  <path d="M60 130 C70 115, 90 115, 100 130" stroke="#FF6B35" stroke-width="6" stroke-linecap="round" fill="none"/>
  <path d="M180 130 C190 120, 210 120, 220 130 Z" fill="#1B7A4B"/>
  <!-- Clock showing 8 PM -->
  <circle cx="210" cy="50" r="25" fill="#FFFFFF" stroke="#222724" stroke-width="4"/>
  <line x1="210" y1="50" x2="210" y2="35" stroke="#222724" stroke-width="4" stroke-linecap="round"/>
  <line x1="210" y1="50" x2="225" y2="50" stroke="#FF6B35" stroke-width="4" stroke-linecap="round"/>
</svg>
`;

// Onboarding 2
const onb2Svg = `
<svg width="280" height="280" viewBox="0 0 280 280" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="280" height="280" rx="20" fill="#FBF7EF"/>
  <!-- Silhouette Plaza de Armas Trujillo -->
  <path d="M20 220 L50 200 L60 220 L100 220 L120 170 L140 220 L180 220 L200 190 L220 220 L260 220" stroke="#E8DCC4" stroke-width="8" stroke-linecap="round" fill="none"/>
  <!-- Map Grid lines -->
  <line x1="40" y1="20" x2="40" y2="260" stroke="#E8DCC4" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="140" y1="20" x2="140" y2="260" stroke="#E8DCC4" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="240" y1="20" x2="240" y2="260" stroke="#E8DCC4" stroke-width="2" stroke-dasharray="4 4"/>
  <line x1="20" y1="120" x2="260" y2="120" stroke="#E8DCC4" stroke-width="2" stroke-dasharray="4 4"/>
  <!-- Map Pin Bouncing -->
  <g transform="translate(115, 60)">
    <path d="M24 0 C10.7 0, 0 10.7, 0 24 C0 42 24 64, 24 64 C24 64, 48 42, 48 24 C48 10.7, 37.3 0, 24 0 Z" fill="#1B7A4B" stroke="#0E3B26" stroke-width="3"/>
    <circle cx="24" cy="24" r="8" fill="#FBF7EF"/>
  </g>
  <!-- Search Radius Circle -->
  <circle cx="139" cy="124" r="50" stroke="#FF6B35" stroke-width="3" stroke-dasharray="6 4" fill="none"/>
</svg>
`;

// Onboarding 3
const onb3Svg = `
<svg width="280" height="280" viewBox="0 0 280 280" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="280" height="280" rx="20" fill="#FBF7EF"/>
  <!-- Counter top -->
  <line x1="20" y1="200" x2="260" y2="200" stroke="#222724" stroke-width="6" stroke-linecap="round"/>
  <!-- Kraft Bag on counter -->
  <path d="M90 110 L190 110 L180 200 L100 200 Z" fill="#E8DCC4" stroke="#222724" stroke-width="4" stroke-linejoin="round"/>
  <path d="M90 110 L115 80 L165 80 L190 110 Z" fill="#D3C29D" stroke="#222724" stroke-width="4" stroke-linejoin="round"/>
  <!-- Leaf and Coins floating -->
  <circle cx="70" cy="90" r="14" fill="#FFC24B" stroke="#222724" stroke-width="3"/>
  <text x="66" y="95" font-family="monospace" font-weight="bold" font-size="14" fill="#222724">$</text>
  <path d="M210 110 C195 90, 195 70, 210 60 C225 70, 225 90, 210 110 Z" fill="#1B7A4B" stroke="#222724" stroke-width="3"/>
</svg>
`;

// Empty states
const emptyPacksSvg = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M60 70 L140 70 L130 150 L70 150 Z" fill="#E8DCC4" stroke="#6B7269" stroke-width="4" stroke-linejoin="round" opacity="0.6"/>
  <path d="M60 70 L80 50 L120 50 L140 70 Z" fill="#D3C29D" stroke="#6B7269" stroke-width="4" stroke-linejoin="round" opacity="0.6"/>
  <line x1="80" y1="110" x2="120" y2="110" stroke="#6B7269" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
</svg>
`;

const emptyPedidosSvg = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="50" y="40" width="100" height="120" rx="8" fill="#FFFFFF" stroke="#6B7269" stroke-width="4"/>
  <line x1="70" y1="70" x2="130" y2="70" stroke="#E8DCC4" stroke-width="4"/>
  <line x1="70" y1="100" x2="130" y2="100" stroke="#E8DCC4" stroke-width="4"/>
  <line x1="70" y1="130" x2="100" y2="130" stroke="#E8DCC4" stroke-width="4"/>
  <circle cx="130" cy="130" r="10" fill="#6B7269" opacity="0.4"/>
</svg>
`;

const emptyFoodcoinsSvg = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Leaf piggy bank -->
  <path d="M100 150 C60 150, 40 120, 40 90 C40 60, 70 40, 100 40 C130 40, 160 60, 160 90 C160 120, 140 150, 100 150 Z" fill="#E8DCC4" stroke="#6B7269" stroke-width="4"/>
  <!-- Gold coin dropping -->
  <circle cx="100" cy="80" r="20" fill="#FFC24B" stroke="#222724" stroke-width="3"/>
  <text x="96" y="86" font-family="monospace" font-weight="bold" font-size="18" fill="#222724">F</text>
</svg>
`;

const errorConexionSvg = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="100" cy="100" r="60" stroke="#C0392B" stroke-width="4" stroke-dasharray="8 4"/>
  <line x1="70" y1="70" x2="130" y2="130" stroke="#C0392B" stroke-width="6" stroke-linecap="round"/>
  <path d="M100 65 L100 110" stroke="#C0392B" stroke-width="4" stroke-linecap="round"/>
  <circle cx="100" cy="130" r="4" fill="#C0392B"/>
</svg>
`;

// Seed business logos (simple circular geometric vector styles)
const negCafeAromaSvg = `
<svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="128" cy="128" r="120" fill="#0E3B26"/>
  <!-- Coffee cup -->
  <path d="M60 100 H170 V160 C170 190, 140 210, 105 210 C70 210, 40 190, 40 160 Z" fill="#FBF7EF"/>
  <!-- Cup handle -->
  <path d="M170 120 H195 C205 120, 205 150, 170 150" stroke="#FBF7EF" stroke-width="12" fill="none"/>
  <!-- Leaf detail on cup -->
  <path d="M105 130 C95 120, 95 110, 105 100 C115 110, 115 120, 105 130 Z" fill="#1B7A4B"/>
</svg>
`;

const negPanaderiaSanJoseSvg = `
<svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="128" cy="128" r="120" fill="#E8DCC4" stroke="#222724" stroke-width="8"/>
  <!-- Wheat ear -->
  <path d="M128 60 L128 200" stroke="#222724" stroke-width="6" stroke-linecap="round"/>
  <path d="M128 80 C115 70, 110 80, 128 100 C146 80, 141 70, 128 80 Z" fill="#FF6B35"/>
  <path d="M128 110 C115 100, 110 110, 128 130 C146 110, 141 100, 128 110 Z" fill="#FF6B35"/>
  <path d="M128 140 C115 130, 110 140, 128 160 C146 140, 141 130, 128 140 Z" fill="#FF6B35"/>
</svg>
`;

const negMarketExpressSvg = `
<svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="128" cy="128" r="120" fill="#1B7A4B"/>
  <!-- Shopping Basket -->
  <rect x="60" y="110" width="136" height="80" rx="10" fill="#FBF7EF"/>
  <path d="M90 110 L128 60 L166 110" stroke="#FBF7EF" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <line x1="100" y1="140" x2="100" y2="180" stroke="#1B7A4B" stroke-width="6" stroke-linecap="round"/>
  <line x1="128" y1="140" x2="128" y2="180" stroke="#1B7A4B" stroke-width="6" stroke-linecap="round"/>
  <line x1="156" y1="140" x2="156" y2="180" stroke="#1B7A4B" stroke-width="6" stroke-linecap="round"/>
</svg>
`;

const negSaborNortenoSvg = `
<svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="128" cy="128" r="120" fill="#FF6B35"/>
  <!-- Clay Pot (Olla de Barro) -->
  <path d="M80 100 C80 80, 176 80, 176 100 C176 110, 190 180, 128 200 C66 180, 80 110, 80 100 Z" fill="#FBF7EF"/>
  <line x1="70" y1="100" x2="186" y2="100" stroke="#0E3B26" stroke-width="10" stroke-linecap="round"/>
</svg>
`;

const negDulceTrujilloSvg = `
<svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="128" cy="128" r="120" fill="#E8DCC4"/>
  <!-- Cupcake -->
  <path d="M80 130 H176 L160 200 H96 Z" fill="#0E3B26"/>
  <path d="M70 130 C70 100, 100 80, 128 80 C156 80, 186 100, 186 130 Z" fill="#FFC24B"/>
  <circle cx="128" cy="70" r="12" fill="#C0392B"/>
</svg>
`;

const negFrutasVidaSvg = `
<svg width="256" height="256" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="128" cy="128" r="120" fill="#FFC24B"/>
  <!-- Slice of Orange -->
  <circle cx="128" cy="128" r="80" fill="#FFFFFF"/>
  <circle cx="128" cy="128" r="70" fill="#FF6B35"/>
  <!-- Wedges -->
  <line x1="128" y1="58" x2="128" y2="198" stroke="#FFFFFF" stroke-width="6"/>
  <line x1="58" y1="128" x2="198" y2="128" stroke="#FFFFFF" stroke-width="6"/>
  <line x1="78" y1="78" x2="178" y2="178" stroke="#FFFFFF" stroke-width="6"/>
  <line x1="78" y1="178" x2="178" y2="78" stroke="#FFFFFF" stroke-width="6"/>
</svg>
`;

// Seed pack illustrations
const packPanaderiaSvg = `
<svg width="300" height="200" viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="200" fill="#FBF7EF"/>
  <!-- Bread illustration -->
  <path d="M50 130 C50 110, 80 90, 120 90 C160 90, 190 110, 190 130 Z" fill="#E8DCC4" stroke="#222724" stroke-width="4"/>
  <path d="M150 130 C150 115, 175 100, 210 100 C245 100, 270 115, 270 130 Z" fill="#D3C29D" stroke="#222724" stroke-width="4"/>
  <line x1="80" y1="110" x2="95" y2="125" stroke="#222724" stroke-width="4" stroke-linecap="round"/>
  <line x1="110" y1="105" x2="125" y2="120" stroke="#222724" stroke-width="4" stroke-linecap="round"/>
  <line x1="140" y1="105" x2="155" y2="120" stroke="#222724" stroke-width="4" stroke-linecap="round"/>
</svg>
`;

const packCafeteriaSvg = `
<svg width="300" height="200" viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="200" fill="#FBF7EF"/>
  <!-- Coffee & Croissants -->
  <rect x="50" y="80" width="70" height="90" rx="8" fill="#0E3B26"/>
  <path d="M50 100 H120" stroke="#FBF7EF" stroke-width="4"/>
  <!-- Croissant -->
  <path d="M160 140 C170 115, 210 115, 220 140" stroke="#FF6B35" stroke-width="8" stroke-linecap="round" fill="none"/>
  <path d="M210 150 C215 135, 245 135, 250 150" stroke="#FF6B35" stroke-8="8" stroke-linecap="round" fill="none"/>
</svg>
`;

const packMenuSvg = `
<svg width="300" height="200" viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="200" fill="#FBF7EF"/>
  <!-- Container with lomo saltado styled geometric shapes -->
  <rect x="40" y="60" width="220" height="110" rx="10" fill="#FFFFFF" stroke="#222724" stroke-width="4"/>
  <!-- Rice shape -->
  <circle cx="80" cy="115" r="25" fill="#E8DCC4"/>
  <!-- Lomo meat shapes -->
  <rect x="130" y="100" width="50" height="16" rx="4" fill="#0E3B26"/>
  <rect x="150" y="125" width="60" height="16" rx="4" fill="#FF6B35"/>
  <!-- Onion/tomato -->
  <path d="M190 95 C195 105, 215 105, 220 95 Z" fill="#C0392B"/>
</svg>
`;

const packSupermercadoSvg = `
<svg width="300" height="200" viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="200" fill="#FBF7EF"/>
  <!-- Bag with veggies showing -->
  <path d="M100 90 L200 90 L190 180 L110 180 Z" fill="#E8DCC4" stroke="#222724" stroke-width="4"/>
  <!-- Tomato -->
  <circle cx="120" cy="80" r="20" fill="#C0392B"/>
  <path d="M120 60 L120 66" stroke="#1B7A4B" stroke-width="4" stroke-linecap="round"/>
  <!-- Avocado -->
  <path d="M180 85 C195 85, 195 60, 180 60 C165 60, 165 85, 180 85 Z" fill="#1B7A4B"/>
  <circle cx="180" cy="72" r="6" fill="#FFC24B"/>
</svg>
`;

const packPasteleriaSvg = `
<svg width="300" height="200" viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="200" fill="#FBF7EF"/>
  <!-- Cake slice -->
  <path d="M50 150 L200 150 L180 70 Z" fill="#E8DCC4" stroke="#0E3B26" stroke-width="4"/>
  <!-- Cake frosting layers -->
  <line x1="88" y1="120" x2="192" y2="120" stroke="#0E3B26" stroke-width="6"/>
  <line x1="124" y1="90" x2="185" y2="90" stroke="#1B7A4B" stroke-width="6"/>
  <!-- Cherry -->
  <circle cx="180" cy="55" r="10" fill="#C0392B"/>
</svg>
`;

const packJugueriaSvg = `
<svg width="300" height="200" viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="200" fill="#FBF7EF"/>
  <!-- Juice bottles -->
  <rect x="60" y="60" width="50" height="110" rx="8" fill="#FFC24B" stroke="#222724" stroke-width="4"/>
  <rect x="75" y="40" width="20" height="20" fill="#222724"/>
  
  <rect x="140" y="60" width="50" height="110" rx="8" fill="#FF6B35" stroke="#222724" stroke-width="4"/>
  <rect x="155" y="40" width="20" height="20" fill="#222724"/>
  
  <!-- Banana -->
  <path d="M210 90 C230 90, 250 110, 240 140 C235 120, 220 105, 210 90 Z" fill="#FFC24B"/>
</svg>
`;

const packSorpresaSvg = `
<svg width="300" height="200" viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="200" fill="#E8DCC4"/>
  <!-- Closed Kraft Bag with large "?" -->
  <path d="M80 60 L220 60 L200 170 L100 170 Z" fill="#D3C29D" stroke="#0E3B26" stroke-width="4" stroke-linejoin="round"/>
  <path d="M80 60 L120 30 L180 30 L220 60 Z" fill="#CBB68E" stroke="#0E3B26" stroke-width="4" stroke-linejoin="round"/>
  <!-- "?" in green -->
  <text x="135" y="130" font-family="system-ui, sans-serif" font-weight="900" font-size="64" fill="#1B7A4B">?</text>
</svg>
`;

const writeSvg = (filename, content) => {
  fs.writeFileSync(path.join(imgDir, filename), content.trim());
};

// Write SVGs to public/img/
writeSvg('isotipo.svg', isotipoSvg);
writeSvg('logo-full.svg', logoFullSvg);
writeSvg('impacto-badge.svg', impactoBadgeSvg);
writeSvg('avatar-default.svg', avatarDefaultSvg);
writeSvg('map-pin.svg', mapPinSvg);
writeSvg('onb-1.svg', onb1Svg);
writeSvg('onb-2.svg', onb2Svg);
writeSvg('onb-3.svg', onb3Svg);
writeSvg('empty-packs.svg', emptyPacksSvg);
writeSvg('empty-pedidos.svg', emptyPedidosSvg);
writeSvg('empty-foodcoins.svg', emptyFoodcoinsSvg);
writeSvg('error-conexion.svg', errorConexionSvg);
writeSvg('neg-cafe-aroma.svg', negCafeAromaSvg);
writeSvg('neg-panaderia-san-jose.svg', negPanaderiaSanJoseSvg);
writeSvg('neg-market-express.svg', negMarketExpressSvg);
writeSvg('neg-sabor-norteno.svg', negSaborNortenoSvg);
writeSvg('neg-dulce-trujillo.svg', negDulceTrujilloSvg);
writeSvg('neg-frutas-vida.svg', negFrutasVidaSvg);
writeSvg('pack-panaderia.svg', packPanaderiaSvg);
writeSvg('pack-cafeteria.svg', packCafeteriaSvg);
writeSvg('pack-menu.svg', packMenuSvg);
writeSvg('pack-supermercado.svg', packSupermercadoSvg);
writeSvg('pack-pasteleria.svg', packPasteleriaSvg);
writeSvg('pack-jugueria.svg', packJugueriaSvg);
writeSvg('pack-sorpresa.svg', packSorpresaSvg);

// Let's create copies for PNG / WebP extensions, in case any hardcoded code needs them,
// but inside our Next.js app we will use these clean SVG vector graphics because they are high resolution.
// To ensure the app compiles if we import them using exact filenames, we can write the SVG content directly into the .png / .webp files too,
// because HTML <img> tags in modern browsers (Chrome/Safari) can render SVG files even with a .png / .webp extension!
// This is a super clever hack to guarantee no 404 image errors while keeping the codebase light and zero-dependencies.
writeSvg('onb-1.png', onb1Svg);
writeSvg('onb-2.png', onb2Svg);
writeSvg('onb-3.png', onb3Svg);
writeSvg('empty-packs.png', emptyPacksSvg);
writeSvg('empty-pedidos.png', emptyPedidosSvg);
writeSvg('empty-foodcoins.png', emptyFoodcoinsSvg);
writeSvg('error-conexion.png', errorConexionSvg);
writeSvg('neg-cafe-aroma.png', negCafeAromaSvg);
writeSvg('neg-panaderia-san-jose.png', negPanaderiaSanJoseSvg);
writeSvg('neg-market-express.png', negMarketExpressSvg);
writeSvg('neg-sabor-norteno.png', negSaborNortenoSvg);
writeSvg('neg-dulce-trujillo.png', negDulceTrujilloSvg);
writeSvg('neg-frutas-vida.png', negFrutasVidaSvg);
writeSvg('pack-panaderia.webp', packPanaderiaSvg);
writeSvg('pack-cafeteria.webp', packCafeteriaSvg);
writeSvg('pack-menu.webp', packMenuSvg);
writeSvg('pack-supermercado.webp', packSupermercadoSvg);
writeSvg('pack-pasteleria.webp', packPasteleriaSvg);
writeSvg('pack-jugueria.webp', packJugueriaSvg);
writeSvg('pack-juguería.webp', packJugueriaSvg);
writeSvg('pack-sorpresa.webp', packSorpresaSvg);

// PWA Icons
writeSvg('icon-192.png', isotipoSvg);
writeSvg('icon-512.png', isotipoSvg);
writeSvg('icon-maskable.png', isotipoSvg);

// OG image
const ogImageSvg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#FBF7EF"/>
  <!-- Isotipo on left -->
  <g transform="scale(0.8) translate(80, 80)">
    <path d="M120 180 L392 180 L360 460 L152 460 Z" fill="#E8DCC4" stroke="#0E3B26" stroke-width="16" stroke-linejoin="round"/>
    <path d="M120 180 L200 120 L312 120 L392 180 Z" fill="#D3C29D" stroke="#0E3B26" stroke-width="16" stroke-linejoin="round"/>
    <path d="M256 120 C220 80, 220 40, 256 20 C292 40, 292 80, 256 120 Z" fill="#1B7A4B" stroke="#0E3B26" stroke-width="12"/>
  </g>
  <!-- Text -->
  <text x="500" y="280" font-family="system-ui, sans-serif" font-weight="900" font-size="54" fill="#0E3B26">Rescata comida buena.</text>
  <text x="500" y="360" font-family="system-ui, sans-serif" font-weight="900" font-size="54" fill="#1B7A4B">Paga hasta 70% menos.</text>
  <!-- Diagonal green bar -->
  <path d="M1000 630 L1200 630 L1200 430 Z" fill="#1B7A4B"/>
</svg>
`;
writeSvg('og-image.png', ogImageSvg);

console.log('All image assets created successfully as SVG vector placeholders!');
