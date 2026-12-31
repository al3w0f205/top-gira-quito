import { useState } from 'react';
import { MERCH_PRODUCTS, formatMoney, type MerchProduct } from '../data/tourData';
import { AcademicFooter } from './ui';

export interface CartItem { key: string; product: MerchProduct; size: string; qty: number }

const SIZES = ['S', 'M', 'L'];

/* ---------- Tienda ---------- */
export function ShopList({ onOpen }: { onOpen: (p: MerchProduct) => void }) {
  const [hero, ...rest] = MERCH_PRODUCTS;
  return (
    <section className="anim-in zoom-pc mx-auto max-w-[1440px] px-5 pb-6 pt-5 md:px-20 md:pt-8">
      <div className="flex flex-wrap items-baseline gap-x-[30px] gap-y-2">
        <h1 className="display text-[80px] leading-[90px]">Tienda</h1>
        <p className="hidden text-lg font-bold leading-[22px] md:block">Precios ficticios. Toca una prenda para ver tallas.</p>
      </div>
      <div className="mt-[18px] grid grid-cols-2 gap-[14px] md:mt-6 md:max-w-[1256px] md:grid-cols-[560px_1fr_1fr] md:grid-rows-2 md:gap-x-6 md:gap-y-4">
        <ProductCard product={hero} onOpen={onOpen} big />
        {rest.map((p) => <ProductCard key={p.id} product={p} onOpen={onOpen} />)}
      </div>
      <p className="mt-4 text-[15px] font-bold md:hidden">Precios ficticios. Toca una prenda para ver tallas.</p>
      <AcademicFooter className="mt-8 md:mt-[18px]" />
    </section>
  );
}

function ProductCard({ product, onOpen, big }: { product: MerchProduct; onOpen: (p: MerchProduct) => void; big?: boolean }) {
  return (
    <button type="button" onClick={() => onOpen(product)}
      className={`anim-in group flex flex-col overflow-hidden text-left transition duration-200 hover:-translate-y-1 hover:shadow-[0_0_0_2px_#f4d23c,0_18px_40px_-16px_rgba(0,0,0,.8)] ${big ? 'col-span-2 rounded-[18px] bg-card md:col-span-1 md:row-span-2 md:rounded-none md:bg-bg' : 'rounded-[18px] bg-card'}`}>
      <span className={`flex justify-center overflow-hidden ${big ? 'md:px-5 md:py-[6px]' : 'md:h-[226px] md:pt-[2px]'}`}>
        <img src={product.image} alt={product.name} loading="lazy" decoding="async" className={`aspect-square object-cover transition duration-200 group-hover:scale-[1.03] ${big ? 'w-full' : 'w-full md:h-[222px] md:w-[222px]'}`} />
      </span>
      <span className="flex flex-col px-[10px] py-2 md:h-16 md:flex-row md:items-center md:justify-between md:px-4 md:py-0">
        <b className="text-[13px] font-extrabold leading-4 group-hover:text-yellow md:text-lg md:leading-[22px]">{product.name}</b>
        <b className="text-[13px] font-black text-yellow md:text-[22px] md:leading-[27px]">${product.price}</b>
      </span>
    </button>
  );
}

