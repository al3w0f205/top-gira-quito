import { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { MERCH_PRODUCTS, formatMoney, type MerchProduct } from '../data/tourData';

interface MerchSectionProps {
  onAddToCart: (product: MerchProduct, size: string) => void;
  selectedProduct: MerchProduct | null;
  onSelectProduct: (product: MerchProduct | null) => void;
}

export function MerchSection({ onAddToCart, selectedProduct, onSelectProduct }: MerchSectionProps) {
  const [size, setSize] = useState('M');
  const [added, setAdded] = useState(false);

  const openProduct = (item: MerchProduct) => {
    onSelectProduct(item);
    setSize(item.sizes.includes('M') ? 'M' : item.sizes[0]);
  };

  if (selectedProduct) {
    return (
      <section className="mx-auto grid min-h-[calc(100svh-56px)] max-w-[1440px] gap-8 px-5 py-8 sm:px-8 md:min-h-[820px] md:grid-cols-[720px_500px] md:items-start md:gap-20 md:px-[60px] md:pt-[52px]">
        <div className="relative mx-auto aspect-square w-full max-w-[720px] overflow-hidden bg-[#151519]">
          <img src={selectedProduct.image} alt={selectedProduct.name} className="h-full w-full object-cover" />
        </div>
        <div className="mx-auto mt-0 w-full max-w-[500px] md:mt-[62px] md:mr-0">
          <h1 className="font-display whitespace-pre-line text-5xl leading-[0.98] text-white md:text-[72px]">{selectedProduct.name.replace(' ', '\n')}</h1>
          <p className="font-display mt-5 text-5xl font-black text-[#f4d23c] md:mt-6 md:text-[72px]">{formatMoney(selectedProduct.price).replace('.00', '')}</p>
          <p className="mt-10 text-lg font-bold text-white">Elige tu talla</p>
          <div className="mt-3 flex gap-3">
            {selectedProduct.sizes.map((itemSize) => (
              <button key={itemSize} onClick={() => setSize(itemSize)} aria-pressed={size === itemSize} className={`flex h-16 w-[84px] items-center justify-center rounded-xl border text-lg font-extrabold ${size === itemSize ? 'border-[#f4d23c] bg-[#f2f2f2] text-[#0c0c0e]' : 'border-[#2e2e34] bg-[#1c1c21] text-white'}`}>{itemSize}</button>
            ))}
          </div>
          <button onClick={() => { onAddToCart(selectedProduct, size); setAdded(true); }} className="mt-9 flex h-[72px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#d62b24] text-lg font-extrabold text-white">
            {added ? <><Check className="h-5 w-5" />Agregado</> : <><ShoppingBag className="h-5 w-5" />Agregar al carrito</>}
          </button>
          <p className="mt-6 text-base text-[#a3a3aa]">Retiras tu prenda el día del concierto.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative mx-auto min-h-[1144px] max-w-[1440px] px-5 pb-10 pt-8 sm:px-8 md:min-h-[820px] md:px-20 md:pt-9">
      <div className="mb-6 flex h-auto flex-wrap items-end justify-between gap-4 md:mb-6 md:h-[90px]">
        <h1 className="font-display text-5xl leading-none text-white md:text-[64px]">TIENDA</h1>
        <p className="mb-1 text-sm font-bold text-[#f2f2f2] md:text-lg">Precios ficticios. Toca una prenda para ver tallas.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4 md:gap-x-6 md:gap-y-4 min-[1280px]:grid-cols-[560px_324px_324px] min-[1280px]:grid-rows-[290px_290px]">
        {MERCH_PRODUCTS.map((item, index) => (
          <button key={item.id} onClick={() => openProduct(item)} className={`group overflow-hidden bg-[#1c1c21] text-left ${index === 0 ? 'col-span-2 md:col-span-2 md:row-span-2 md:h-auto md:w-auto min-[1280px]:col-span-1 min-[1280px]:h-[596px] min-[1280px]:w-[560px]' : 'col-span-1 md:col-span-2 md:h-auto md:w-auto min-[1280px]:col-span-1 min-[1280px]:h-[290px] min-[1280px]:w-[324px]'}`}>
            <div className={`overflow-hidden bg-[#0c0c0e] ${index === 0 ? 'aspect-square min-[1280px]:mx-5 min-[1280px]:mt-[6px] min-[1280px]:h-[520px] min-[1280px]:w-[520px]' : 'aspect-square min-[1280px]:mx-auto min-[1280px]:mt-[2px] min-[1280px]:h-[222px] min-[1280px]:w-[222px]'}`}>
              <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.025]" />
            </div>
            <div className={`flex h-[64px] items-center justify-between gap-2 px-3 md:px-4 ${index !== 0 ? 'md:h-[64px]' : ''}`}>
              <span className="text-sm font-extrabold leading-tight text-[#f2f2f2] md:text-lg">{item.name}</span>
              <span className="shrink-0 text-lg font-black text-[#f4d23c] md:text-[22px]">{formatMoney(item.price).replace('.00', '')}</span>
            </div>
          </button>
        ))}
      </div>
      <p className="mt-7 text-center text-sm text-[#a3a3aa] md:hidden">Precios ficticios. Toca una prenda para ver tallas.</p>
      <p className="pointer-events-none mt-6 text-center text-xs leading-[18px] text-[#8a8a92] min-[1280px]:absolute min-[1280px]:bottom-[14px] min-[1280px]:left-0 min-[1280px]:right-0 min-[1280px]:mt-0">Proyecto académico de la UDLA.<br />Sitio ficticio. No es un sitio oficial.</p>
    </section>
  );
}
