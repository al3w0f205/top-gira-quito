import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  DoorOpen,
  Mail,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Ticket,
  XCircle,
} from 'lucide-react';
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
  fullName: string;
  email: string;
  idNumber: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
}

const GATE_BY_ZONE: Record<ZoneId, string> = {
  'pista-frontal': 'Acceso Pista Norte · Calle Ladrón de Guevara',
  'pista-posterior': 'Acceso Pista Centro · Av. Toledo',
  'butaca-lateral': 'Puerta Lateral Este / Oeste',
  tribuna: 'Puerta Principal Sur · Av. Ladrón de Guevara',
  general: 'Acceso General Exterior',
};

export function PurchaseFlow({ onExit }: PurchaseFlowProps) {
  const [step, setStep] = useState<Step>(1);
  const [stepExiting, setStepExiting] = useState(false);
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId>('tribuna');
  const [quantity, setQuantity] = useState<number>(2);
  const [secondsLeft, setSecondsLeft] = useState<number>(EVENT_INFO.reservationSeconds);
  const [errorState, setErrorState] = useState<ErrorState>('none');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<string | null>(null);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [soldOutZoneName, setSoldOutZoneName] = useState('General Dema');

  const [form, setForm] = useState<PaymentForm>({
    fullName: '',
    email: '',
    idNumber: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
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
    if (form.fullName.trim().length < 5) {
      errs.fullName = 'Ingresa nombre y apellido completos.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Ingresa un correo electrónico válido.';
    }
    if (!/^\d{10}$/.test(form.idNumber.trim())) {
      errs.idNumber = 'La cédula debe tener 10 dígitos.';
    }
    const cleanCard = form.cardNumber.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(cleanCard)) {
      errs.cardNumber = 'Ingresa los 16 dígitos de la tarjeta.';
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry.trim())) {
      errs.expiry = 'Usa el formato MM/AA.';
    }
    if (!/^\d{3,4}$/.test(form.cvv.trim())) {
      errs.cvv = 'CVV inválido (3 o 4 dígitos).';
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

  const formatCardInput = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      email: true,
      idNumber: true,
      cardNumber: true,
      expiry: true,
      cvv: true,
    });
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
    <div className="min-h-[calc(100vh-72px)] bg-[#0c0c0e] pb-28 md:pb-12">
      {/* Top Flow Header (matches Figma Version A Encabezado) */}
      <div className="sticky top-[72px] z-30 border-b border-[#222228] bg-[#0c0c0e]/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1c1c21] text-[#f2f2f2] transition hover:bg-[#2a2a32]"
              aria-label="Volver al paso anterior"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-bold text-[#f2f2f2] sm:text-base">
                {confirmedOrder ? 'Compra completada' : `Paso ${step} de 4`}
              </p>
              <p className="text-xs font-semibold text-[#f4d23c] sm:text-sm">
                {step === 1
                  ? `Quedan ${TOTAL_AVAILABLE} en total`
                  : `Quedan ${selectedZone.available} en ${selectedZone.name}`}
              </p>
            </div>
          </div>

          {!confirmedOrder && (
            <div
              className={`flex min-w-[82px] flex-col items-center justify-center rounded-2xl px-3 py-1.5 text-center transition ${
                timerUrgent
                  ? 'animate-pulse bg-[#d62b24] text-white'
                  : 'bg-[#f4d23c] text-[#0c0c0e]'
              }`}
              aria-live="polite"
              aria-label={`Tiempo restante de reserva: ${formatTime(secondsLeft)}`}
            >
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase leading-none">
                <Clock className="h-3 w-3" /> Reserva
              </span>
              <span className="mt-0.5 text-lg font-black leading-none tabular-nums">
                {formatTime(secondsLeft)}
              </span>
            </div>
          )}
        </div>

        {/* Cinta de progreso */}
        <div className="h-1.5 w-full bg-[#2e2e34]">
          <div
            className="h-full bg-[#d62b24] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        {/* ERROR STATES */}
        {errorState === 'sold-out' && (
          <div className="mx-auto max-w-xl rounded-2xl border border-[#d62b24] bg-[#16161a] p-6 text-center sm:p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#d62b24]/20 text-[#f4d23c]">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h1 className="font-display mt-4 text-4xl text-white">ZONA AGOTADA</h1>
            <p className="mt-3 text-sm text-[#d4d4d8] sm:text-base">
              <strong className="text-white">{soldOutZoneName}</strong> ya no tiene entradas
              disponibles. No perdiste tu lugar en la reserva: elige otra localidad en el mapa para
              continuar.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={() => setErrorState('none')}
                className="min-h-[48px] rounded-xl bg-[#d62b24] px-6 font-bold text-white hover:bg-[#b9231d]"
              >
                Elegir otra zona
              </button>
              <button
                onClick={() => handleSelectZone('tribuna')}
                className="min-h-[48px] rounded-xl border border-[#2e2e34] bg-[#1c1c21] px-6 font-bold text-[#f2f2f2] hover:border-[#f4d23c]"
              >
                Ir a Tribuna Clancy ($80)
              </button>
            </div>
          </div>
        )}

        {errorState === 'payment-failed' && (
          <div className="mx-auto max-w-xl rounded-2xl border border-[#d62b24] bg-[#16161a] p-6 text-center sm:p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#d62b24]/20 text-[#d62b24]">
              <XCircle className="h-7 w-7" />
            </div>
            <h1 className="font-display mt-4 text-4xl text-white">PAGO FALLIDO</h1>
            <p className="mt-3 text-sm text-[#d4d4d8] sm:text-base">
              Tu banco rechazó el cobro simulado.{' '}
              <strong className="text-[#f4d23c]">
                No perdiste tu selección ({quantity}{' '}
                {quantity === 1 ? 'entrada' : 'entradas'} en {selectedZone.name}).
              </strong>{' '}
              Verifica los datos o reintenta con otro método antes de que expire el contador.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={() => {
                  setSimulateFailure(false);
                  setErrorState('none');
                }}
                className="min-h-[48px] rounded-xl bg-[#d62b24] px-6 font-bold text-white hover:bg-[#b9231d]"
              >
                Reintentar pago ahora
              </button>
              <button
                onClick={() => {
                  setErrorState('none');
                  setStep(3);
                }}
                className="min-h-[48px] rounded-xl border border-[#2e2e34] bg-[#1c1c21] px-6 font-bold text-[#f2f2f2]"
              >
                Revisar mi pedido
              </button>
            </div>
          </div>
        )}

        {errorState === 'expired' && (
          <div className="mx-auto max-w-xl rounded-2xl border border-[#f4d23c] bg-[#16161a] p-6 text-center sm:p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f4d23c]/20 text-[#f4d23c]">
              <Clock className="h-7 w-7" />
            </div>
            <h1 className="font-display mt-4 text-4xl text-white">RESERVA EXPIRADA</h1>
            <p className="mt-3 text-sm text-[#d4d4d8] sm:text-base">
              Se acabó el tiempo de 5 minutos para garantizar la disponibilidad justa a todos los
              fans. Las entradas volvieron al inventario.
            </p>
            <button
              onClick={handleRestartReservation}
              className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#d62b24] px-6 font-bold text-white hover:bg-[#b9231d]"
            >
              <RefreshCw className="h-4 w-4" />
              Reiniciar reserva (5:00)
            </button>
          </div>
        )}

        {/* CONFIRMED ORDER */}
        {confirmedOrder && errorState === 'none' && (
          <div className="anim-fade-in mx-auto max-w-2xl">
            <div className="rounded-3xl border border-[#2e2e34] bg-[#16161a] p-6 sm:p-8">
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f4d23c] text-[#0c0c0e]">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h1 className="font-display mt-4 text-4xl text-white sm:text-5xl">
                  ¡COMPRA CONFIRMADA!
                </h1>
                <p className="mt-2 text-sm text-[#a3a3aa]">
                  Código de reserva:{' '}
                  <span className="rounded-md bg-[#1c1c21] px-2.5 py-1 font-mono font-bold text-[#f4d23c]">
                    {confirmedOrder}
                  </span>
                </p>
              </div>

              {/* QR + Zone info row */}
              <div className="mt-6 grid gap-4 sm:grid-cols-[150px_1fr]">
                <div className="flex flex-col items-center justify-center rounded-2xl border border-[#2e2e34] bg-white p-3 text-center">
                  <SimulatedQR code={confirmedOrder} />
                  <p className="mt-1.5 text-[10px] font-bold tracking-wide text-[#0c0c0e] uppercase">
                    {confirmedOrder}
                  </p>
                  <p className="text-[9px] text-[#52525b]">Escanea en el ingreso</p>
                </div>

                <div className="flex flex-col justify-between gap-3">
                  <VenueMap selectedZone={selectedZoneId} compact />
                  <div className="flex items-center gap-2 rounded-xl border border-[#2e2e34] bg-[#0c0c0e] px-3.5 py-2.5 text-xs text-[#d4d4d8]">
                    <DoorOpen className="h-4 w-4 shrink-0 text-[#f4d23c]" />
                    <span>
                      <strong className="text-white">Puerta recomendada:</strong>{' '}
                      {GATE_BY_ZONE[selectedZoneId]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-4 rounded-2xl border border-[#2e2e34] bg-[#0c0c0e] p-4 text-left text-sm">
                <div className="flex justify-between py-1.5">
                  <span className="text-[#a3a3aa]">Localidad</span>
                  <span className="font-bold text-white">{selectedZone.name}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[#a3a3aa]">Entradas</span>
                  <span className="font-bold text-white">
                    {quantity} {quantity === 1 ? 'entrada' : 'entradas'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[#a3a3aa]">Titular</span>
                  <span className="font-semibold text-white">
                    {form.fullName || 'Fan registrado'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[#a3a3aa]">Evento</span>
                  <span className="font-semibold text-white">{EVENT_INFO.date}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-[#222228] pt-3 text-base">
                  <span className="font-bold text-white">Total pagado (IVA incl.)</span>
                  <span className="font-black text-[#f4d23c]">{formatMoney(totalFinal)}</span>
                </div>
              </div>

              {/* How to get your tickets */}
              <div className="mt-5 rounded-2xl border border-[#2e2e34] bg-[#0c0c0e] p-5">
                <h2 className="text-sm font-extrabold tracking-wide text-[#f4d23c] uppercase">
                  ¿Cómo obtener tus entradas?
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="flex gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#d62b24]" />
                    <div>
                      <p className="text-xs font-bold text-white">1. Entrada digital</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#a3a3aa]">
                        Enviamos tus e-tickets PDF con código QR a{' '}
                        <strong className="text-[#e4e4e7]">
                          {form.email || 'tu correo'}
                        </strong>
                        . Revisa bandeja de entrada o spam.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#f4d23c]" />
                    <div>
                      <p className="text-xs font-bold text-white">2. Retiro físico opcional</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#a3a3aa]">
                        Presenta tu cédula ({form.idNumber || 'titular'}) y el código{' '}
                        <strong className="text-[#e4e4e7]">{confirmedOrder}</strong> en boletería
                        del Coliseo (lun–sáb, 10:00–18:00).
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#d62b24]" />
                    <div>
                      <p className="text-xs font-bold text-white">3. Día del concierto</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#a3a3aa]">
                        Puertas abren <strong className="text-[#e4e4e7]">17:30</strong> · Show{' '}
                        <strong className="text-[#e4e4e7]">20:00</strong>. Llega 60 min antes con
                        batería cargada o comprobante impreso.
                      </p>
                    </div>
                  </div>
                </div>
                <p className="mt-4 border-t border-[#222228] pt-3 text-[11px] text-[#8a8a92]">
                  Las entradas son nominales y válidas para un solo escaneo. No compartas tu código
                  QR en redes sociales. Proyecto académico de la UDLA (comprobante simulado).
                </p>
              </div>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  onClick={() => window.print()}
                  className="min-h-[48px] rounded-xl bg-[#d62b24] px-6 font-bold text-white transition hover:bg-[#b9231d]"
                >
                  Imprimir / Guardar PDF
                </button>
                <button
                  onClick={onExit}
                  className="min-h-[48px] rounded-xl border border-[#2e2e34] bg-[#1c1c21] px-6 font-bold text-[#f2f2f2] transition hover:border-[#f4d23c]"
                >
                  Volver al inicio
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 1: ELIGE TU ZONA (MAPA) */}
        {errorState === 'none' && !confirmedOrder && step === 1 && (
          <div
            className={`grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start ${
              stepExiting ? 'anim-fade-out' : 'anim-fade-in'
            }`}
          >
            <div className="text-center">
              <h1 className="font-display text-5xl tracking-wide text-white sm:text-6xl">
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

            <aside className="rounded-2xl border border-[#2e2e34] bg-[#16161a] p-5">
              <h2 className="text-sm font-bold tracking-wider text-[#f4d23c] uppercase">
                Resumen de zonas
              </h2>
              <div className="mt-4 space-y-2.5">
                {ZONES.map((z) => (
                  <button
                    key={z.id}
                    onClick={() => handleSelectZone(z.id)}
                    className={`flex min-h-[54px] w-full items-center justify-between rounded-xl border px-3.5 py-2 text-left transition ${
                      z.soldOut
                        ? 'border-[#26262c] bg-[#121215] text-[#8a8a92] hover:border-[#d62b24]'
                        : selectedZoneId === z.id
                          ? 'border-[#f4d23c] bg-[#1c1c21] text-white'
                          : 'border-[#26262c] bg-[#1c1c21] text-[#f2f2f2] hover:border-[#d62b24]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold">{z.name}</p>
                      <p className="text-xs text-[#a3a3aa]">
                        {z.soldOut ? 'Agotada' : `Quedan ${z.available} · ${z.spatialHint}`}
                      </p>
                    </div>
                    <span className="text-base font-black">{formatMoney(z.price).replace('.00', '')}</span>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setErrorState('expired')}
                className="mt-4 w-full rounded-lg border border-dashed border-[#3a3a40] py-2 text-xs font-medium text-[#a3a3aa] hover:border-[#f4d23c] hover:text-[#f4d23c]"
              >
                Demo: simular reserva expirada
              </button>
            </aside>
          </div>
        )}

        {/* STEP 2: ¿CUÁNTAS ENTRADAS? */}
        {errorState === 'none' && !confirmedOrder && step === 2 && (
          <div
            className={`grid gap-8 lg:grid-cols-[1fr_360px] ${
              stepExiting ? 'anim-fade-out' : 'anim-fade-in'
            }`}
          >
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-5xl text-white sm:text-6xl">
                  ¿CUÁNTAS ENTRADAS?
                </h1>
                <p className="mt-2 text-sm text-[#a3a3aa] sm:text-base">
                  Máximo {selectedZone.maxPerOrder} por persona en{' '}
                  <strong className="text-white">{selectedZone.name}</strong>.
                </p>
              </div>

              <div className="rounded-3xl border border-[#2e2e34] bg-[#16161a] p-6 sm:p-8">
                <div className="flex items-center justify-center gap-6">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Restar una entrada"
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1c1c21] text-white transition hover:bg-[#2a2a32] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Minus className="h-6 w-6" />
                  </button>

                  <div className="min-w-[90px] text-center">
                    <span className="font-display text-7xl leading-none text-white tabular-nums">
                      {quantity}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-[#a3a3aa]">
                      {quantity === 1 ? 'entrada' : 'entradas'}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(selectedZone.maxPerOrder, selectedZone.available, q + 1),
                      )
                    }
                    disabled={quantity >= Math.min(selectedZone.maxPerOrder, selectedZone.available)}
                    aria-label="Sumar una entrada"
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1c1c21] text-white transition hover:bg-[#2a2a32] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Plus className="h-6 w-6" />
                  </button>
                </div>

                {/* Quick selector pills */}
                <div className="mt-8 grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((n) => {
                    const active = quantity === n;
                    const disabled = n > selectedZone.available;
                    return (
                      <button
                        key={n}
                        disabled={disabled}
                        onClick={() => setQuantity(n)}
                        className={`flex min-h-[64px] flex-col items-center justify-center rounded-xl border text-center transition ${
                          active
                            ? 'border-[#f4d23c] bg-[#f2f2f2] text-[#0c0c0e]'
                            : 'border-[#2e2e34] bg-[#1c1c21] text-[#f2f2f2] hover:border-[#f4d23c]'
                        } disabled:opacity-35`}
                      >
                        <span className="text-xl font-black leading-none">{n}</span>
                        <span className="mt-1 text-[10px] font-semibold">
                          {n === 1 ? 'entrada' : 'entradas'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <VenueMap selectedZone={selectedZoneId} compact />
            </div>

            <OrderSummaryPanel
              quantity={quantity}
              subtotal={subtotal}
              iva={iva}
              totalFinal={totalFinal}
              ctaLabel="Continuar"
              onCta={() => goToStep(3)}
            />
          </div>
        )}

        {/* STEP 3: REVISA TU PEDIDO (con mini-mapa resaltado!) */}
        {errorState === 'none' && !confirmedOrder && step === 3 && (
          <div
            className={`grid gap-8 lg:grid-cols-[1fr_360px] ${
              stepExiting ? 'anim-fade-out' : 'anim-fade-in'
            }`}
          >
            <div className="space-y-5">
              <h1 className="font-display text-5xl text-white sm:text-6xl">REVISA TU PEDIDO</h1>

              {/* Ticket Card (matches Figma Entrada card) */}
              <div className="ticket-notch relative overflow-hidden rounded-3xl border border-[#3a2626] p-6 sm:p-8">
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
              <VenueMap selectedZone={selectedZoneId} compact />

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
              quantity={quantity}
              subtotal={subtotal}
              iva={iva}
              totalFinal={totalFinal}
              ctaLabel="Ir a pagar"
              onCta={() => goToStep(4)}
            />
          </div>
        )}

        {/* STEP 4: PAGO */}
        {errorState === 'none' && !confirmedOrder && step === 4 && (
          <form
            onSubmit={handleOpenConfirm}
            className={`grid gap-8 lg:grid-cols-[1fr_360px] ${
              stepExiting ? 'anim-fade-out' : 'anim-fade-in'
            }`}
            noValidate
          >
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-5xl text-white sm:text-6xl">DATOS DE PAGO</h1>
                <p className="mt-2 text-sm text-[#a3a3aa]">
                  Pago 100% simulado para demostración académica. No ingreses tarjetas reales.
                </p>
              </div>

              <div className="rounded-3xl border border-[#2e2e34] bg-[#16161a] p-5 sm:p-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  <InputField
                    label="Nombre completo"
                    id="fullName"
                    placeholder="Alex Torres"
                    value={form.fullName}
                    error={touched.fullName ? formErrors.fullName : undefined}
                    onChange={(v) => setForm((f) => ({ ...f, fullName: v }))}
                    onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
                    className="sm:col-span-2"
                  />
                  <InputField
                    label="Correo electrónico"
                    id="email"
                    type="email"
                    placeholder="alex@ejemplo.com"
                    value={form.email}
                    error={touched.email ? formErrors.email : undefined}
                    onChange={(v) => setForm((f) => ({ ...f, email: v }))}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  />
                  <InputField
                    label="Cédula (10 dígitos)"
                    id="idNumber"
                    placeholder="1723456789"
                    value={form.idNumber}
                    error={touched.idNumber ? formErrors.idNumber : undefined}
                    onChange={(v) =>
                      setForm((f) => ({ ...f, idNumber: v.replace(/\D/g, '').slice(0, 10) }))
                    }
                    onBlur={() => setTouched((t) => ({ ...t, idNumber: true }))}
                  />
                </div>

                <div className="my-6 flex items-center gap-2 border-t border-[#222228] pt-5 text-sm font-bold text-[#f4d23c]">
                  <CreditCard className="h-4 w-4" />
                  Tarjeta (simulación)
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <InputField
                    label="Número de tarjeta"
                    id="cardNumber"
                    placeholder="4532 1234 5678 9012"
                    value={form.cardNumber}
                    error={touched.cardNumber ? formErrors.cardNumber : undefined}
                    onChange={(v) => setForm((f) => ({ ...f, cardNumber: formatCardInput(v) }))}
                    onBlur={() => setTouched((t) => ({ ...t, cardNumber: true }))}
                    className="sm:col-span-2"
                  />
                  <InputField
                    label="Expiración (MM/AA)"
                    id="expiry"
                    placeholder="08/29"
                    value={form.expiry}
                    error={touched.expiry ? formErrors.expiry : undefined}
                    onChange={(v) => setForm((f) => ({ ...f, expiry: formatExpiryInput(v) }))}
                    onBlur={() => setTouched((t) => ({ ...t, expiry: true }))}
                  />
                  <InputField
                    label="CVV"
                    id="cvv"
                    placeholder="123"
                    value={form.cvv}
                    error={touched.cvv ? formErrors.cvv : undefined}
                    onChange={(v) =>
                      setForm((f) => ({ ...f, cvv: v.replace(/\D/g, '').slice(0, 4) }))
                    }
                    onBlur={() => setTouched((t) => ({ ...t, cvv: true }))}
                  />
                </div>

                <label className="mt-5 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#3a3a40] bg-[#0c0c0e] px-3.5 py-2 text-xs text-[#d4d4d8]">
                  <input
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="h-4 w-4 accent-[#d62b24]"
                  />
                  <span>Demo rúbrica: simular error de <strong>pago fallido</strong></span>
                </label>
              </div>
            </div>

            <OrderSummaryPanel
              quantity={quantity}
              subtotal={subtotal}
              iva={iva}
              totalFinal={totalFinal}
              ctaLabel="Confirmar y pagar"
              isSubmit
              disabled={!isFormValid && Object.keys(touched).length > 0}
            />
          </form>
        )}
      </div>

      {/* Confirm before paying modal (Nielsen #5 Error Prevention) */}
      {showConfirmModal && (
        <div
          className="anim-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <div className="anim-modal w-full max-w-md rounded-3xl border border-[#2e2e34] bg-[#16161a] p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-[#f4d23c]">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-bold tracking-wider uppercase">Confirmación final</span>
            </div>
            <h2 id="confirm-modal-title" className="font-display mt-2 text-3xl text-white">
              ¿CONFIRMAS TU COMPRA?
            </h2>
            <p className="mt-2 text-sm text-[#d4d4d8]">
              Estás por comprar{' '}
              <strong className="text-white">
                {quantity} {quantity === 1 ? 'entrada' : 'entradas'}
              </strong>{' '}
              en <strong className="text-white">{selectedZone.name}</strong> por un total final de{' '}
              <strong className="text-[#f4d23c]">{formatMoney(totalFinal)}</strong>.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                onClick={handlePayNow}
                className="min-h-[48px] flex-1 rounded-xl bg-[#d62b24] px-4 font-bold text-white hover:bg-[#b9231d]"
              >
                Sí, pagar {formatMoney(totalFinal)}
              </button>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="min-h-[48px] rounded-xl border border-[#2e2e34] bg-[#1c1c21] px-4 font-bold text-[#f2f2f2]"
              >
                Corregir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface OrderSummaryPanelProps {
  quantity: number;
  subtotal: number;
  iva: number;
  totalFinal: number;
  ctaLabel: string;
  onCta?: () => void;
  isSubmit?: boolean;
  disabled?: boolean;
}

function OrderSummaryPanel({
  quantity,
  subtotal,
  iva,
  totalFinal,
  ctaLabel,
  onCta,
  isSubmit = false,
  disabled = false,
}: OrderSummaryPanelProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:sticky lg:top-[176px] lg:flex lg:h-fit lg:flex-col lg:justify-between lg:rounded-3xl lg:border lg:border-[#2e2e34] lg:bg-[#16161a] lg:p-6">
        <div>
          <p className="text-lg font-extrabold text-[#f4d23c]">Tu pedido</p>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#a3a3aa]">Entradas y servicio</span>
              <span className="font-bold text-white">{formatMoney(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a3a3aa]">IVA (15%)</span>
              <span className="font-bold text-white">{formatMoney(iva)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-[#222228] pt-5">
          <div className="flex items-baseline justify-between">
            <span className="text-base font-bold text-[#f2f2f2]">Total final</span>
            <span className="text-4xl font-black text-[#f4d23c] tabular-nums">
              {formatMoney(totalFinal).replace('.00', '')}
            </span>
          </div>
          <button
            type={isSubmit ? 'submit' : 'button'}
            onClick={isSubmit ? undefined : onCta}
            disabled={disabled}
            className="mt-5 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#d62b24] text-base font-extrabold text-white transition hover:bg-[#b9231d] disabled:opacity-40"
          >
            <Ticket className="h-5 w-5" />
            {ctaLabel}
          </button>
          <p className="mt-4 text-center text-[11px] text-[#8a8a92]">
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
