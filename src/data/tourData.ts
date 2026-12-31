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
    available: 12,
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

export interface Album { id: string; title: string; year: number; cover: string; accent: string; description: string; trackCount: number; tracks: { title: string; duration: string; previewFreq: number }[]; }
export const ALBUMS: Album[] = [
  { id: 'twenty-one-pilots', title: 'Twenty One Pilots', year: 2009, cover: '/album-debut.webp', accent: '#777777', description: 'El debut homónimo que presentó el sonido y la identidad del dúo.', trackCount: 14, tracks: [{ title: 'Implicit Demand for Proof', duration: '4:52', previewFreq: 220 }, { title: 'Fall Away', duration: '3:03', previewFreq: 246.94 }, { title: 'Addict with a Pen', duration: '4:45', previewFreq: 196 }, { title: 'Taxi Cab', duration: '4:46', previewFreq: 174.61 }] },
  { id: 'vessel', title: 'Vessel', year: 2013, cover: '/album-vessel.webp', accent: '#d9d9d9', description: 'Una colección de canciones sobre crecer, cambiar y encontrar un rumbo.', trackCount: 12, tracks: [{ title: 'Ode to Sleep', duration: '5:08', previewFreq: 220 }, { title: 'Holding on to You', duration: '4:23', previewFreq: 246.94 }, { title: 'House of Gold', duration: '2:43', previewFreq: 196 }, { title: 'Car Radio', duration: '4:49', previewFreq: 174.61 }] },
  { id: 'blurryface', title: 'Blurryface', year: 2015, cover: '/album-blurryface.webp', accent: '#b91c1c', description: 'El álbum de 2015 con una estética roja y negra inconfundible.', trackCount: 14, tracks: [{ title: 'Heavydirtysoul', duration: '4:08', previewFreq: 164.81 }, { title: 'Stressed Out', duration: '3:22', previewFreq: 293.66 }, { title: 'Ride', duration: '3:34', previewFreq: 220 }, { title: 'Fairly Local', duration: '3:27', previewFreq: 174.61 }] },
  { id: 'trench', title: 'Trench', year: 2018, cover: '/album-trench.webp', accent: '#f4d23c', description: 'Sonido alternativo expansivo que introdujo a los Banditos y el mundo de Trench.', trackCount: 14, tracks: [{ title: 'Jumpsuit', duration: '3:58', previewFreq: 185 }, { title: 'Levitate', duration: '2:25', previewFreq: 233.08 }, { title: 'Morph', duration: '4:19', previewFreq: 261.63 }, { title: 'My Blood', duration: '3:49', previewFreq: 196 }] },
  { id: 'sai', title: 'Scaled and Icy', year: 2021, cover: '/album-scaled-icy.webp', accent: '#38bdf8', description: 'Un giro vibrante lleno de sintetizadores brillantes y matices ocultos.', trackCount: 11, tracks: [{ title: 'Good Day', duration: '3:24', previewFreq: 277.18 }, { title: 'Choker', duration: '3:43', previewFreq: 311.13 }, { title: 'Shy Away', duration: '2:55', previewFreq: 246.94 }, { title: 'The Outside', duration: '3:36', previewFreq: 196 }] },
  { id: 'clancy', title: 'Clancy', year: 2024, cover: '/album-clancy.webp', accent: '#d62b24', description: 'El capítulo final de la historia de Dema y Trench, con energía cruda y producción cinematográfica.', trackCount: 13, tracks: [{ title: 'Overcompensate', duration: '3:56', previewFreq: 220 }, { title: 'Next Semester', duration: '3:54', previewFreq: 246.94 }, { title: 'Backslide', duration: '3:00', previewFreq: 196 }, { title: 'Midwest Indigo', duration: '3:17', previewFreq: 174.61 }] },
];

export interface MerchProduct { id: string; name: string; category: string; price: number; sizes: string[]; accent: string; tag: string; description: string; image: string; }
export const MERCH_PRODUCTS: MerchProduct[] = [
  { id: 'hoodie-clancy', name: 'Hoodie Tie-Dye Rojo', category: 'Hoodie', price: 65, sizes: ['S', 'M', 'L'], accent: '#d62b24', tag: 'Edición de gira', image: '/merch-hoodie-red.webp', description: 'Hoodie oficial tie-dye rojo.' },
  { id: 'hoodie-vessel', name: 'Hoodie Vessel', category: 'Hoodie', price: 65, sizes: ['S', 'M', 'L'], accent: '#444444', tag: 'Vessel', image: '/merch-hoodie-vessel.webp', description: 'Hoodie negro con arte de Vessel.' },
  { id: 'tee-blurryface', name: 'Camiseta Blurryface', category: 'Camiseta', price: 30, sizes: ['S', 'M', 'L'], accent: '#961e1a', tag: 'Clásico', image: '/merch-shirt-blurryface.webp', description: 'Camiseta negra con estampado de Blurryface.' },
  { id: 'tee-scaled', name: 'Camiseta Scaled and Icy', category: 'Camiseta', price: 30, sizes: ['S', 'M', 'L'], accent: '#38bdf8', tag: 'Scaled and Icy', image: '/merch-shirt-sai.webp', description: 'Camiseta con arte de Scaled and Icy.' },
  { id: 'jersey-trench', name: 'Jersey Trench', category: 'Jersey', price: 80, sizes: ['S', 'M', 'L'], accent: '#f4d23c', tag: 'Trench', image: '/merch-jersey.webp', description: 'Jersey amarillo y negro inspirado en Trench.' },
];

export function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
