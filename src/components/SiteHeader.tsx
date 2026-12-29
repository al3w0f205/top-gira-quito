import { BackButton, BandMark } from './ui';

export type Page = 'inicio' | 'comprar' | 'discografia' | 'tienda' | 'carrito' | 'club';

const LINKS: { id: Page; label: string }[] = [
  { id: 'discografia', label: 'Discografía' },
  { id: 'tienda', label: 'Tienda' },
  { id: 'club', label: 'Club de fans' },
];

interface Props {
  active: Page;
  onNavigate: (page: Page) => void;
  onBack: () => void;
  /** Botón de la derecha: "Entradas" o "Carrito (n)" */
  action: { label: string; onClick: () => void };
}

export function SiteHeader({ active, onNavigate, onBack, action }: Props) {
  const current = active === 'carrito' ? 'tienda' : active;
  return (
    <header className="flex h-16 items-center justify-between gap-3 pl-2 pr-3 md:h-[84px] md:pl-8 md:pr-10">
      <div className="flex items-center gap-4">
        <BackButton onClick={onBack} label="Volver" />
        <span className="hidden md:block"><BandMark /></span>
        <nav aria-label="Secciones" className="hidden gap-[10px] md:flex">
          {LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              aria-current={current === link.id ? 'page' : undefined}
              className={`h-12 px-[18px] text-lg font-extrabold transition link-nav hover:text-yellow ${current === link.id ? 'text-yellow' : 'text-ink'}`}
            >
              {link.label}
            </button>
          ))}
        </nav>
      </div>
      <button
        type="button"
        onClick={action.onClick}
        className="h-11 w-[130px] rounded-xl bg-card text-[15px] font-extrabold transition btn-dark md:h-[52px] md:w-40 md:text-[17px]"
      >
        {action.label}
      </button>
    </header>
  );
}