/* ---------- Producto ---------- */
export function ProductDetail({ product, onAdd }: { product: MerchProduct; onAdd: (p: MerchProduct, size: string) => void }) {
  const [size, setSize] = useState('M');
  return (
    <section className="anim-in zoom-pc mx-auto flex max-w-[1440px] flex-col gap-5 px-5 pb-28 pt-5 md:flex-row md:gap-20 md:px-[60px] md:pb-10 md:pt-12">
      <img src={product.image} alt={product.name} className="aspect-square w-full bg-white object-cover md:h-[720px] md:w-[720px] md:shrink-0" />
      <div className="flex flex-col md:pt-[62px]">
        <h1 className="text-[22px] font-extrabold md:whitespace-pre-line md:text-[46px] md:font-black md:leading-[56px]">{product.name.replace(/^(\S+) /, '$1\n')}</h1>
        <p className="mt-2 text-[30px] font-black md:mt-[18px] md:text-[72px] md:leading-[87px]">${product.price}</p>
        <fieldset className="mt-4 flex items-center gap-3 md:mt-8 md:flex-col md:items-start md:gap-[15px]">
          <legend className="sr-only">Talla</legend>
          <span aria-hidden="true" className="text-[15px] font-extrabold md:text-[22px] md:leading-[27px]"><span className="md:hidden">Talla</span><span className="hidden md:inline">Elige tu talla</span></span>
          <div className="flex gap-3">
            {SIZES.map((s) => (
              <button key={s} type="button" onClick={() => setSize(s)} aria-pressed={s === size}
                className={`h-12 w-[52px] bg-card text-lg font-black transition btn-chip md:h-16 md:w-[84px] md:text-xl ${s === size ? 'border-2 border-line text-yellow' : 'border-[3px] border-[#0a0a0a]'}`}>
                {s}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[720px] bg-panel p-3 md:static md:max-w-none md:mt-11 md:w-[500px] md:bg-bg md:px-4 md:py-4">
          <button type="button" onClick={() => onAdd(product, size)} className="h-[60px] w-full bg-card text-lg font-extrabold transition btn-dark md:h-[68px]">Agregar al carrito</button>
        </div>
        <p className="mt-6 text-[15px] font-semibold md:text-lg">Retiras tu prenda el día del concierto.</p>
        <AcademicFooter className="mt-8 md:w-[230px]" />
      </div>
    </section>
  );
}

/* ---------- Carrito ---------- */
interface CartProps {
  items: CartItem[];
  done: number | null;
  onChangeSize: (item: CartItem) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onFinish: () => void;
  onShop: () => void;
  onTickets: () => void;
  onHome: () => void;
}

export function Cart({ items, done, onChangeSize, onRemove, onClear, onFinish, onShop, onTickets, onHome }: CartProps) {
  if (done !== null) {
    return (
      <BigMessage title={<>Pedido<br />listo</>}>
        <p className="text-lg font-extrabold leading-[22px] md:text-[26px] md:leading-[31px]">Retira tu prenda el día del concierto en el Coliseo General Rumiñahui.</p>
        <p className="mt-4 text-[15px] font-semibold md:text-lg">Pedido simulado. No se hizo ningún cobro.</p>
        <div className="mt-6 flex flex-col gap-4 md:mt-[38px] md:w-[440px]">
          <button type="button" onClick={onTickets} className="h-[60px] bg-card text-lg font-extrabold transition btn-dark md:h-[72px]">Comprar entradas</button>
          <button type="button" onClick={onHome} className="h-[60px] border-2 border-white bg-card text-lg font-extrabold transition btn-outline md:h-[72px]">Volver al inicio</button>
        </div>
      </BigMessage>
    );
  }
  if (items.length === 0) {
    return (
      <BigMessage title={<>Carrito<br />vacío</>}>
        <p className="text-lg font-semibold md:text-[26px] md:leading-[31px]">Todavía no agregas ninguna prenda.</p>
        <button type="button" onClick={onShop} className="mt-6 h-[60px] w-full border-2 border-white bg-card text-lg font-extrabold transition btn-outline md:h-[72px] md:w-[440px]">Ir a la tienda</button>
      </BigMessage>
    );
  }
  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((n, i) => n + i.qty * i.product.price, 0);
  return (
    <section className="anim-in zoom-pc mx-auto flex max-w-[1440px] flex-col md:min-h-[816px] md:flex-row">
      <div className="flex-1 px-5 pt-5 md:px-20 md:pt-16">
        <h1 className="display text-[80px] leading-[90px] md:text-[108px] md:leading-[135px]">Tu carrito</h1>
        <ul className="mt-[18px] flex flex-col gap-4 md:mt-[41px] md:max-w-[800px]">
          {items.map((item) => (
            <li key={item.key} className="flex overflow-hidden rounded-[14px] bg-card md:rounded-[18px] md:bg-card/70 md:backdrop-blur-sm">
              <img src={item.product.image} alt={item.product.name} loading="lazy" decoding="async" className="h-[120px] w-[120px] shrink-0 object-cover md:h-[260px] md:w-[260px]" />
              <div className="flex flex-1 flex-col justify-between gap-3 p-3 md:p-[30px]">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[15px] font-black leading-[18px] md:text-[26px] md:leading-[31px]">{item.product.name}{item.qty > 1 ? ` × ${item.qty}` : ''}</span>
                  <span className="hidden text-[30px] font-black leading-9 md:block">${item.product.price * item.qty}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold md:text-[22px]">Talla {item.size}</span>
                  <div className="flex gap-2">
                    {items.length > 1 && <button type="button" onClick={() => onRemove(item.key)} className="h-10 rounded-xl px-3 text-sm font-extrabold text-muted transition hover:text-ink hover:underline md:h-14 md:text-lg">Quitar</button>}
                    <button type="button" onClick={() => onChangeSize(item)} className="h-10 rounded-xl px-3 text-sm font-extrabold transition hover:text-yellow md:h-14 md:w-[170px] md:bg-card md:text-lg md:btn-dark">Cambiar<span className="hidden md:inline"> talla</span></button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <aside className="flex flex-col justify-between gap-8 px-5 pb-6 pt-6 md:w-[440px] md:shrink-0 md:px-[45px] md:pb-8 md:pt-12">
        <div className="flex flex-col gap-4">
          <h2 className="hidden text-[32px] font-black leading-[39px] text-yellow md:block">Tu pedido</h2>
          <div className="flex justify-between text-[15px] md:text-lg"><span className="font-semibold">{count} {count === 1 ? 'prenda' : 'prendas'}</span><span className="font-black">{formatMoney(total)}</span></div>
          <div className="flex justify-between text-[15px] md:text-lg"><span className="font-semibold">Retiro en el coliseo</span><span className="font-black">Gratis</span></div>
          <div className="flex h-14 items-center justify-between border-t border-line pt-2 md:border-0 md:pt-0"><span className="text-lg font-semibold md:text-xl">Total</span><span className="text-[34px] font-black md:text-[46px] md:leading-[56px] md:text-yellow">{formatMoney(total)}</span></div>
        </div>
        <div className="flex flex-col gap-3">
          <button type="button" onClick={onFinish} className="h-[60px] bg-card text-lg font-extrabold transition btn-dark">Finalizar pedido</button>
          <button type="button" onClick={onShop} className="h-[60px] border-2 border-white bg-card text-lg font-extrabold transition btn-outline">Seguir comprando</button>
          <button type="button" onClick={items.length === 1 ? () => onRemove(items[0].key) : onClear} className="h-[60px] border-2 border-white bg-card text-lg font-extrabold transition btn-outline">{items.length === 1 ? 'Quitar del carrito' : 'Vaciar carrito'}</button>
          <AcademicFooter className="mt-1" />
        </div>
      </aside>
    </section>
  );
}

function BigMessage({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="anim-in zoom-pc mx-auto flex max-w-[1440px] flex-col px-5 pb-6 pt-8 md:min-h-[816px] md:flex-row md:items-center md:gap-[42px] md:px-10 md:pb-10 md:pt-0">
      <h1 className="display text-[min(110px,29vw)] leading-[0.86] md:w-[680px] md:shrink-0 md:text-[min(220px,15vw)] md:leading-[0.85]">{title}</h1>
      <div className="mt-8 flex flex-col md:mt-0 md:max-w-[480px]">
        {children}
        <AcademicFooter className="mt-10" />
      </div>
    </section>
  );
}
