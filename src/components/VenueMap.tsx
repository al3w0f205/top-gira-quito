import { ZONES, type ZoneId } from '../data/tourData';

interface VenueMapProps {
  selectedZone?: ZoneId | null;
  onSelectZone?: (zoneId: ZoneId) => void;
  compact?: boolean;
}

/**
 * Interactive Coliseo General Rumiñahui SVG map faithful to Figma Version A.
 * When `compact={true}`, renders the mini-map confirmation card used in
 * "REVISA TU PEDIDO" with the selected zone highlighted in Clancy red + yellow border.
 */
export function VenueMap({ selectedZone, onSelectZone, compact = false }: VenueMapProps) {
  const byId = (id: ZoneId) => ZONES.find((z) => z.id === id)!;

  if (compact) {
    const active = selectedZone ? byId(selectedZone) : null;
    const isSel = (id: ZoneId) => selectedZone === id;

    const fillFor = (id: ZoneId) => (isSel(id) ? '#d62b24' : id === 'general' ? '#1a1a1f' : '#26262c');
    const strokeFor = (id: ZoneId) => (isSel(id) ? '#f4d23c' : id === 'general' ? '#2e2e34' : '#33333a');
    const swFor = (id: ZoneId) => (isSel(id) ? 3 : 1);

    return (
      <div
        className="flex items-center gap-4 rounded-2xl border border-[#2e2e34] bg-[#16161a] p-3.5 sm:gap-5 sm:p-4"
        role="region"
        aria-label={`Ubicación de tu zona: ${active?.name ?? ''}`}
      >
        <div className="flex h-[124px] w-[116px] shrink-0 items-center justify-center rounded-xl border border-[#292930] bg-[#0c0c0e] p-1.5 sm:h-[134px] sm:w-[128px]">
          <svg
            viewBox="0 0 120 130"
            className="h-full w-full"
            role="img"
            aria-label={`Mini mapa del Coliseo General Rumiñahui destacando ${active?.name ?? 'ninguna zona'}`}
          >
            {/* Escenario */}
            <rect x="31" y="6" width="58" height="16" rx="3" fill="#3a3a40" />
            <text
              x="60"
              y="17"
              textAnchor="middle"
              fill="#e4e4e7"
              fontSize="7"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
            >
              ESC
            </text>

            {/* Butaca Lateral Izq */}
            <path
              d="M12 24 L29 29 L29 79 L14 91 Q8 65 12 24 Z"
              fill={fillFor('butaca-lateral')}
              stroke={strokeFor('butaca-lateral')}
              strokeWidth={swFor('butaca-lateral')}
            />
            {/* Butaca Lateral Der */}
            <path
              d="M108 24 L91 29 L91 79 L106 91 Q112 65 108 24 Z"
              fill={fillFor('butaca-lateral')}
              stroke={strokeFor('butaca-lateral')}
              strokeWidth={swFor('butaca-lateral')}
            />

            {/* Pista Frontal (Banditos) */}
            <rect
              x="34"
              y="28"
              width="52"
              height="24"
              rx="4"
              fill={fillFor('pista-frontal')}
              stroke={strokeFor('pista-frontal')}
              strokeWidth={swFor('pista-frontal')}
            />

            {/* Pista Posterior (Trench) */}
            <path
              d="M34 56 H86 V67 Q86 83 60 83 Q34 83 34 67 Z"
              fill={fillFor('pista-posterior')}
              stroke={strokeFor('pista-posterior')}
              strokeWidth={swFor('pista-posterior')}
            />

            {/* Tribuna Clancy */}
            <path
              d="M17 94 L33 82 Q60 93 87 82 L103 94 Q60 118 17 94 Z"
              fill={fillFor('tribuna')}
              stroke={strokeFor('tribuna')}
              strokeWidth={swFor('tribuna')}
            />

            {/* General Dema */}
            <path
              d="M8 99 Q60 132 112 99"
              fill="none"
              stroke="#3a3a40"
              strokeWidth="6"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold tracking-wider text-[#f4d23c] uppercase">
            Tu zona en el mapa
          </p>
          <p className="mt-0.5 text-lg font-extrabold text-[#f2f2f2] sm:text-xl">
            {active?.name ?? 'Selecciona una zona'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#a3a3aa] sm:text-sm">
            {active?.spatialHintLong ?? 'Toca una localidad en el mapa para ver su ubicación.'}
          </p>
          <span className="mt-2.5 inline-flex items-center rounded-md border border-[#f4d23c] bg-[#d62b24] px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase">
            Zona seleccionada
          </span>
        </div>
      </div>
    );
  }

  const interactive = (id: ZoneId) => {
    const z = byId(id);
    const selected = selectedZone === id;
    return {
      role: 'button' as const,
      tabIndex: 0,
      'aria-label': z.soldOut
        ? `${z.name}, $${z.price}, agotada`
        : `${z.name}, $${z.price}, quedan ${z.available} entradas`,
      onClick: () => onSelectZone?.(id),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectZone?.(id);
        }
      },
      className: `transition-all duration-150 outline-none ${
        z.soldOut
          ? 'cursor-pointer opacity-75 hover:opacity-100'
          : 'cursor-pointer hover:brightness-115 focus-visible:brightness-125'
      }`,
      stroke: selected ? '#f4d23c' : id === 'general' ? '#3a3a40' : '#0c0c0e',
      strokeWidth: selected ? 4 : 2,
    };
  };

  return (
    <div className="mx-auto w-full max-w-[430px]">
      <svg
        viewBox="0 0 380 420"
        className="h-auto w-full select-none"
        role="group"
        aria-label="Mapa interactivo de localidades del Coliseo General Rumiñahui"
      >
        {/* Outer dashed shell: General Dema (Agotada) */}
        <path
          d="M14 102 L48 116 C40 230 56 300 190 300 C324 300 340 230 332 116 L366 102 C376 260 350 386 190 386 C30 386 4 260 14 102 Z"
          fill="#151519"
          strokeDasharray="6 5"
          {...interactive('general')}
        />

        {/* Stage */}
        <rect x="108" y="14" width="164" height="52" rx="6" fill="#3a3a40" />
        <text
          x="190"
          y="46"
          textAnchor="middle"
          fill="#f2f2f2"
          fontSize="16"
          fontWeight="800"
          fontFamily="Inter, sans-serif"
        >
          Escenario
        </text>

        {/* Butaca Lateral Left */}
        <path
          d="M52 60 L122 80 L122 232 L78 278 C46 232 38 158 52 60 Z"
          fill="#751c17"
          {...interactive('butaca-lateral')}
        />
        <g className="pointer-events-none" fontFamily="Inter, sans-serif" textAnchor="middle">
          <text x="84" y="148" fill="#f2f2f2" fontSize="13" fontWeight="700">
            Butaca
          </text>
          <text x="84" y="164" fill="#f2f2f2" fontSize="13" fontWeight="700">
            Paladin
          </text>
          <text x="84" y="186" fill="#f2f2f2" fontSize="19" fontWeight="900">
            $120
          </text>
          <text x="84" y="203" fill="#e5e5e7" fontSize="11" fontWeight="600">
            Quedan 12
          </text>
        </g>

        {/* Butaca Lateral Right */}
        <path
          d="M328 60 L258 80 L258 232 L302 278 C334 232 342 158 328 60 Z"
          fill="#751c17"
          {...interactive('butaca-lateral')}
        />
        <g className="pointer-events-none" fontFamily="Inter, sans-serif" textAnchor="middle">
          <text x="296" y="148" fill="#f2f2f2" fontSize="13" fontWeight="700">
            Butaca
          </text>
          <text x="296" y="164" fill="#f2f2f2" fontSize="13" fontWeight="700">
            Paladin
          </text>
          <text x="296" y="186" fill="#f2f2f2" fontSize="19" fontWeight="900">
            $120
          </text>
          <text x="296" y="203" fill="#e5e5e7" fontSize="11" fontWeight="600">
            Quedan 12
          </text>
        </g>

        {/* Pista Frontal (Pista Banditos) */}
        <rect
          x="128"
          y="78"
          width="124"
          height="78"
          rx="6"
          fill="#d62b24"
          {...interactive('pista-frontal')}
        />
        <g className="pointer-events-none" fontFamily="Inter, sans-serif" textAnchor="middle">
          <text x="190" y="101" fill="#ffffff" fontSize="14" fontWeight="700">
            Pista Banditos
          </text>
          <text x="190" y="128" fill="#ffffff" fontSize="24" fontWeight="900">
            $200
          </text>
          <text x="190" y="145" fill="#fff1f2" fontSize="11.5" fontWeight="600">
            Quedan 18
          </text>
        </g>

        {/* Pista Posterior (Pista Trench) */}
        <path
          d="M128 164 H252 V198 C252 242 224 260 190 260 C156 260 128 242 128 198 Z"
          fill="#a62620"
          {...interactive('pista-posterior')}
        />
        <g className="pointer-events-none" fontFamily="Inter, sans-serif" textAnchor="middle">
          <text x="190" y="189" fill="#ffffff" fontSize="14" fontWeight="700">
            Pista Trench
          </text>
          <text x="190" y="216" fill="#ffffff" fontSize="24" fontWeight="900">
            $150
          </text>
          <text x="190" y="234" fill="#fee2e2" fontSize="11.5" fontWeight="600">
            Quedan 31
          </text>
        </g>

        {/* Tribuna Clancy */}
        <path
          d="M84 286 L124 244 C144 268 166 276 190 276 C214 276 236 268 256 244 L296 286 C266 322 228 334 190 334 C152 334 114 322 84 286 Z"
          fill="#3a3a40"
          {...interactive('tribuna')}
        />
        <g className="pointer-events-none" fontFamily="Inter, sans-serif" textAnchor="middle">
          <text x="190" y="287" fill="#f2f2f2" fontSize="13.5" fontWeight="700">
            Tribuna Clancy
          </text>
          <text x="190" y="308" fill="#f2f2f2" fontSize="20" fontWeight="900">
            $80
          </text>
          <text x="190" y="323" fill="#e5e5e7" fontSize="10.5" fontWeight="600">
            Quedan 24
          </text>
        </g>

        {/* General Dema Label */}
        <g className="pointer-events-none" fontFamily="Inter, sans-serif" textAnchor="middle">
          <text x="190" y="357" fill="#a3a3aa" fontSize="13.5" fontWeight="700">
            General Dema
          </text>
          <text x="190" y="378" fill="#a3a3aa" fontSize="20" fontWeight="900">
            $40
          </text>
          <text x="190" y="394" fill="#8a8a92" fontSize="11.5" fontWeight="600">
            Agotada
          </text>
        </g>
      </svg>
    </div>
  );
}
