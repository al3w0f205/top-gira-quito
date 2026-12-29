import { ArrowLeft, ShoppingBag } from 'lucide-react';

export type PageId = 'inicio' | 'comprar' | 'discografia' | 'tienda' | 'club' | 'carrito' | 'pedido-listo';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  cartCount: number;
  onOpenCart: () => void;
  onBack?: () => void;
}

const LINKS: { id: PageId; label: string }[] = [
  { id: 'discografia', label: 'Discografía' },
  { id: 'tienda', label: 'Tienda' },
  { id: 'club', label: 'Club de fans' },
];

export function Header({ activePage, onNavigate, cartCount, onOpenCart, onBack }: HeaderProps) {
  const inStore = activePage === 'tienda' || activePage === 'carrito';
  const backTarget: PageId = activePage === 'carrito' ? 'tienda' : activePage === 'pedido-listo' ? 'inicio' : 'inicio';

  return (
    <header className="relative z-40 h-14 border-b border-[#222228] bg-[#0c0c0e] md:h-20">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-2 md:px-8">
        <div className="flex min-w-0 items-center gap-4 md:gap-4">
          <button onClick={() => onBack ? onBack() : onNavigate(backTarget)} aria-label="Volver" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1c1c21] text-[#f2f2f2]">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <button onClick={() => onNavigate('inicio')} aria-label="Ir al inicio" className="hidden h-11 w-11 shrink-0 overflow-hidden rounded-full md:block">
            <img src="/band-mark.jpg" alt="Twenty One Pilots" className="h-full w-full object-cover" />
          </button>
          <nav className="hidden items-center md:flex" aria-label="Secciones">
            {LINKS.map((item) => (
              <button key={item.id} onClick={() => onNavigate(item.id)} className={`h-12 px-[18px] text-[18px] font-extrabold transition ${activePage === item.id ? 'text-[#f4d23c]' : 'text-[#f2f2f2] hover:text-[#f4d23c]'}`}>
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {inStore ? (
          <button onClick={onOpenCart} className="flex h-[52px] min-w-[104px] items-center justify-center gap-2 rounded-xl bg-[#1c1c21] px-4 text-sm font-extrabold text-[#f2f2f2] md:min-w-[160px] md:px-5 md:text-[17px]">
            <ShoppingBag className="h-5 w-5 md:hidden" />Carrito ({cartCount})
          </button>
        ) : (
          <button onClick={() => onNavigate('comprar')} className="h-[52px] min-w-[104px] rounded-xl bg-[#d62b24] px-4 text-sm font-extrabold text-white hover:bg-[#b9231d] md:min-w-[160px] md:px-5 md:text-[17px]">Entradas</button>
        )}
      </div>
    </header>
  );
}
