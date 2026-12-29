import { useState } from 'react';
import {
  Calendar,
  Disc3,
  MapPin,
  ShoppingBag,
  Ticket,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Header, type PageId } from './components/Header';
import { Footer } from './components/Footer';
import { PurchaseFlow } from './components/PurchaseFlow';
import { DiscographySection } from './components/DiscographySection';
import { MerchSection } from './components/MerchSection';
import { FanClubSection } from './components/FanClubSection';
import {
  EVENT_INFO,
  TOTAL_AVAILABLE,
  formatMoney,
  type MerchProduct,
} from './data/tourData';

interface CartItem {
  key: string;
  product: MerchProduct;
  size: string;
  qty: number;
}

export function App() {
  const [page, setPage] = useState<PageId>('inicio');
  const [isExiting, setIsExiting] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const navigateWithFade = (next: PageId) => {
    if (next === page) return;
    setIsExiting(true);
    window.setTimeout(() => {
      setPage(next);
      setIsExiting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 160);
  };

  const addToCart = (product: MerchProduct, size: string) => {
    const key = `${product.id}-${size}`;
    setCart((prev) => {
      const exists = prev.find((i) => i.key === key);
      if (exists) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { key, product, size, qty: 1 }];
    });
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#0c0c0e] text-[#f2f2f2]">
      <Header
        activePage={page}
        onNavigate={navigateWithFade}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main
        key={page}
        className={`flex-1 ${isExiting ? 'anim-fade-out' : 'anim-fade-in'}`}
      >
        {page === 'inicio' && (
          <section className="relative overflow-hidden">
            {/* Poster-style Hero grounded in Figma Clancy identity */}
            <div className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-18">
              <div className="anim-fade-in anim-stagger-1 border-l-4 border-[#d62b24] pl-5 sm:pl-7">
                <p className="text-sm font-semibold text-[#f4d23c] sm:text-base">
                  Quedan {TOTAL_AVAILABLE} entradas disponibles en preventa
                </p>
                <h1 className="font-display mt-2 text-6xl leading-[0.94] text-white sm:text-8xl lg:text-[112px]">
                  EL REENCUENTRO
                </h1>
                <p className="mt-2 font-display text-3xl tracking-wide text-[#f4d23c] sm:text-5xl">
                  QUITO · 19 JUN 2027
                </p>
              </div>

              <p className="anim-fade-in anim-stagger-2 mt-6 max-w-xl text-base leading-relaxed text-[#d4d4d8] sm:text-lg">
                Una sola fecha en Ecuador. Elige tu zona directo en el mapa del Coliseo General
                Rumiñahui y asegura tus entradas en menos de 60 segundos.
              </p>

              <div className="anim-fade-in anim-stagger-2 mt-6 flex flex-wrap gap-3 text-sm font-semibold text-[#f2f2f2]">
                <span className="inline-flex items-center gap-2 rounded-lg border border-[#2e2e34] bg-[#16161a] px-3.5 py-2">
                  <Calendar className="h-4 w-4 text-[#f4d23c]" />
                  {EVENT_INFO.date}
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg border border-[#2e2e34] bg-[#16161a] px-3.5 py-2">
                  <MapPin className="h-4 w-4 text-[#d62b24]" />
                  {EVENT_INFO.venue}
                </span>
              </div>

              <div className="anim-fade-in anim-stagger-3 mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => navigateWithFade('comprar')}
                  className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-xl bg-[#d62b24] px-8 text-lg font-extrabold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#b9231d] active:scale-[0.98]"
                >
                  <Ticket className="h-5 w-5" />
                  Comprar entradas
                </button>
                <button
                  onClick={() => navigateWithFade('discografia')}
                  className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-xl border border-[#2e2e34] bg-[#16161a] px-7 text-base font-bold text-[#f2f2f2] transition duration-200 hover:-translate-y-0.5 hover:border-[#f4d23c] active:scale-[0.98]"
                >
                  <Disc3 className="h-5 w-5 text-[#f4d23c]" />
                  Explorar discografía
                </button>
              </div>

              {/* Clean section links strip */}
              <div className="anim-fade-in anim-stagger-4 mt-14 grid gap-px overflow-hidden rounded-xl border border-[#2e2e34] bg-[#2e2e34] sm:grid-cols-3">
                <button
                  onClick={() => navigateWithFade('discografia')}
                  className="bg-[#16161a] p-5 text-left transition duration-200 hover:bg-[#1c1c21]"
                >
                  <Disc3 className="h-5 w-5 text-[#f4d23c]" />
                  <h2 className="font-display mt-3 text-2xl text-white">Discografía</h2>
                  <p className="mt-1 text-xs text-[#a3a3aa]">
                    Álbumes y vista previa simulada de 30 s.
                  </p>
                </button>
                <button
                  onClick={() => navigateWithFade('tienda')}
                  className="bg-[#16161a] p-5 text-left transition duration-200 hover:bg-[#1c1c21]"
                >
                  <ShoppingBag className="h-5 w-5 text-[#d62b24]" />
                  <h2 className="font-display mt-3 text-2xl text-white">Tienda de merch</h2>
                  <p className="mt-1 text-xs text-[#a3a3aa]">
                    4 productos oficiales con tallas y carrito.
                  </p>
                </button>
                <button
                  onClick={() => navigateWithFade('club')}
                  className="bg-[#16161a] p-5 text-left transition duration-200 hover:bg-[#1c1c21]"
                >
                  <Users className="h-5 w-5 text-[#f4d23c]" />
                  <h2 className="font-display mt-3 text-2xl text-white">Club de fans</h2>
                  <p className="mt-1 text-xs text-[#a3a3aa]">
                    Registro con validación en tiempo real.
                  </p>
                </button>
              </div>
            </div>
          </section>
        )}

        {page === 'comprar' && <PurchaseFlow onExit={() => navigateWithFade('inicio')} />}
        {page === 'discografia' && <DiscographySection />}
        {page === 'tienda' && <MerchSection onAddToCart={addToCart} />}
        {page === 'club' && <FanClubSection />}
      </main>

      <Footer />

      {/* Cart Drawer */}
      {cartOpen && (
        <div
          className="anim-backdrop fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Carrito de tienda"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <div className="anim-drawer flex h-full w-full max-w-sm flex-col border-l border-[#2e2e34] bg-[#16161a] p-5">
            <div className="flex items-center justify-between border-b border-[#222228] pb-4">
              <h2 className="font-display text-2xl text-white">CARRITO ({cartCount})</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1c1c21] text-white"
                aria-label="Cerrar carrito"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto py-4">
              {cart.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#a3a3aa]">
                  Tu carrito de merchandising está vacío.
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#2e2e34] bg-[#0c0c0e] p-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{item.product.name}</p>
                      <p className="text-xs text-[#a3a3aa]">
                        Talla: {item.size} · Cant.: {item.qty}
                      </p>
                      <p className="mt-1 text-sm font-black text-[#f4d23c]">
                        {formatMoney(item.product.price * item.qty)}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.key)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1c1c21] text-[#a3a3aa] hover:text-[#d62b24]"
                      aria-label={`Quitar ${item.product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-[#222228] pt-4">
              <div className="mb-3 flex justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-[#f4d23c]">{formatMoney(cartTotal)}</span>
              </div>
              <button
                disabled={cart.length === 0}
                onClick={() => {
                  alert(`Pedido de merch simulado confirmado por ${formatMoney(cartTotal)}.`);
                  setCart([]);
                  setCartOpen(false);
                }}
                className="min-h-[48px] w-full rounded-xl bg-[#d62b24] font-bold text-white disabled:opacity-40"
              >
                Finalizar pedido (simulado)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
