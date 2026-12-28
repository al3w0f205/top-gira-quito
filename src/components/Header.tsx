import { ShoppingBag, Menu, X } from 'lucide-react';
import { useState } from 'react';

export type PageId = 'inicio' | 'comprar' | 'discografia' | 'tienda' | 'club';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'comprar', label: 'Entradas' },
  { id: 'discografia', label: 'Discografía' },
  { id: 'tienda', label: 'Tienda' },
  { id: 'club', label: 'Club de fans' },
];

export function Header({ activePage, onNavigate, cartCount, onOpenCart }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (id: PageId) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#222228] bg-[#0c0c0e]/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          onClick={() => go('inicio')}
          className="flex min-h-[44px] items-center gap-3 text-left"
          aria-label="Ir al inicio de Twenty One Pilots El reencuentro"
        >
          {/* Custom minimal band emblem SVG */}
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#d62b24] bg-[#16161a]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path
                d="M6 5v14M10 12h6M18 5l-3.5 14"
                stroke="#d62b24"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div>
            <p className="font-display text-lg leading-none tracking-wide text-[#f2f2f2]">
              TWENTY ONE PILOTS
            </p>
            <p className="text-[11px] font-medium text-[#a3a3aa]">El reencuentro · Quito</p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`min-h-[44px] rounded-xl px-4 text-sm font-semibold transition ${
                  item.id === 'comprar'
                    ? 'ml-2 bg-[#d62b24] text-white hover:bg-[#b9231d]'
                    : isActive
                      ? 'bg-[#1c1c21] text-[#f4d23c]'
                      : 'text-[#d4d4d8] hover:bg-[#16161a] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            onClick={onOpenCart}
            className="relative ml-2 flex h-11 w-11 items-center justify-center rounded-xl border border-[#2e2e34] bg-[#16161a] text-[#f2f2f2] hover:border-[#f4d23c]"
            aria-label={`Abrir carrito de tienda (${cartCount} productos)`}
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f4d23c] px-1 text-[11px] font-black text-[#0c0c0e]">
                {cartCount}
              </span>
            )}
          </button>
        </nav>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={onOpenCart}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#2e2e34] bg-[#16161a] text-[#f2f2f2]"
            aria-label={`Abrir carrito de tienda (${cartCount} productos)`}
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f4d23c] px-1 text-[11px] font-black text-[#0c0c0e]">
                {cartCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2e2e34] bg-[#16161a] text-[#f2f2f2]"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <nav
          className="border-t border-[#222228] bg-[#0c0c0e] px-4 py-3 md:hidden"
          aria-label="Menú móvil"
        >
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 text-left text-base font-bold ${
                  item.id === 'comprar'
                    ? 'bg-[#d62b24] text-white'
                    : activePage === item.id
                      ? 'bg-[#1c1c21] text-[#f4d23c]'
                      : 'bg-[#16161a] text-[#f2f2f2]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
