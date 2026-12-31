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
      <section className="relative lg:hidden">
        <div className="relative h-[clamp(506px,66vw,720px)] overflow-hidden">
          <img src="/hero-mobile.webp" alt="Los dos integrantes de Twenty One Pilots: uno con gorra roja y ojos pintados, el otro cubriéndose la cara con las manos manchadas de negro" className="absolute inset-0 h-full w-full object-cover object-top sm:object-[50%_38%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,14,0)_40%,rgba(12,12,14,0.55)_70%,#0c0c0e_100%)]" />
          <div className="absolute left-[5.1vw] right-[4vw] top-[14px] flex items-center justify-between">
            <BandMark size={40} />
            <p className="text-[15px] font-extrabold leading-[18px]">Preventa abierta</p>
          </div>
          {/* Anclados abajo: nunca se cruzan, sea cual sea el ancho */}
          <div className="absolute inset-x-[5.1vw] bottom-[22px] flex flex-col gap-[clamp(14px,4vw,28px)]">
            <p className="display text-[min(6.6vw,44px)] tracking-[0.1em] text-yellow">El reencuentro</p>
            <h1 className="display whitespace-nowrap text-[min(12vw,92px)] leading-[1.04]">Twenty One Pilots</h1>
          </div>
        </div>
        <div className="mx-auto max-w-[720px] px-[5.1vw] pb-[18px] pt-[18px] sm:px-5">
          <div className="flex flex-col gap-[5px]">
            <p className="text-lg font-extrabold leading-[22px]">Sábado 19 de junio de 2027, 20:00</p>
            <p className="text-[15px] font-medium leading-[18px] text-muted">Coliseo General Rumiñahui, Quito</p>
            <p className="text-[15px] font-bold leading-[18px] text-yellow">Quedan {TOTAL_AVAILABLE} entradas desde $80</p>
          </div>
          <button type="button" onClick={() => onNavigate('comprar')} className="mt-5 h-[60px] w-full rounded-[14px] bg-red text-lg font-extrabold text-white transition btn-red">Comprar entradas</button>
        </div>
        <nav aria-label="Secciones" className="mx-auto max-w-[720px] px-[5.1vw] pb-5 pt-[14px] sm:px-5">
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" onClick={() => onNavigate(s.id)} className="group flex h-[82px] w-full items-center justify-between border-t-2 border-stone text-left transition hover:text-yellow">
              <span className="display text-[34px] leading-[44px]">{s.label}</span>
              <span aria-hidden="true" className="text-[26px] font-bold text-yellow transition-transform duration-200 group-hover:translate-x-1.5">→</span>
            </button>
          ))}
          <AcademicFooter className="mt-4" />
        </nav>
      </section>

      {/* Computadora (Figma PC · Inicio). La foto empieza en la mitad y el texto se ajusta a su columna: nada se solapa. */}
      <section className="relative hidden min-h-[max(100svh,640px)] overflow-hidden lg:block">
        <div className="absolute inset-y-0 left-1/2 right-0">
          <img src="/hero-desktop.webp" alt="Los dos integrantes de Twenty One Pilots: uno con gorra roja y ojos pintados, el otro cubriéndose la cara con las manos manchadas de negro" className="h-full w-full object-cover object-top" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,12,14,0.35)_0%,rgba(12,12,14,0)_14%,rgba(12,12,14,0)_78%,rgba(12,12,14,0.85)_100%)]" />
        </div>
        <div className="relative flex min-h-[max(100svh,640px)] w-1/2 flex-col pb-12 pl-[clamp(40px,5.6vw,80px)] pr-[clamp(32px,3.4vw,56px)] pt-4">
          <nav aria-label="Secciones" className="-ml-[18px] flex h-12">
            {SECTIONS.map((s) => (
              <button key={s.id} type="button" onClick={() => onNavigate(s.id)} className="h-12 px-[18px] text-lg font-extrabold transition link-nav hover:text-yellow">{s.label}</button>
            ))}
          </nav>
          <div className="flex flex-1 flex-col justify-center py-8">
            <h1 className="display whitespace-nowrap text-[min(5.5vw,104px)] leading-[1.04]">Twenty One Pilots</h1>
            <p className="display mt-[clamp(28px,6vh,64px)] text-[min(3.3vw,58px)] tracking-[0.07em] text-yellow">El reencuentro</p>
            <p className="mt-[clamp(32px,7vh,72px)] text-[clamp(22px,2.05vw,30px)] font-extrabold leading-[1.2]">Sábado 19 de junio de 2027, 20:00</p>
            <p className="mt-[6px] text-[clamp(16px,1.4vw,20px)] font-semibold">Coliseo General Rumiñahui, Quito</p>
            <div className="mt-[30px] flex flex-wrap items-center gap-x-6 gap-y-4">
              <button type="button" onClick={() => onNavigate('comprar')} className="h-[72px] w-[min(350px,100%)] rounded-[14px] bg-red text-lg font-extrabold text-white transition btn-red">Comprar entradas</button>
              <p className="text-lg font-extrabold leading-[22px]">Quedan {TOTAL_AVAILABLE} entradas<br />desde $80</p>
            </div>
            <p className="mt-5 text-sm font-semibold leading-[17px]">Proyecto académico de la UDLA. Sitio ficticio, no oficial.</p>
          </div>
        </div>
      </section>
    </>
  );
}
