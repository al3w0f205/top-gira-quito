import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import {
  EVENT_INFO,
  TOTAL_AVAILABLE,
  ZONES,
  formatMoney,
  formatTime,
  type ZoneId,
} from '../data/tourData';
import { VenueMap } from './VenueMap';

type Step = 1 | 2 | 3 | 4;
type ErrorState = 'none' | 'sold-out' | 'payment-failed' | 'expired';

interface PurchaseFlowProps {
  onExit: () => void;
}

interface PaymentForm {
  email: string;
}

export function PurchaseFlow({ onExit }: PurchaseFlowProps) {
  const [step, setStep] = useState<Step>(1);
  const [stepExiting, setStepExiting] = useState(false);
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId | null>(null);
  const [quantity, setQuantity] = useState<number>(2);
  const [secondsLeft, setSecondsLeft] = useState<number>(EVENT_INFO.reservationSeconds);
  const [errorState, setErrorState] = useState<ErrorState>('none');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<string | null>(null);
  const [simulateFailure] = useState(() => new URLSearchParams(window.location.search).get('error') === 'pago');
  const [soldOutZoneName, setSoldOutZoneName] = useState('General Dema');

  const [form, setForm] = useState<PaymentForm>({ email: '' });
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const selectedZone = useMemo(
    () => ZONES.find((z) => z.id === selectedZoneId) ?? ZONES[3],
    [selectedZoneId],
  );

  // Real reservation countdown timer (pauses on confirmation)
  useEffect(() => {
    if (confirmedOrder || errorState === 'expired') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setErrorState('expired');
          setShowConfirmModal(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [confirmedOrder, errorState]);

  const totalFinal = selectedZone.price * quantity;
  const subtotal = totalFinal / (1 + EVENT_INFO.ivaRate);
  const iva = totalFinal - subtotal;
  const progressPct = confirmedOrder ? 100 : (step / 4) * 100;

  const formErrors = useMemo(() => {
    const errs: Partial<Record<keyof PaymentForm, string>> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Ingresa un correo electrónico válido.';
    }
    return errs;
  }, [form]);

  const isFormValid = Object.keys(formErrors).length === 0;

  const goToStep = (next: Step) => {
    if (next === step) return;
    setStepExiting(true);
    window.setTimeout(() => {
      setStep(next);
      setStepExiting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 150);
  };

  const handleSelectZone = (zoneId: ZoneId) => {
    const z = ZONES.find((item) => item.id === zoneId);
    if (!z) return;
    if (z.soldOut) {
      setSoldOutZoneName(z.name);
      setErrorState('sold-out');
      return;
    }
    setErrorState('none');
    setSelectedZoneId(zoneId);
    // Keep existing quantity capped to stock/max (matching Figma section 16)
    setQuantity((prev) => Math.min(Math.max(1, prev), z.maxPerOrder, z.available));
    goToStep(2);
  };

  const handleBack = () => {
    if (errorState !== 'none') {
      setErrorState('none');
      return;
    }
    if (step === 1) {
      onExit();
    } else {
      goToStep((step - 1) as Step);
    }
  };

  const handleRestartReservation = () => {
    setSecondsLeft(EVENT_INFO.reservationSeconds);
    setErrorState('none');
    setStep(1);
    setConfirmedOrder(null);
  };

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true });
    if (!isFormValid) return;
    setShowConfirmModal(true);
  };

  const handlePayNow = () => {
    setShowConfirmModal(false);
    if (simulateFailure) {
      setErrorState('payment-failed');
      return;
    }
    const code = `TOP-${Math.floor(100000 + Math.random() * 900000)}`;
    setConfirmedOrder(code);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const timerUrgent = secondsLeft <= 60;

  return (
    <div className="min-h-screen bg-[#0c0c0e] pb-24 md:pb-0">
      {/* Top Flow Header (matches Figma Version A Encabezado) */}
      {errorState === 'none' && !confirmedOrder && !showConfirmModal && <div className="sticky top-0 z-30 border-b border-[#222228] bg-[#0c0c0e]/95 backdrop-blur">
        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-3 px-4 md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1c1c21] text-[#f2f2f2] transition hover:bg-[#2a2a32]"
              aria-label="Volver al paso anterior"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <img src="/band-mark.jpg" alt="" className="hidden h-10 w-10 rounded-full object-cover sm:block" />
            <div className="sm:ml-2">
              <p className="text-sm font-extrabold text-[#f2f2f2] sm:text-lg">El reencuentro, Quito</p>
              <p className="text-[11px] font-semibold text-[#a3a3aa] sm:text-xs">
                Sábado 19 de junio de 2027, 20:00 · Coliseo General Rumiñahui
              </p>
            </div>
          </div>

          <div className="hidden min-w-[300px] md:block">
            <p className="text-sm font-extrabold text-white">Paso {step} de 4</p>
            <p className="text-xs text-[#a3a3aa]">{step === 1 ? `Quedan ${TOTAL_AVAILABLE} en total` : `Quedan ${selectedZone.available} en ${selectedZone.name}`}</p>
          </div>

          {!confirmedOrder && (
            <div
              className={`flex min-w-[88px] flex-col items-center justify-center rounded-xl px-3 py-1.5 text-center transition ${
                timerUrgent ? 'animate-pulse bg-[#d62b24] text-white' : 'bg-[#f4d23c] text-[#0c0c0e]'
              }`}
              aria-live="polite"
              aria-label={`Tiempo restante de reserva: ${formatTime(secondsLeft)}`}
            >
              <span className="text-[10px] font-bold uppercase leading-none">Reserva</span>
              <span className="mt-1 text-lg font-black leading-none tabular-nums">{formatTime(secondsLeft)}</span>
            </div>
          )}
        </div>

        <div className="h-3 w-full bg-[#1c1c21]">
          <div className="h-full bg-[#d62b24] transition-all duration-300" style={{ width: `${progressPct}%` }} />
        </div>
      </div>}

      <div className={`${errorState !== 'none' || confirmedOrder || showConfirmModal ? 'w-full px-0 pt-0' : 'mx-auto max-w-[1440px] px-5 pt-6 sm:px-8 md:pt-[72px] md:pl-20 md:pr-[45px]'}`}>
        {errorState !== 'none' && (
          <section className="relative flex min-h-[calc(100svh-0px)] overflow-hidden bg-[#0c0c0e]">
            <img src="/concert.jpg" alt="Twenty One Pilots en concierto" className="absolute inset-y-0 left-0 h-full w-full object-cover md:w-[54%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e] via-[#0c0c0e]/60 to-[#0c0c0e]/10 md:bg-gradient-to-r md:from-transparent md:via-[#0c0c0e]/35 md:to-[#0c0c0e]" />
            <div className="relative z-10 ml-auto flex w-full flex-col justify-center px-6 py-16 md:w-[46%] md:px-[64px]">
              <h1 className="font-display text-5xl leading-[0.94] text-white md:text-[76px]">
                {errorState === 'sold-out' ? 'ZONA AGOTADA' : errorState === 'payment-failed' ? 'EL PAGO NO PASÓ' : 'SE ACABÓ EL TIEMPO'}
              </h1>
              <p className="mt-5 max-w-[460px] text-lg font-bold leading-7 text-[#f2f2f2]">
                {errorState === 'sold-out' ? `${soldOutZoneName} ya no tiene entradas. Tribuna Clancy es la opción más cercana en precio.` : errorState === 'payment-failed' ? 'No se hizo ningún cobro. Tus entradas siguen reservadas.' : 'Tu reserva de 5 minutos terminó, pero todavía hay entradas.'}
              </p>
              <div className="mt-8 max-w-[460px] space-y-3 rounded-xl bg-[#16161a] p-5">
                <div className="flex justify-between gap-4 text-base"><span className="text-[#a3a3aa]">{errorState === 'expired' ? 'Tu selección' : errorState === 'sold-out' ? 'Disponibles' : `${selectedZone.name}, ${quantity} ${quantity === 1 ? 'entrada' : 'entradas'}`}</span><span className="font-extrabold text-[#f4d23c]">{errorState === 'expired' ? `${quantity} entradas` : errorState === 'sold-out' ? `Quedan ${ZONES[3].available}` : formatMoney(totalFinal)}</span></div>
                {errorState !== 'expired' && <div className="flex justify-between gap-4 text-base"><span className="text-[#a3a3aa]">Tu reserva</span><span className="font-extrabold text-[#f4d23c]">{formatTime(secondsLeft)}</span></div>}
              </div>
              <button onClick={() => errorState === 'expired' ? handleRestartReservation() : errorState === 'sold-out' ? handleSelectZone('tribuna') : setErrorState('none')} className="mt-7 h-[64px] max-w-[460px] rounded-[14px] bg-[#d62b24] text-lg font-extrabold text-white">
                {errorState === 'expired' ? 'Reservar de nuevo' : errorState === 'sold-out' ? 'Elegir Tribuna Clancy' : 'Intentar de nuevo'}
              </button>
              <button onClick={() => { setErrorState('none'); if (errorState !== 'sold-out') setStep(3); }} className="mt-4 h-[64px] max-w-[460px] rounded-[14px] border border-white bg-[#1c1c21] text-lg font-extrabold text-white">
                {errorState === 'expired' ? 'Ver otras zonas' : errorState === 'sold-out' ? 'Ver todas las zonas' : 'Revisar mi pedido'}
              </button>
              <p className="mt-12 text-center text-xs text-[#8a8a92] md:text-left">Proyecto académico de la UDLA · Sitio ficticio. No es un sitio oficial.</p>
            </div>
          </section>
        )}

        {confirmedOrder && errorState === 'none' && (
          <section className="relative mx-auto flex min-h-[100svh] max-w-[1440px] overflow-hidden bg-[#0c0c0e]">
            <img src="/confirmation-figure.jpg" alt="Twenty One Pilots" className="absolute inset-y-0 right-0 h-full w-full object-cover md:top-[40px] md:h-[893px] md:w-[560px]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0c0c0e] via-[#0c0c0e]/90 to-transparent" />
            <div className="relative z-10 w-full px-5 py-10 md:w-[65%] md:px-[80px] md:py-[60px]">
              <h1 className="font-display max-w-[720px] text-5xl leading-[0.9] text-white md:text-[84px]">NOS VEMOS<br />EN QUITO</h1>
              <div className="mt-8 flex flex-col gap-6 xl:flex-row xl:items-end">
                <div className="relative w-full max-w-[350px] rounded-[18px] border border-[#3a2626] bg-gradient-to-br from-[#1b1b20] to-[#3a1919] p-5">
                  <p className="font-display text-2xl text-white">{selectedZone.name}</p>
                  <p className="mt-4 text-lg font-black text-[#f4d23c]">{quantity} {quantity === 1 ? 'entrada' : 'entradas'}</p>
                  <p className="mt-2 text-xs leading-5 text-[#d4d4d8]">19 de junio de 2027 · 20:00<br />Coliseo General Rumiñahui</p>
                  <div className="absolute right-5 top-12"><SimulatedQR code={confirmedOrder} /></div>
                  <p className="mt-4 text-[10px] text-[#a3a3aa]">QR sin validez</p>
                </div>
                <div className="max-w-[280px] pb-2">
                  <h2 className="text-xl font-extrabold leading-7 text-white">Compra confirmada.<br />Enviamos tus entradas<br />a {form.email}</h2>
                  <p className="mt-4 text-sm font-bold text-[#f4d23c]">{confirmedOrder}</p>
                </div>
              </div>
              <button onClick={onExit} className="mt-8 h-[64px] w-full max-w-[330px] rounded-[14px] bg-[#1c1c21] text-lg font-extrabold text-white">Volver al inicio</button>
              <p className="mt-12 text-xs text-[#8a8a92]">Proyecto académico de la UDLA · Sitio ficticio. No es un sitio oficial.</p>
            </div>
          </section>
        )}

        {/* STEP 1: ELIGE TU ZONA (MAPA) */}
        {errorState === 'none' && !confirmedOrder && step === 1 && (
          <div
            className={`grid gap-8 lg:grid-cols-[840px_350px] lg:justify-between lg:items-start ${
              stepExiting ? 'anim-fade-out' : 'anim-fade-in'
            }`}
          >
            <div className="text-center">
              <h1 className="font-display text-5xl tracking-wide text-white sm:text-6xl md:text-[88px]">
                ELIGE TU ZONA
              </h1>
              <p className="mt-2 text-sm text-[#a3a3aa] sm:text-base">
                Toca una zona en el mapa del Coliseo General Rumiñahui. El precio es final.
              </p>

              <div className="mt-6">
                <VenueMap selectedZone={selectedZoneId} onSelectZone={handleSelectZone} />
              </div>

              <p className="mt-4 text-sm font-semibold text-[#f2f2f2]">
                Toca una zona. El precio ya incluye servicio e IVA.
              </p>
            </div>

            <aside className="hidden min-h-[716px] flex-col lg:flex">
              <h2 className="font-display text-[32px] font-extrabold text-[#f4d23c]">Tu pedido</h2>
              <div className="mt-4 flex justify-between text-base">
                <span className="text-[#a3a3aa]">Zona</span><span className="font-extrabold">Sin elegir</span>
              </div>
              <p className="mt-auto text-sm text-[#a3a3aa]">Elige una zona para continuar.</p>
              <p className="mt-4 text-center text-xs leading-[18px] text-[#8a8a92]">Proyecto académico de la UDLA<br />Sitio ficticio. No es un sitio oficial.</p>
            </aside>
          </div>
        )}

        {/* STEP 2: ¿CUÁNTAS ENTRADAS? */}
        {errorState === 'none' && !confirmedOrder && step === 2 && (
          <div
            className={`grid gap-8 lg:grid-cols-[840px_350px] lg:justify-between ${
              stepExiting ? 'anim-fade-out' : 'anim-fade-in'
            }`}
          >
            <div>
              <div>
                <h1 className="font-display text-5xl text-white sm:text-6xl md:text-[64px]">
                  ¿CUÁNTAS ENTRADAS?
                </h1>
              </div>

              <div className="mt-6">
                <div className="flex h-[220px] items-center justify-center gap-6 md:mt-[18px] md:h-[300px] md:justify-between md:px-[156px]">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Restar una entrada"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#1c1c21] text-white transition hover:bg-[#2a2a32] disabled:cursor-not-allowed disabled:opacity-35 md:h-[72px] md:w-[72px] md:translate-y-4"
                  >
                    <Minus className="h-6 w-6" />
                  </button>

                  <div className="min-w-[90px] text-center">
                    <span className="font-display text-[180px] leading-[0.9] text-white tabular-nums md:text-[280px]">
                      {quantity}
                    </span>
                  </div>

                  <button
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(selectedZone.maxPerOrder, selectedZone.available, q + 1),
                      )
                    }
                    disabled={quantity >= Math.min(selectedZone.maxPerOrder, selectedZone.available)}
                    aria-label="Sumar una entrada"
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#1c1c21] text-white transition hover:bg-[#2a2a32] disabled:cursor-not-allowed disabled:opacity-35 md:h-[72px] md:w-[72px] md:translate-y-4"
                  >
                    <Plus className="h-6 w-6" />
                  </button>
                </div>

                <p className="mt-7 text-center text-sm font-semibold text-[#f2f2f2] md:mt-8 md:text-lg">Máximo {selectedZone.maxPerOrder} por persona. Toca cuántas quieres.</p>
                {/* Quick selector pills */}
                <div className="mt-6 grid grid-cols-5 gap-2 md:mt-6 md:grid-cols-[repeat(5,88px)] md:justify-between md:gap-0">
                  {[1, 2, 3, 4, 5].map((n) => {
                    const active = quantity === n;
                    const disabled = n > selectedZone.available;
                    return (
                      <button
                        key={n}
                        disabled={disabled}
                        onClick={() => setQuantity(n)}
                        className={`flex min-h-[64px] flex-col items-center justify-center rounded-xl border text-center transition md:min-h-[88px] ${
                          active
                            ? 'border-[#f4d23c] bg-[#f2f2f2] text-[#0c0c0e]'
                            : 'border-[#2e2e34] bg-[#1c1c21] text-[#f2f2f2] hover:border-[#f4d23c]'
                        } disabled:opacity-35`}
                      >
                        <span className="text-xl font-black leading-none md:text-[30px]">{n}</span>
                        <span className="mt-1 text-[10px] font-semibold md:text-xs">
                          {n === 1 ? 'entrada' : 'entradas'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            <OrderSummaryPanel
              zoneName={selectedZone.name}
              quantity={quantity}
              subtotal={subtotal}
              iva={iva}
              totalFinal={totalFinal}
              mode="selection"
              ctaLabel="Continuar"
              onCta={() => goToStep(3)}
            />
          </div>
        )}

        {/* STEP 3: REVISA TU PEDIDO (con mini-mapa resaltado!) */}
        {errorState === 'none' && !confirmedOrder && step === 3 && (
          <div
            className={`grid gap-8 lg:grid-cols-[840px_350px] lg:justify-between ${
              stepExiting ? 'anim-fade-out' : 'anim-fade-in'
            }`}
          >
            <div>
              <h1 className="font-display text-5xl text-white sm:text-6xl md:text-[64px]">REVISA TU PEDIDO</h1>

              {/* Ticket Card (matches Figma Entrada card) */}
              <div className="ticket-notch relative mx-auto min-h-[355px] max-w-[525px] overflow-hidden rounded-3xl border border-[#3a2626] p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-4xl text-white sm:text-5xl">
                    {selectedZone.name.toUpperCase()}
                  </h2>
                  <button
                    onClick={() => goToStep(1)}
                    className="min-h-[48px] shrink-0 rounded-xl bg-[#1c1c21] px-5 text-sm font-extrabold text-[#f2f2f2] transition hover:bg-[#2a2a32]"
                  >
                    Cambiar
                  </button>
                </div>

                <div className="my-6 border-t-2 border-dashed border-white/15" />

                <div className="flex items-center justify-between gap-4">
                  <p className="text-2xl font-black text-white sm:text-3xl">
                    {quantity} {quantity === 1 ? 'entrada' : 'entradas'}
                  </p>
                  <button
                    onClick={() => goToStep(2)}
                    className="min-h-[48px] shrink-0 rounded-xl bg-[#1c1c21] px-5 text-sm font-extrabold text-[#f2f2f2] transition hover:bg-[#2a2a32]"
                  >
                    Cambiar
                  </button>
                </div>

                <p className="mt-6 text-sm font-semibold text-[#f2f2f2] sm:text-base">
                  {EVENT_INFO.date}
                  <br />
                  {EVENT_INFO.venue}
                </p>
              </div>

              {/* NEW: Highlighted mini-map card from Figma MCP update */}
              <div className="mx-auto w-full max-w-[525px]"><VenueMap selectedZone={selectedZoneId} compact /></div>

              {/* Mobile breakdown */}
              <div className="space-y-2 border-t border-[#222228] pt-4 lg:hidden">
                <div className="flex justify-between text-sm">
                  <span className="text-[#a3a3aa]">Entradas y servicio</span>
                  <span className="font-bold text-white">{formatMoney(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#a3a3aa]">IVA (15%)</span>
                  <span className="font-bold text-white">{formatMoney(iva)}</span>
                </div>
                <div className="flex justify-between border-t border-[#222228] pt-3 text-xl font-black">
                  <span className="text-white">Total final</span>
                  <span className="text-[#f4d23c]">{formatMoney(totalFinal)}</span>
                </div>
              </div>
            </div>

            <OrderSummaryPanel
              zoneName={selectedZone.name}
              quantity={quantity}
              subtotal={subtotal}
              iva={iva}
              totalFinal={totalFinal}
              mode="breakdown"
              ctaLabel="Ir a pagar"
              onCta={() => goToStep(4)}
            />
          </div>
        )}

        {/* STEP 4: PAGO */}
        {errorState === 'none' && !confirmedOrder && step === 4 && !showConfirmModal && (
          <form onSubmit={handleOpenConfirm} className={`grid gap-8 lg:grid-cols-[840px_350px] lg:justify-between ${stepExiting ? 'anim-fade-out' : 'anim-fade-in'}`} noValidate>
            <div className="space-y-[52px]">
              <div>
                <h1 className="font-display text-5xl text-white md:text-[64px]">PAGO SIMULADO</h1>
              </div>
              <div className="relative mt-[56px] max-w-[525px] rounded-2xl bg-[#1c1c21] p-6 md:p-8">
                <p className="text-lg font-extrabold text-white md:text-[22px]">Tarjeta de prueba</p>
                <img src="/band-mark.jpg" alt="" className="absolute right-6 top-6 hidden h-[72px] w-[72px] rounded-full object-cover md:block" />
                <p className="mt-[78px] font-mono text-2xl font-bold tracking-widest text-[#f4d23c] md:text-[36px]">•••• &nbsp;•••• &nbsp;•••• &nbsp;0000</p>
                <p className="mt-[54px] text-sm text-[#a3a3aa]">Simulación: no escribas datos reales</p>
              </div>
              <div className="mt-5 w-full max-w-[350px] md:ml-[57px]">
                <InputField label="Correo" id="email" type="email" placeholder="fan@ejemplo.com" value={form.email} error={touched.email ? formErrors.email : undefined} onChange={(value) => setForm((current) => ({ ...current, email: value }))} onBlur={() => setTouched({ email: true })} />
                <p className="mt-2 text-sm text-[#a3a3aa]">Aquí llegarán tus entradas</p>
              </div>
            </div>
            <OrderSummaryPanel zoneName={selectedZone.name} quantity={quantity} subtotal={subtotal} iva={iva} totalFinal={totalFinal} mode="selection" ctaLabel="Pagar" isSubmit disabled={!isFormValid} />
          </form>
        )}

        {showConfirmModal && errorState === 'none' && (
          <section className="relative mx-auto flex min-h-[100svh] max-w-[1440px] overflow-hidden bg-[#0c0c0e]">
            <img src="/concert.jpg" alt="Twenty One Pilots en concierto" className="absolute inset-y-0 left-0 h-full w-full object-cover md:w-[54%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e] via-[#0c0c0e]/70 to-transparent md:bg-gradient-to-r md:from-transparent md:via-[#0c0c0e]/50 md:to-[#0c0c0e]" />
            <div className="relative z-10 ml-auto flex w-full flex-col justify-center px-6 py-12 md:w-[46%] md:px-[80px]">
              <h1 className="font-display text-5xl leading-[0.94] text-white md:text-[76px]">¿CONFIRMAS?</h1>
              <p className="mt-7 text-xl font-extrabold text-white">{selectedZone.name}, {quantity} {quantity === 1 ? 'entrada' : 'entradas'}</p>
              <p className="font-display mt-2 text-6xl text-[#f4d23c] md:text-[84px]">{formatMoney(totalFinal).replace('.00', '')}</p>
              <p className="mt-4 text-base font-bold text-[#f2f2f2]">Quedan {selectedZone.available} · Tu reserva: {formatTime(secondsLeft)}</p>
              <button onClick={handlePayNow} className="mt-8 h-[72px] w-full max-w-[540px] rounded-[14px] bg-[#d62b24] text-lg font-extrabold text-white">Sí, pagar</button>
              <button onClick={() => setShowConfirmModal(false)} className="mt-4 h-[72px] w-full max-w-[540px] rounded-[14px] border border-white bg-[#1c1c21] text-lg font-extrabold text-white">Volver a revisar</button>
              <p className="mt-12 text-xs text-[#8a8a92]">Proyecto académico de la UDLA · Sitio ficticio. No es un sitio oficial.</p>
            </div>
          </section>
        )}
      </div>


    </div>
  );
}

interface OrderSummaryPanelProps {
  zoneName: string;
  quantity: number;
  subtotal: number;
  iva: number;
  totalFinal: number;
  mode: 'selection' | 'breakdown';
  ctaLabel: string;
  onCta?: () => void;
  isSubmit?: boolean;
  disabled?: boolean;
}

function OrderSummaryPanel({
  quantity,
  zoneName,
  subtotal,
  iva,
  totalFinal,
  mode,
  ctaLabel,
  onCta,
  isSubmit = false,
  disabled = false,
}: OrderSummaryPanelProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:sticky lg:top-[148px] lg:flex lg:h-[717px] lg:flex-col lg:justify-between">
        <div>
          <p className="font-display text-[32px] font-extrabold text-[#f4d23c]">Tu pedido</p>
          {mode === 'selection' ? (
            <div className="mt-5 space-y-5 text-[17px]">
              <div className="flex justify-between"><span className="text-[#a3a3aa]">Zona</span><span className="font-bold text-white">{zoneName}</span></div>
              <div className="flex justify-between"><span className="text-[#a3a3aa]">Cantidad</span><span className="font-bold text-white">{quantity} {quantity === 1 ? 'entrada' : 'entradas'}</span></div>
            </div>
          ) : (
            <div className="mt-5 space-y-6 text-[17px]">
              <div className="flex justify-between"><span className="text-[#a3a3aa]">Entradas y servicio</span><span className="font-bold text-white">{formatMoney(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-[#a3a3aa]">IVA (15%)</span><span className="font-bold text-white">{formatMoney(iva)}</span></div>
            </div>
          )}
        </div>

        <div className="border-t border-[#222228] pt-5">
          <div className="flex items-baseline justify-between">
            <span className="text-base font-bold text-[#f2f2f2]">Total final</span>
            <span className="font-display text-[48px] text-[#f4d23c] tabular-nums">
              {formatMoney(totalFinal).replace('.00', '')}
            </span>
          </div>
          <button
            type={isSubmit ? 'submit' : 'button'}
            onClick={isSubmit ? undefined : onCta}
            disabled={disabled}
            className="mt-5 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#d62b24] text-base font-extrabold text-white transition hover:bg-[#b9231d] disabled:opacity-40"
          >
            {ctaLabel}
          </button>
          <p className="mt-4 text-center text-[11px] leading-[18px] text-[#8a8a92]">
            Proyecto académico de la UDLA
            <br />
            Sitio ficticio. No es un sitio oficial.
          </p>
        </div>
      </aside>

      {/* Mobile bottom bar (matches Figma Barra de compra) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#222228] bg-[#16161a]/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#a3a3aa]">
              {quantity} {quantity === 1 ? 'entrada' : 'entradas'}
            </p>
            <p className="text-2xl font-black leading-none text-[#f2f2f2] tabular-nums">
              {formatMoney(totalFinal).replace('.00', '')}
            </p>
          </div>
          <button
            type={isSubmit ? 'submit' : 'button'}
            onClick={isSubmit ? undefined : onCta}
            disabled={disabled}
            className="min-h-[50px] flex-1 rounded-2xl bg-[#d62b24] px-5 text-base font-extrabold text-white transition hover:bg-[#b9231d] disabled:opacity-40"
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    </>
  );
}

interface InputFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  type?: string;
  error?: string;
  className?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

function InputField({
  id,
  label,
  value,
  placeholder,
  type = 'text',
  error,
  className = '',
  onChange,
  onBlur,
}: InputFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-[#d4d4d8]">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`min-h-[48px] w-full rounded-xl border bg-[#0c0c0e] px-3.5 text-sm text-white placeholder-[#6e6e77] transition ${
          error ? 'border-[#d62b24]' : 'border-[#2e2e34] focus:border-[#f4d23c]'
        }`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-[#f87171]">
          {error}
        </p>
      )}
    </div>
  );
}

function SimulatedQR({ code }: { code: string }) {
  const seed = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 13);
  const cells: React.ReactElement[] = [];
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 11; c++) {
      const inFinder =
        (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
      const fill = inFinder || ((r * 31 + c * 17 + seed) % 3 === 0);
      if (fill) {
        cells.push(
          <rect key={`${r}-${c}`} x={c * 8 + 6} y={r * 8 + 6} width="7" height="7" rx="1" fill="#0c0c0e" />,
        );
      }
    }
  }
  return (
    <svg viewBox="0 0 100 100" className="h-24 w-24" role="img" aria-label={`Código QR de reserva ${code}`}>
      <rect width="100" height="100" fill="#ffffff" />
      {cells}
    </svg>
  );
}
