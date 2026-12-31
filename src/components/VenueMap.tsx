import { ZONES, type ZoneId } from '../data/tourData';
import { ZONE_CLIPS } from './zoneClips';

/**
 * Mapa del Coliseo General Rumiñahui con las formas exactas del Figma
 * (PC · Elige tu zona, 421 × 584). Cada zona es un PNG recortado + su etiqueta.
 */
interface Shape {
  key: string;
  zone: ZoneId;
  img: string;
  box: [number, number, number, number]; // left, top, width, height
  label: { top: number; left?: number; right?: number };
  name: string[];
}

const SHAPES: Shape[] = [
  { key: 'general', zone: 'general', img: '/zone-general.webp', box: [2, 132, 417, 405], label: { top: 328 }, name: ['General Dema'] },
  { key: 'tribuna', zone: 'tribuna', img: '/zone-tribuna.webp', box: [81, 305, 259, 134], label: { top: 53 }, name: ['Tribuna Clancy'] },
  { key: 'butaca-izq', zone: 'butaca-lateral', img: '/zone-butaca-izq.webp', box: [44, 73, 98, 286], label: { top: 89, right: 11 }, name: ['Butaca', 'Paladin'] },
  { key: 'butaca-der', zone: 'butaca-lateral', img: '/zone-butaca-der.webp', box: [279, 75, 98, 285], label: { top: 88, left: 11 }, name: ['Butaca', 'Paladin'] },
  { key: 'banditos', zone: 'pista-frontal', img: '/zone-banditos.webp', box: [132, 105, 158, 100], label: { top: 18 }, name: ['Pista Banditos'] },
  { key: 'trench', zone: 'pista-posterior', img: '/zone-trench.webp', box: [132, 210, 158, 126], label: { top: 15 }, name: ['Pista Trench'] },
];

const GLOW = 'drop-shadow(0 0 0 #f4d23c) drop-shadow(0 0 3px #f4d23c) drop-shadow(0 0 1px #f4d23c)';

export function VenueMap({ selected, onSelect }: { selected: ZoneId | null; onSelect: (zone: ZoneId) => void }) {
  return (
    <div className="zoom-pc relative h-[526px] w-[379px] max-[390px]:h-[432px] max-[390px]:w-[312px] md:h-[584px] md:w-[421px]">
      <div className="absolute left-0 top-0 h-[584px] w-[421px] origin-top-left scale-90 max-[390px]:scale-[.74] md:scale-100">
        <div className="absolute left-[116px] top-[17px] flex h-[63px] w-[190px] items-center justify-center bg-stone text-base font-extrabold">Escenario</div>
        {SHAPES.map((s) => {
          const zone = ZONES.find((z) => z.id === s.zone)!;
          const isSel = selected === s.zone;
          const [left, top, width, height] = s.box;
          const color = zone.soldOut ? 'text-muted' : s.key === 'banditos' ? 'text-white' : 'text-ink';
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => onSelect(s.zone)}
              aria-pressed={isSel}
              aria-label={`${zone.name}, $${zone.price}, ${zone.soldOut ? 'agotada' : `quedan ${zone.available}`}`}
              className={`group absolute ${color}`}
              style={{ left, top, width, height, clipPath: `path(evenodd, '${ZONE_CLIPS[s.key]}')` }}
            >
              <img src={s.img} alt="" className="pointer-events-none absolute inset-0 h-full w-full transition-[filter] duration-150 group-hover:brightness-[1.35] group-hover:saturate-[1.15] group-focus-visible:[filter:drop-shadow(0_0_3px_#f4d23c)_drop-shadow(0_0_2px_#f4d23c)]" style={{ filter: isSel ? GLOW : undefined }} />
              <span className="absolute flex flex-col items-center gap-px text-center" style={{ top: s.label.top, left: s.label.left ?? 0, right: s.label.right ?? 0 }}>
                <span className="text-[15px] font-bold leading-[18px]">{s.name.map((n, i) => <span key={i} className="block">{n}</span>)}</span>
                <span className="text-[22px] font-black leading-[27px]">${zone.price}</span>
                <span className="text-[13px] font-semibold leading-4">{zone.soldOut ? 'Agotada' : `Quedan ${zone.available}`}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Mini mapa de "Revisa tu pedido" con la zona resaltada. */
export function MiniMap({ zone }: { zone: ZoneId }) {
  const on = (id: ZoneId) => (zone === id ? 'border-2 border-yellow bg-red' : 'bg-[#26262c]');
  return (
    <div aria-hidden="true" className="relative h-[134px] w-32 shrink-0 rounded-[10px] border border-[#29292e] bg-bg">
      <div className="absolute left-[35px] top-[9px] flex h-4 w-[58px] items-center justify-center rounded-[3px] bg-stone text-[8px] font-bold text-[#d9d9d9]">ESC</div>
      <div className={`absolute left-[39px] top-[31px] h-6 w-[50px] rounded ${on('pista-frontal')}`} />
      <div className={`absolute left-[39px] top-[60px] h-6 w-[50px] rounded ${on('pista-posterior')}`} />
      <div className={`absolute left-[11px] top-[30px] h-[55px] w-[22px] rounded ${on('butaca-lateral')}`} />
      <div className={`absolute left-[95px] top-[30px] h-[55px] w-[22px] rounded ${on('butaca-lateral')}`} />
      <div className={`absolute left-[22px] top-[90px] h-6 w-[84px] rounded-md ${on('tribuna')}`} />
      <div className="absolute left-3 top-[119px] h-[10px] w-[104px] rounded-[3px] bg-[#1a1a1e]" />
    </div>
  );
}
