import { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { MERCH_PRODUCTS, formatMoney, type MerchProduct } from '../data/tourData';

interface MerchSectionProps {
  onAddToCart: (product: MerchProduct, size: string) => void;
}

export function MerchSection({ onAddToCart }: MerchSectionProps) {
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(
    Object.fromEntries(MERCH_PRODUCTS.map((p) => [p.id, p.sizes[0]])),
  );
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleAdd = (p: MerchProduct) => {
    const size = selectedSizes[p.id] ?? p.sizes[0];
    onAddToCart(p, size);
    setAddedId(p.id);
    window.setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <h1 className="font-display text-5xl text-white sm:text-6xl">TIENDA OFICIAL</h1>
        <p className="mt-2 max-w-xl text-sm text-[#a3a3aa] sm:text-base">
          Elige tu talla o variante y agrega productos al carrito. Todos los precios incluyen IVA.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {MERCH_PRODUCTS.map((p, idx) => {
          const activeSize = selectedSizes[p.id] ?? p.sizes[0];
          const justAdded = addedId === p.id;
          return (
            <article
              key={p.id}
              className={`anim-fade-in flex flex-col overflow-hidden rounded-2xl border border-[#2e2e34] bg-[#16161a] transition duration-200 hover:-translate-y-1 hover:border-[#f4d23c]/60 anim-stagger-${idx + 1}`}
            >
              <div
                className="relative flex h-44 flex-col justify-between overflow-hidden p-4"
                style={{
                  background: `linear-gradient(135deg, #0c0c0e 15%, ${p.accent} 175%)`,
                }}
              >
                <span className="relative z-10 w-fit rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#f4d23c] uppercase">
                  {p.tag}
                </span>

                {/* Clean product silhouette illustration */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-85">
                  <ProductArt id={p.id} accent={p.accent} />
                </div>

                <p className="relative z-10 font-display text-2xl leading-none text-white drop-shadow">
                  {p.category.toUpperCase()}
                </p>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-extrabold text-white">{p.name}</h2>
                    <span className="shrink-0 text-lg font-black text-[#f4d23c]">
                      {formatMoney(p.price).replace('.00', '')}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#a3a3aa]">{p.description}</p>

                  <div className="mt-4">
                    <p className="mb-1.5 text-[11px] font-bold text-[#d4d4d8] uppercase">
                      Talla / variante
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSizes((s) => ({ ...s, [p.id]: size }))}
                          className={`min-h-[38px] min-w-[44px] rounded-lg border px-2.5 text-xs font-bold transition ${
                            activeSize === size
                              ? 'border-[#f4d23c] bg-[#f2f2f2] text-[#0c0c0e]'
                              : 'border-[#2e2e34] bg-[#0c0c0e] text-[#d4d4d8] hover:border-[#f4d23c]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleAdd(p)}
                  className={`mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition ${
                    justAdded
                      ? 'bg-[#f4d23c] text-[#0c0c0e]'
                      : 'bg-[#d62b24] text-white hover:bg-[#b9231d]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      Agregado
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Agregar al carrito
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ProductArt({ id, accent }: { id: string; accent: string }) {
  if (id === 'hoodie-clancy') {
    return (
      <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
        <path
          d="M42 24 C42 14 78 14 78 24 L98 38 L108 74 L90 80 L84 56 L84 102 L36 102 L36 56 L30 80 L12 74 L22 38 Z"
          fill="#16161a"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M52 24 L52 44 M68 24 L68 44" stroke="#f4d23c" strokeWidth="2" strokeLinecap="round" />
        <text x="60" y="70" textAnchor="middle" fill="#f2f2f2" fontSize="11" fontWeight="900">
          CLANCY
        </text>
        <text x="60" y="83" textAnchor="middle" fill="#f4d23c" fontSize="8" fontWeight="700">
          UIO · 2027
        </text>
      </svg>
    );
  }
  if (id === 'tee-reencuentro') {
    return (
      <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
        <path
          d="M40 24 Q60 36 80 24 L104 38 L94 60 L82 54 L82 100 L38 100 L38 54 L26 60 L16 38 Z"
          fill="#16161a"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect x="47" y="48" width="26" height="32" rx="2" fill="#d62b24" />
        <text x="60" y="68" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">
          TØP
        </text>
      </svg>
    );
  }
  if (id === 'vinilo-clancy') {
    return (
      <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
        <rect x="18" y="24" width="60" height="72" rx="4" fill="#16161a" stroke="#f4d23c" strokeWidth="2" />
        <circle cx="72" cy="60" r="34" fill="#991b1b" stroke="#f2f2f2" strokeWidth="1.5" opacity="0.95" />
        <circle cx="72" cy="60" r="24" fill="none" stroke="white" strokeWidth="0.6" opacity="0.25" />
        <circle cx="72" cy="60" r="16" fill="none" stroke="white" strokeWidth="0.6" opacity="0.25" />
        <circle cx="72" cy="60" r="10" fill="#f4d23c" />
        <circle cx="72" cy="60" r="3" fill="#0c0c0e" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
      <path
        d="M28 68 C28 38 92 38 92 68 L98 74 L22 74 Z"
        fill="#16161a"
        stroke={accent}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M22 74 Q60 92 108 78 L98 72 Z" fill="#1c1c21" stroke={accent} strokeWidth="2" />
      <rect x="52" y="50" width="16" height="14" rx="2" fill="#d62b24" />
      <path d="M56 54v6M64 54l-3 6" stroke="#f4d23c" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
