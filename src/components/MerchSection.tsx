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
        {MERCH_PRODUCTS.map((p) => {
          const activeSize = selectedSizes[p.id] ?? p.sizes[0];
          const justAdded = addedId === p.id;
          return (
            <article
              key={p.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#2e2e34] bg-[#16161a]"
            >
              <div
                className="relative flex h-44 flex-col justify-between p-4"
                style={{
                  background: `linear-gradient(135deg, #0c0c0e 15%, ${p.accent} 160%)`,
                }}
              >
                <span className="w-fit rounded-md bg-black/50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#f4d23c] uppercase">
                  {p.tag}
                </span>
                <p className="font-display text-3xl leading-none text-white">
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
