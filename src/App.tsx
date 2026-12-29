import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Header, type PageId } from './components/Header';
import { PurchaseFlow } from './components/PurchaseFlow';
import { DiscographySection } from './components/DiscographySection';
import { MerchSection } from './components/MerchSection';
import { FanClubSection } from './components/FanClubSection';
import { TOTAL_AVAILABLE, formatMoney, type MerchProduct } from './data/tourData';

interface CartItem { key: string; product: MerchProduct; size: string; qty: number; }

export function App() {
  const [page, setPage] = useState<PageId>('inicio');
  const [isExiting, setIsExiting] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedMerch, setSelectedMerch] = useState<MerchProduct | null>(null);
  const [albumDetail, setAlbumDetail] = useState(false);
  const [albumBackSignal, setAlbumBackSignal] = useState(0);
  const [lastOrderCount, setLastOrderCount] = useState(0);

  const navigateWithFade = (next: PageId) => {
    if (next === page) return;
    setIsExiting(true);
    window.setTimeout(() => {
      setPage(next);
      setIsExiting(false);
      if (next !== 'tienda') setSelectedMerch(null);
      if (next !== 'discografia') setAlbumDetail(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 160);
  };

  const back = () => {
    if (page === 'tienda' && selectedMerch) {
      setSelectedMerch(null);
      return;
    }
    if (page === 'discografia' && albumDetail) {
      setAlbumDetail(false);
      setAlbumBackSignal((value) => value + 1);
      return;
    }
    navigateWithFade(page === 'carrito' ? 'tienda' : 'inicio');
  };

  const addToCart = (product: MerchProduct, size: string) => {
    const key = `${product.id}-${size}`;
    setCart((prev) => {
      const exists = prev.find((item) => item.key === key);
      return exists
        ? prev.map((item) => item.key === key ? { ...item, qty: item.qty + 1 } : item)
        : [...prev, { key, product, size, qty: 1 }];
    });
    setSelectedMerch(null);
    setPage('carrito');
    window.scrollTo({ top: 0 });
  };
  const removeFromCart = (key: string) => setCart((prev) => prev.filter((item) => item.key !== key));
  const changeSize = (item: CartItem, size: string) => setCart((prev) => prev.map((line) => line.key === item.key ? { ...line, key: `${line.product.id}-${size}`, size } : line));
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  const showHeader = page !== 'inicio' && page !== 'comprar';

  return (
    <div className="flex min-h-screen flex-col bg-[#0c0c0e] text-[#f2f2f2]">
      {showHeader && <Header activePage={page} onNavigate={navigateWithFade} cartCount={cartCount} onOpenCart={() => navigateWithFade('carrito')} onBack={back} />}
      <main key={page} className={`flex-1 ${isExiting ? 'anim-fade-out' : 'anim-fade-in'}`}>
        {page === 'inicio' && (
          <section className="relative min-h-[1030px] overflow-hidden bg-[#0c0c0e] md:h-[900px] md:min-h-0">
            <img src="/hero-mobile.jpg" alt="Twenty One Pilots" className="absolute inset-x-0 top-0 h-[506px] w-full object-cover md:hidden" />
            <img src="/hero-desktop.jpg" alt="" className="absolute right-0 top-0 hidden h-full w-[58.33%] object-cover md:block" />
            <div className="absolute inset-x-0 top-0 h-[506px] bg-gradient-to-b from-transparent via-transparent to-[#0c0c0e] md:inset-y-0 md:left-[42%] md:right-0 md:h-full md:bg-gradient-to-r md:from-[#0c0c0e] md:via-transparent md:to-transparent" />
            <nav className="absolute left-[65px] top-4 z-20 hidden h-12 items-center md:flex" aria-label="Secciones">
              <button onClick={() => navigateWithFade('discografia')} className="h-12 px-[18px] text-lg font-extrabold">Discografía</button>
              <button onClick={() => navigateWithFade('tienda')} className="h-12 px-[18px] text-lg font-extrabold">Tienda</button>
              <button onClick={() => navigateWithFade('club')} className="h-12 px-[18px] text-lg font-extrabold">Club de fans</button>
            </nav>
            <div className="absolute left-4 top-3 z-20 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full md:hidden"><img src="/band-mark.jpg" alt="Twenty One Pilots" className="h-full w-full object-cover" /></div>
            <p className="absolute right-4 top-5 z-20 text-sm font-extrabold text-white md:hidden">Preventa abierta</p>
            <div className="absolute left-4 right-4 top-[250px] z-10 md:relative md:left-auto md:right-auto md:top-auto md:mx-auto md:max-w-[1440px] md:px-20 md:pt-[145px]">
              <p className="font-display text-[24px] leading-none tracking-[0.04em] text-[#f4d23c] md:hidden">EL REENCUENTRO</p>
              <h1 className="font-display mt-6 whitespace-nowrap text-[40px] leading-none text-white md:mt-0 md:text-[96px]">TWENTY ONE PILOTS</h1>
              <p className="font-display hidden text-[38px] leading-[48px] tracking-[0.04em] text-[#f4d23c] md:mt-[112px] md:block">EL REENCUENTRO</p>
              <div className="mt-[46px] md:mt-[107px]">
                <p className="text-base font-extrabold text-white md:text-[20px]">Sábado 19 de junio de 2027, 20:00</p>
                <p className="mt-1 text-sm text-[#d4d4d8] md:text-base">Coliseo General Rumiñahui, Quito</p>
                <p className="mt-1 text-sm font-bold text-[#f4d23c] md:hidden">Quedan {TOTAL_AVAILABLE} entradas desde $80</p>
                <div className="mt-5 flex flex-col items-start gap-4 md:mt-[37px] md:flex-row md:items-center md:gap-6">
                  <button onClick={() => navigateWithFade('comprar')} className="h-[45px] w-[262px] rounded-[10px] bg-[#d62b24] text-base font-extrabold text-white hover:bg-[#b9231d] md:h-[72px] md:w-[350px] md:rounded-[14px] md:text-lg">Comprar entradas</button>
                  <p className="hidden text-sm font-semibold text-[#f2f2f2] md:block">Quedan {TOTAL_AVAILABLE} entradas<br /><span className="text-[#f4d23c]">desde $80</span></p>
                </div>
              </div>
            </div>
            <nav className="absolute left-[15px] right-[15px] top-[532px] z-20 md:hidden" aria-label="Secciones">
              {([['discografia', 'DISCOGRAFÍA'], ['tienda', 'TIENDA'], ['club', 'CLUB DE FANS']] as const).map(([id, label]) => (
                <button key={id} onClick={() => navigateWithFade(id)} className="flex h-[62px] w-full items-center justify-between border-t border-[#38383e] text-left font-display text-[28px] leading-none text-white">
                  {label}<span className="pr-1 text-[28px] text-[#f4d23c]">→</span>
                </button>
              ))}
            </nav>
            <p className="absolute left-[15px] top-[730px] w-[270px] text-center text-[11px] leading-[15px] text-[#8a8a92] md:left-20 md:top-[696px] md:w-auto md:text-left md:text-xs">Proyecto académico de la UDLA.<br className="md:hidden" /> Sitio ficticio. No es un sitio oficial.</p>
          </section>
        )}
        {page === 'comprar' && <PurchaseFlow onExit={() => navigateWithFade('inicio')} />}
        {page === 'discografia' && <DiscographySection detailExitKey={albumBackSignal} onDetailChange={setAlbumDetail} />}
        {page === 'tienda' && <MerchSection onAddToCart={addToCart} selectedProduct={selectedMerch} onSelectProduct={setSelectedMerch} />}
        {page === 'club' && <FanClubSection onNavigate={navigateWithFade} />}
        {page === 'carrito' && (
          <section className="relative mx-auto min-h-[calc(100svh-56px)] w-full max-w-[1440px] px-5 py-10 sm:px-8 md:min-h-[820px] md:py-12 md:pl-20 md:pr-[22px]">
            {cart.length === 0 ? (
              <div className="mx-auto flex max-w-[460px] flex-col items-center pt-16 text-center md:pt-[140px]">
                <div className="mb-7 flex h-24 w-24 items-center justify-center rounded-full bg-[#1c1c21]"><Trash2 className="h-10 w-10 text-[#a3a3aa]" /></div>
                <h1 className="font-display text-4xl text-white">Carrito vacío</h1>
                <p className="mt-3 text-base text-[#a3a3aa]">Todavía no agregas ninguna prenda.</p>
                <button onClick={() => navigateWithFade('tienda')} className="mt-8 h-[64px] w-full rounded-[14px] bg-[#d62b24] text-lg font-extrabold text-white">Ir a la tienda</button>
              </div>
            ) : (
              <div className="mx-auto grid w-full gap-8 md:grid-cols-[1fr_397px]">
                <div>
                  <h1 className="font-display mb-7 text-5xl text-white md:text-[64px]">TU CARRITO</h1>
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <article key={item.key} className="flex gap-4 border-b border-[#2e2e34] pb-5">
                        <img src={item.product.image} alt={item.product.name} className="h-28 w-28 object-contain bg-white md:h-[200px] md:w-[250px]" />
                        <div className="min-w-0 flex-1">
                          <h2 className="whitespace-pre-line text-lg font-extrabold leading-tight md:text-[26px]">{item.product.name.replace(' ', '\n')}</h2>
                          <div className="mt-2 flex items-center gap-2 text-sm"><span>Talla {item.size}</span><button onClick={() => changeSize(item, item.size === 'S' ? 'M' : item.size === 'M' ? 'L' : 'S')} className="font-bold text-[#f4d23c] underline">Cambiar talla</button></div>
                          <p className="mt-3 text-sm text-[#a3a3aa]">{item.qty} {item.qty === 1 ? 'prenda' : 'prendas'}</p>
                        </div>
                        <div className="flex flex-col items-end justify-between"><span className="font-bold">{formatMoney(item.product.price * item.qty)}</span><button onClick={() => removeFromCart(item.key)} aria-label={`Quitar ${item.product.name}`} className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1c1c21] text-[#a3a3aa]"><Trash2 className="h-4 w-4" /></button></div>
                      </article>
                    ))}
                  </div>
                </div>
                <aside className="h-fit rounded-2xl bg-[#16161a] p-6 md:mt-[48px] md:flex md:min-h-[690px] md:flex-col md:rounded-none md:bg-transparent md:p-0">
                  <h2 className="font-display text-2xl font-extrabold text-[#f4d23c] md:text-[32px]">Tu pedido</h2>
                  <div className="mt-6 space-y-4 text-sm md:mt-6 md:space-y-6 md:text-lg"><div className="flex justify-between"><span className="text-[#a3a3aa]">{cartCount} {cartCount === 1 ? 'prenda' : 'prendas'}</span><span>{formatMoney(cartTotal)}</span></div><div className="flex justify-between"><span className="text-[#a3a3aa]">Retiro en el coliseo</span><span>Gratis</span></div></div>
                  <div className="mt-8 flex items-center justify-between border-t border-[#2e2e34] pt-5 md:mt-5 md:pt-4"><span className="text-lg font-bold md:text-xl">Total</span><span className="font-display text-4xl text-[#f4d23c] md:text-[46px]">{formatMoney(cartTotal)}</span></div>
                  <div className="md:mt-auto">
                    <button onClick={() => { setLastOrderCount(cartCount); setCart([]); setPage('pedido-listo'); }} className="mt-6 h-[64px] w-full rounded-[14px] bg-[#d62b24] text-lg font-extrabold text-white md:mt-0">Finalizar pedido</button>
                    <button onClick={() => navigateWithFade('tienda')} className="mt-3 h-[64px] w-full rounded-[14px] bg-[#1c1c21] text-lg font-extrabold text-white">Seguir comprando</button>
                    <button onClick={() => setCart([])} className="mt-3 h-[64px] w-full rounded-[14px] bg-[#1c1c21] text-lg font-extrabold text-white">Quitar del carrito</button>
                  </div>
                </aside>
              </div>
            )}
            <p className="pointer-events-none absolute bottom-4 left-5 right-5 text-center text-[11px] leading-[15px] text-[#8a8a92] md:bottom-[36px] md:left-auto md:right-[120px] md:w-[280px] md:text-center md:text-xs">Proyecto académico de la UDLA.<br />Sitio ficticio. No es un sitio oficial.</p>
          </section>
        )}
        {page === 'pedido-listo' && (
          <section className="relative mx-auto flex min-h-[calc(100svh-56px)] max-w-[1440px] items-center overflow-hidden px-6 py-10 md:min-h-[820px] md:px-[80px]">
            <img src="/band-portrait.webp" alt="Twenty One Pilots" className="absolute inset-y-0 right-0 h-full w-full object-cover opacity-55 md:w-[48%]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0c0c0e] via-[#0c0c0e]/90 to-transparent" />
            <div className="relative z-10 max-w-[620px]">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f4d23c]">Pedido simulado. No se hizo ningún cobro.</p>
              <h1 className="font-display mt-4 text-5xl leading-[0.95] text-white md:text-[72px]">¡LISTO!</h1>
              <p className="mt-6 text-lg leading-7">Retira tus {lastOrderCount} {lastOrderCount === 1 ? 'prenda' : 'prendas'} el día del concierto en el Coliseo General Rumiñahui.</p>
              <button onClick={() => navigateWithFade('comprar')} className="mt-8 h-[64px] w-full rounded-[14px] bg-[#d62b24] text-lg font-extrabold text-white md:w-[400px]">Comprar entradas</button>
              <button onClick={() => navigateWithFade('inicio')} className="mt-3 h-[64px] w-full rounded-[14px] border border-white bg-[#1c1c21] text-lg font-extrabold text-white md:w-[400px]">Volver al inicio</button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
