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
