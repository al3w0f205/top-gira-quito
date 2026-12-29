import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function AcademicFooter({ className = '' }: { className?: string }) {
  return (
    <p className={`flex flex-col gap-[2px] text-center text-dim ${className}`}>
      <span className="text-[13px] font-bold leading-4">Proyecto académico de la UDLA</span>
      <span className="text-xs font-medium leading-[15px]">Sitio ficticio. No es un sitio oficial.</span>
    </p>
  );
}

export function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-card transition hover:bg-stone"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5M11 5l-7 7 7 7" />
      </svg>
    </button>
  );
}

export function BandMark({ size = 44 }: { size?: number }) {
  return <img src="/marca.png" alt="Logo de Twenty One Pilots" width={size} height={size} className="shrink-0" style={{ width: size, height: size }} />;
}

type BtnVariant = 'red' | 'dark' | 'outline';
const BTN: Record<BtnVariant, string> = {
  red: 'bg-red text-white hover:bg-[#bf241e]',
  dark: 'bg-card text-ink hover:bg-stone',
  outline: 'border-2 border-white bg-card text-ink hover:bg-stone',
};

export function Btn({
  children, onClick, variant = 'red', className = '', disabled, type = 'button', rounded = true,
}: {
  children: ReactNode; onClick?: () => void; variant?: BtnVariant; className?: string; disabled?: boolean; type?: 'button' | 'submit'; rounded?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center text-lg font-extrabold transition disabled:opacity-40 ${rounded ? 'rounded-[14px]' : ''} ${BTN[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * Título que ocupa exactamente el ancho de su caja, como los títulos-imagen del Figma
 * (se ajusta al cargar la fuente y al cambiar el tamaño de la ventana).
 */
export function FitTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLHeadingElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const fit = () => {
      const b = box.current, t = text.current;
      if (!b || !t) return;
      t.style.fontSize = '100px';
      const w = t.getBoundingClientRect().width;
      if (w > 0) t.style.fontSize = `${Math.min(300, (100 * b.clientWidth) / w)}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [children]);
  return (
    <h1 ref={box} className={`display text-center ${className}`}>
      <span ref={text} className="inline-block whitespace-nowrap">{children}</span>
    </h1>
  );
}

/**
 * Foto de la banda de fondo, oscurecida y fundida hacia el negro para que el texto encima se lea.
 * El contenedor padre debe tener `relative isolate`.
 */
export function Backdrop({ src, className = '', imgClassName = '', opacity = 0.45, fade = 'down' }: {
  src: string; className?: string; imgClassName?: string; opacity?: number; fade?: 'down' | 'up';
}) {
  const shade = fade === 'down'
    ? 'bg-[linear-gradient(180deg,rgba(12,12,14,0.55)_0%,rgba(12,12,14,0.15)_35%,rgba(12,12,14,0.7)_72%,#0c0c0e_100%)]'
    : 'bg-[linear-gradient(0deg,rgba(12,12,14,0.35)_0%,rgba(12,12,14,0.2)_35%,rgba(12,12,14,0.75)_72%,#0c0c0e_100%)]';
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute -z-10 overflow-hidden ${className}`}>
      <img src={src} alt="" className={`h-full w-full object-cover ${imgClassName}`} style={{ opacity }} />
      <div className={`absolute inset-0 ${shade}`} />
    </div>
  );
}
