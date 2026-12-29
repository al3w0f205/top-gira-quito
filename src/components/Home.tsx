import { TOTAL_AVAILABLE } from '../data/tourData';
import type { Page } from './SiteHeader';
import { AcademicFooter, BandMark } from './ui';

const SECTIONS: { id: Page; label: string }[] = [
  { id: 'discografia', label: 'Discografía' },
  { id: 'tienda', label: 'Tienda' },
  { id: 'club', label: 'Club de fans' },
];

export function Home({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return (
    <>
      {/* Celular (Figma 01 Inicio, 390 px) */}
      <section className="relative md:hidden">
        <div className="relative h-[506px] overflow-hidden">
          <img src="/hero-mobile.jpg" alt="Los dos integrantes de Twenty One Pilots: uno con gorra roja y ojos pintados, el otro cubriéndose la cara con las manos manchadas de negro" className="absolute inset-0 h-full w-full object-cover object-top" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,14,0)_40%,rgba(12,12,14,0.55)_70%,#0c0c0e_100%)]" />
          <div className="absolute left-5 top-[14px]"><BandMark size={40} /></div>
          <p className="absolute right-4 top-6 text-[15px] font-extrabold leading-[18px]">Preventa abierta</p>
          <p className="display absolute left-5 top-[340px] text-[26px] tracking-[0.1em] text-yellow">El reencuentro</p>
          <h1 className="display absolute left-5 right-5 top-[400px] whitespace-nowrap text-[47px] leading-[1.06]">Twenty One Pilots</h1>
        </div>
        <div className="px-5 pb-[18px] pt-[18px]">
          <div className="flex flex-col gap-[5px]">
            <p className="text-lg font-extrabold leading-[22px]">Sábado 19 de junio de 2027, 20:00</p>
            <p className="text-[15px] font-medium leading-[18px] text-muted">Coliseo General Rumiñahui, Quito</p>
            <p className="text-[15px] font-bold leading-[18px] text-yellow">Quedan {TOTAL_AVAILABLE} entradas desde $80</p>
          </div>
          <button type="button" onClick={() => onNavigate('comprar')} className="mt-5 h-[60px] w-full rounded-[14px] bg-red text-lg font-extrabold text-white transition hover:bg-[#bf241e]">Comprar entradas</button>
        </div>
        <nav aria-label="Secciones" className="px-5 pb-5 pt-[14px]">
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" onClick={() => onNavigate(s.id)} className="flex h-[82px] w-full items-center justify-between border-t-2 border-stone text-left">
              <span className="display text-[34px] leading-[44px]">{s.label}</span>
              <span aria-hidden="true" className="text-[26px] font-bold text-yellow">→</span>
            </button>
          ))}
          <AcademicFooter className="mt-4" />
        </nav>
      </section>

      {/* Computadora (Figma PC · Inicio, 1440 × 900) */}
      <section className="relative hidden min-h-[900px] overflow-hidden md:block">
        <div className="absolute inset-y-0 left-[41.667%] right-0">
          <img src="/hero-desktop.jpg" alt="Los dos integrantes de Twenty One Pilots: uno con gorra roja y ojos pintados, el otro cubriéndose la cara con las manos manchadas de negro" className="h-full w-full object-cover object-top" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,12,14,0)_75%,rgba(12,12,14,0.85)_100%)]" />
        </div>
        <div className="relative mx-auto max-w-[1440px] px-20 pb-16 pt-4">
          <nav aria-label="Secciones" className="-ml-[10px] flex h-12">
            {SECTIONS.map((s) => (
              <button key={s.id} type="button" onClick={() => onNavigate(s.id)} className="h-12 px-[18px] text-lg font-extrabold transition hover:text-yellow">{s.label}</button>
            ))}
          </nav>
          <h1 className="display mt-[80px] whitespace-nowrap text-[min(110px,7.6vw)] leading-[1.06] tracking-[0.005em]">Twenty One Pilots</h1>
          <p className="display mt-[96px] text-[min(62px,4.3vw)] tracking-[0.07em] text-yellow">El reencuentro</p>
          <p className="mt-[90px] text-[30px] font-extrabold leading-9">Sábado 19 de junio de 2027, 20:00</p>
          <p className="mt-[6px] text-xl font-semibold leading-6">Coliseo General Rumiñahui, Quito</p>
          <div className="mt-[30px] flex items-center gap-6">
            <button type="button" onClick={() => onNavigate('comprar')} className="h-[72px] w-[350px] rounded-[14px] bg-red text-lg font-extrabold text-white transition hover:bg-[#bf241e]">Comprar entradas</button>
            <p className="text-lg font-extrabold leading-[22px]">Quedan {TOTAL_AVAILABLE} entradas<br />desde $80</p>
          </div>
          <p className="mt-5 text-sm font-semibold leading-[17px]">Proyecto académico de la UDLA. Sitio ficticio, no oficial.</p>
        </div>
      </section>
    </>
  );
}
