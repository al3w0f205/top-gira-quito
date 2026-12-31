import { useEffect, useState } from 'react';
import { ALBUMS, MERCH_PRODUCTS, type MerchProduct } from './data/tourData';
import { Home } from './components/Home';
import { PurchaseFlow } from './components/PurchaseFlow';
import { SiteHeader, type Page } from './components/SiteHeader';
import { Discography } from './components/Discography';
import { Cart, ProductDetail, ShopList, type CartItem } from './components/Shop';
import { FanClub } from './components/FanClub';
import { Backdrop } from './components/ui';

/* Rutas con hash (#/tienda, #/discografia/vessel…) para que funcionen atrás/adelante del navegador y los enlaces directos */
interface Route { page: Page; id?: string }
const PAGES: Page[] = ['inicio', 'comprar', 'discografia', 'tienda', 'carrito', 'club'];

function parse(hash: string): Route {
  const [p, id] = hash.replace(/^#\/?/, '').split('/');
  return PAGES.includes(p as Page) ? { page: p as Page, id } : { page: 'inicio' };
}
const toHash = (r: Route) => (r.page === 'inicio' ? '#/' : `#/${r.page}${r.id ? `/${r.id}` : ''}`);

export default function App() {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderDone, setOrderDone] = useState<number | null>(null);

  useEffect(() => {
    const onHash = () => { setRoute(parse(window.location.hash)); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (page: Page, id?: string) => {
    if (page !== 'carrito') setOrderDone(null);
    window.location.hash = toHash({ page, id });
  };
  const back = () => {
    if (route.id) go(route.page);
    else go(route.page === 'carrito' ? 'tienda' : 'inicio');
  };

  const addToCart = (product: MerchProduct, size: string) => {
    const key = `${product.id}-${size}`;
    setCart((prev) => prev.some((i) => i.key === key)
      ? prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      : [...prev, { key, product, size, qty: 1 }]);
    go('carrito');
  };
  const changeSize = (item: CartItem) => {
    const next = { S: 'M', M: 'L', L: 'S' }[item.size] ?? 'M';
    const key = `${item.product.id}-${next}`;
    setCart((prev) => {
      const rest = prev.filter((i) => i.key !== item.key);
      const same = rest.find((i) => i.key === key);
      return same ? rest.map((i) => (i.key === key ? { ...i, qty: i.qty + item.qty } : i)) : prev.map((i) => (i.key === item.key ? { ...i, key, size: next } : i));
    });
  };
  const cartCount = cart.reduce((n, i) => n + i.qty, 0);

  const { page, id } = route;
  if (page === 'inicio') return <Home onNavigate={(p) => go(p)} />;
  if (page === 'comprar') return <div className="mx-auto max-w-[720px] md:max-w-none"><PurchaseFlow onExit={() => go('inicio')} /></div>;

  const shopping = page === 'tienda' || page === 'carrito';
  const album = page === 'discografia' && id ? ALBUMS.find((a) => a.id === id) ?? null : null;
  const product = page === 'tienda' && id ? MERCH_PRODUCTS.find((p) => p.id === id) ?? null : null;

  const TOP = 'inset-x-0 top-0 h-[clamp(380px,52vw,680px)]';
  const backdrop =
    album ? <Backdrop src={album.cover} className={TOP} imgClassName="scale-110 blur-2xl" opacity={0.55} />
    : page === 'discografia' ? <Backdrop src="/concert.webp" className={TOP} imgClassName="object-[50%_40%]" opacity={0.5} />
    : page === 'tienda' ? <Backdrop src="/club-duo.webp" className={TOP} imgClassName="object-[50%_25%]" opacity={0.4} />
    : page === 'carrito' ? <Backdrop src="/hero-desktop.webp" className={TOP} imgClassName="object-[50%_22%]" opacity={0.4} />
    : null;

  return (
    <div className="relative isolate min-h-svh">
      {backdrop}
      <SiteHeader
        active={page}
        onNavigate={(p) => go(p)}
        onBack={back}
        action={shopping ? { label: `Carrito (${cartCount})`, onClick: () => go('carrito') } : { label: 'Entradas', onClick: () => go('comprar') }}
      />
      <main key={`${page}/${id ?? ''}`} className="mx-auto max-w-[720px] md:max-w-none">
        {page === 'discografia' && <Discography album={album} onOpen={(a) => go('discografia', a?.id)} />}
        {page === 'tienda' && (product ? <ProductDetail product={product} onAdd={addToCart} /> : <ShopList onOpen={(p) => go('tienda', p.id)} />)}
        {page === 'carrito' && (
          <Cart
            items={cart}
            done={orderDone}
            onChangeSize={changeSize}
            onRemove={(key) => setCart((prev) => prev.filter((i) => i.key !== key))}
            onClear={() => setCart([])}
            onFinish={() => { setOrderDone(cartCount); setCart([]); window.scrollTo({ top: 0 }); }}
            onShop={() => go('tienda')}
            onTickets={() => go('comprar')}
            onHome={() => go('inicio')}
          />
        )}
        {page === 'club' && <FanClub onTickets={() => go('comprar')} onHome={() => go('inicio')} />}
      </main>
    </div>
  );
}
