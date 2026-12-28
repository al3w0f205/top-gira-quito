export type ZoneId =
  | 'pista-frontal'
  | 'pista-posterior'
  | 'butaca-lateral'
  | 'tribuna'
  | 'general';

export interface Zone {
  id: ZoneId;
  shortName: string;
  name: string;
  price: number;
  available: number;
  soldOut?: boolean;
  spatialHint: string;
  spatialHintLong: string;
  mapColor: string;
  maxPerOrder: number;
}

export const EVENT_INFO = {
  band: 'Twenty One Pilots',
  tour: 'El reencuentro',
  city: 'Quito',
  date: 'Sábado 19 de junio de 2027, 20:00',
  venue: 'Coliseo General Rumiñahui, Quito',
  reservationSeconds: 300, // 5:00 min
  ivaRate: 0.15,
};

export const ZONES: Zone[] = [
  {
    id: 'pista-frontal',
    shortName: 'Pista Banditos',
    name: 'Pista Banditos',
    price: 200,
    available: 18,
    spatialHint: 'Frente al escenario',
    spatialHintLong: 'Frente al escenario · máxima cercanía',
    mapColor: '#d62b24',
    maxPerOrder: 5,
  },
  {
    id: 'pista-posterior',
    shortName: 'Pista Trench',
    name: 'Pista Trench',
    price: 150,
    available: 31,
    spatialHint: 'Centro del coliseo',
    spatialHintLong: 'Detrás de Pista Banditos · centro del coliseo',
    mapColor: '#a62620',
    maxPerOrder: 5,
  },
  {
    id: 'butaca-lateral',
    shortName: 'Butaca Paladin',
    name: 'Butaca Paladin',
    price: 120,
    available: 24,
    spatialHint: 'Costados del escenario',
    spatialHintLong: 'Costados del escenario · asiento numerado',
    mapColor: '#751c17',
    maxPerOrder: 5,
  },
  {
    id: 'tribuna',
    shortName: 'Tribuna Clancy',
    name: 'Tribuna Clancy',
    price: 80,
    available: 24,
    spatialHint: 'Vista frontal elevada',
    spatialHintLong: 'Vista frontal elevada · detrás de Pista Trench',
    mapColor: '#3a3a40',
    maxPerOrder: 5,
  },
  {
    id: 'general',
    shortName: 'General Dema',
    name: 'General Dema',
    price: 40,
    available: 0,
    soldOut: true,
    spatialHint: 'Grada exterior alta',
    spatialHintLong: 'Grada exterior alta · agotada',
    mapColor: '#1f1f24',
    maxPerOrder: 5,
  },
];

export const TOTAL_AVAILABLE = ZONES.reduce((sum, z) => sum + z.available, 0);

export interface Album {
  id: string;
  title: string;
  year: number;
  accent: string;
  description: string;
  tracks: { title: string; duration: string; previewFreq: number }[];
}

export const ALBUMS: Album[] = [
  {
    id: 'clancy',
    title: 'Clancy',
    year: 2024,
    accent: '#d62b24',
    description:
      'El capítulo final de la historia de Dema y Trench, con energía cruda y producción cinematográfica.',
    tracks: [
      { title: 'Overcompensate', duration: '3:56', previewFreq: 220 },
      { title: 'Next Semester', duration: '3:54', previewFreq: 246.94 },
      { title: 'Backslide', duration: '3:00', previewFreq: 196 },
      { title: 'Paladin Strait', duration: '6:28', previewFreq: 174.61 },
    ],
  },
  {
    id: 'trench',
    title: 'Trench',
    year: 2018,
    accent: '#f4d23c',
    description:
      'Sonido alternativo expansivo que introdujo a los Banditos, el amarillo rebelde y el mundo de Trench.',
    tracks: [
      { title: 'Jumpsuit', duration: '3:58', previewFreq: 185 },
      { title: 'Levitate', duration: '2:25', previewFreq: 233.08 },
      { title: 'Chlorine', duration: '5:24', previewFreq: 261.63 },
      { title: 'My Blood', duration: '3:49', previewFreq: 207.65 },
    ],
  },
  {
    id: 'blurryface',
    title: 'Blurryface',
    year: 2015,
    accent: '#b91c1c',
    description:
      'El álbum icónico que fusionó alt-rock, hip-hop y electrónica con una estética roja y negra inconfundible.',
    tracks: [
      { title: 'Heavydirtysoul', duration: '3:54', previewFreq: 164.81 },
      { title: 'Stressed Out', duration: '3:22', previewFreq: 293.66 },
      { title: 'Ride', duration: '3:34', previewFreq: 220 },
      { title: 'Tear in My Heart', duration: '3:08', previewFreq: 329.63 },
    ],
  },
  {
    id: 'sai',
    title: 'Scaled and Icy',
    year: 2021,
    accent: '#38bdf8',
    description:
      'Un giro vibrante lleno de sintetizadores brillantes, melodías pop y matices ocultos.',
    tracks: [
      { title: 'Shy Away', duration: '2:55', previewFreq: 277.18 },
      { title: 'Saturday', duration: '2:52', previewFreq: 311.13 },
      { title: 'The Outside', duration: '3:36', previewFreq: 246.94 },
      { title: 'Redecorate', duration: '4:05', previewFreq: 196 },
    ],
  },
];

export interface MerchProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  sizes: string[];
  accent: string;
  tag: string;
  description: string;
}

export const MERCH_PRODUCTS: MerchProduct[] = [
  {
    id: 'hoodie-clancy',
    name: 'Hoodie Clancy Tour Quito',
    category: 'Ropa',
    price: 65,
    sizes: ['S', 'M', 'L', 'XL'],
    accent: '#d62b24',
    tag: 'Edición Quito',
    description: 'Algodón pesado 400g con bordado rojo y fecha 19·06·27 en la espalda.',
  },
  {
    id: 'tee-reencuentro',
    name: 'Camiseta El Reencuentro',
    category: 'Ropa',
    price: 35,
    sizes: ['S', 'M', 'L', 'XL'],
    accent: '#f4d23c',
    tag: 'Más vendida',
    description: 'Estampado tipográfico de alto contraste estilo afiche de gira.',
  },
  {
    id: 'vinilo-clancy',
    name: 'Vinilo Clancy (Rojo)',
    category: 'Música',
    price: 42,
    sizes: ['Única'],
    accent: '#961e1a',
    tag: 'Limitado',
    description: 'LP doble translúcido con póster desplegable y letras completas.',
  },
  {
    id: 'gorra-banditos',
    name: 'Gorra Banditos Amarilla',
    category: 'Accesorios',
    price: 28,
    sizes: ['Ajustable'],
    accent: '#f4d23c',
    tag: 'Nuevo',
    description: 'Corte clásico de algodón con parche frontal bordado.',
  },
];

export function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
