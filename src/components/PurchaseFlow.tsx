import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { EVENT_INFO, TOTAL_AVAILABLE, ZONES, formatMoney, formatTime, type ZoneId } from '../data/tourData';
import { MiniMap, VenueMap } from './VenueMap';
import { AcademicFooter, Backdrop, BackButton, BandMark, Btn, FitTitle } from './ui';

type Step = 1 | 2 | 3 | 4;
type Screen = 'steps' | 'confirmar' | 'confirmada' | 'agotada' | 'pago-fallido' | 'expirada';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const plural = (n: number) => `${n} ${n === 1 ? 'entrada' : 'entradas'}`;

const STEP_TITLE: Record<Step, { text: string }> = {
  1: { text: 'Elige tu zona' },
  2: { text: '¿Cuántas entradas?' },
  3: { text: 'Revisa tu pedido' },
  4: { text: 'Pago simulado' },
};

export function PurchaseFlow({ onExit }: { onExit: () => void }) {
  const [screen, setScreen] = useState<Screen>('steps');
  const [step, setStep] = useState<Step>(1);
  const [zoneId, setZoneId] = useState<ZoneId | null>(null);
  const [qty, setQty] = useState(2);
  const [changingZone, setChangingZone] = useState(false);
  const [seconds, setSeconds] = useState(EVENT_INFO.reservationSeconds);
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  // Datos de pago de PRUEBA: solo viven en memoria, nunca se guardan ni se envían a ningún sitio.
  const [pay4, setPay4] = useState({ nombre: '', cedula: '', tarjeta: '', exp: '', cvv: '' });
  const [payTouched, setPayTouched] = useState<Record<string, boolean>>({});
  const setField = (k: keyof typeof pay4, v: string) => setPay4((p) => ({ ...p, [k]: v }));
  const touch = (k: string) => setPayTouched((t) => ({ ...t, [k]: true }));
  const [simulateFailure] = useState(() => new URLSearchParams(window.location.search).get('error') === 'pago');

  const zone = useMemo(() => ZONES.find((z) => z.id === zoneId) ?? null, [zoneId]);
  const tribuna = ZONES.find((z) => z.id === 'tribuna')!;
  const total = (zone?.price ?? 0) * qty;
  const subtotal = total / (1 + EVENT_INFO.ivaRate);
  const iva = total - subtotal;
  const emailOk = EMAIL_RE.test(email.trim());
  const payOk = {
    nombre: pay4.nombre.trim().length >= 3,
    cedula: pay4.cedula.length === 10,
    tarjeta: pay4.tarjeta.replace(/\s/g, '').length === 16,
    exp: /^(0[1-9]|1[0-2])\/\d{2}$/.test(pay4.exp),
    cvv: pay4.cvv.length === 3,
  };
  const formOk = emailOk && Object.values(payOk).every(Boolean);
  const fillDemo = () => {
    setPay4({ nombre: 'Estudiante Prueba', cedula: '1700000000', tarjeta: '4242 4242 4242 4242', exp: '12/30', cvv: '123' });
    setEmail('fan@ejemplo.com');
    setPayTouched({});
    setEmailTouched(false);
  };

  // Temporizador real de la reserva (5:00). Se detiene al confirmar o al expirar.
  const timerRunning = screen === 'steps' || screen === 'confirmar' || screen === 'pago-fallido' || screen === 'agotada';
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) { setScreen('expirada'); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const top = () => window.scrollTo({ top: 0 });
  const go = (s: Step) => { setStep(s); setScreen('steps'); top(); };

  const pickZone = (id: ZoneId) => {
    const z = ZONES.find((item) => item.id === id)!;
    if (z.soldOut) { setScreen('agotada'); top(); return; }
    setZoneId(id);
    setQty((q) => Math.min(Math.max(1, q), z.maxPerOrder, z.available));
    setChangingZone(false);
    go(changingZone ? 3 : 2);
  };
  const changeZone = () => { setChangingZone(true); go(1); };
  const back = () => {
    if (step === 1) { if (changingZone) { setChangingZone(false); go(3); } else onExit(); return; }
    go((step - 1) as Step);
  };
  const restart = () => { setSeconds(EVENT_INFO.reservationSeconds); go(1); };
  const pay = () => {
    if (simulateFailure) { setScreen('pago-fallido'); top(); return; }
    setScreen('confirmada'); top();
  };

  /* ---------- Pantallas completas ---------- */
  if (screen === 'confirmar' && zone) {
    return (
      <section className="anim-in flex min-h-svh flex-col md:min-h-[900px] md:flex-row">
        <img src="/confirm-band.webp" alt="Los dos integrantes de la banda: uno con gorra roja y ojos pintados, el otro con las manos manchadas de negro" className="h-[360px] w-full object-cover object-top md:h-auto md:w-[52.8%]" />
        <div className="flex flex-1 flex-col px-5 pb-6 pt-6 md:px-[70px] md:pb-10 md:pt-[130px]">
          <h1 className="display text-[min(58px,15vw)] leading-[1.1] md:text-[100px] md:leading-[185px]">¿Confirmas?</h1>
          <div className="mt-6 flex items-center justify-between gap-4 md:mt-10 md:block">
            <p className="text-[17px] font-extrabold md:text-[26px] md:leading-[31px]">{zone.name}, {plural(qty)}</p>
            <p className="text-[34px] font-black leading-tight text-yellow md:text-[84px] md:leading-[102px]">{formatMoney(total).replace('.00', '')}</p>
          </div>
          <p className="mt-3 text-[13px] font-semibold text-muted md:hidden">19 de junio de 2027, 20:00 · Coliseo Rumiñahui</p>
          <p className="mt-3 flex justify-between text-[15px] font-bold md:mt-2 md:block md:text-[19px]"><span>Quedan {zone.available}<span className="hidden md:inline"> · </span></span><span className="text-yellow md:text-ink">Tu reserva: {formatTime(seconds)}</span></p>
          <div className="mt-8 flex w-full max-w-[540px] flex-col gap-[14px] md:mt-[43px]">
            <Btn onClick={pay} className="h-[60px] md:h-[72px]">Sí, pagar</Btn>
            <Btn variant="outline" onClick={() => go(4)} className="h-[60px] md:h-[72px]">Volver a revisar</Btn>
          </div>
          <AcademicFooter className="mt-auto max-w-[540px] pt-10" />
        </div>
      </section>
    );
  }

  if (screen === 'confirmada' && zone) {
    return (
      <section className="anim-in relative min-h-svh overflow-hidden md:min-h-[900px]">
        <img src="/confirm-duo.webp" alt="Los dos integrantes de la banda en blanco y negro, uno con pasamontañas y una cadena" className="pointer-events-none absolute right-0 top-[150px] h-[420px] w-auto opacity-90 md:right-10 md:top-10 md:h-[893px] md:w-[560px] md:object-contain md:object-top md:opacity-100" />
        <div className="relative px-5 pb-8 pt-8 md:max-w-[880px] md:pl-20 md:pt-[70px]">
          <h1 className="display text-[72px] leading-[0.9] md:text-[170px] md:leading-[150px]">Nos vemos<br />en Quito</h1>
          <div className="mt-6 flex flex-col-reverse gap-6 md:mt-[50px] md:flex-row md:gap-10">
            <Ticket zoneName={zone.name} qty={qty} />
            <div className="flex flex-col justify-between gap-8 md:w-[330px] md:pt-[6px]">
              <p className="max-w-[180px] text-[15px] font-extrabold leading-[19px] md:max-w-none md:text-[22px] md:leading-[27px]">Compra confirmada.<br />Enviamos tus entradas<br />a {email}</p>
              <Btn variant="outline" onClick={onExit} className="hidden h-[66px] md:flex">Volver al inicio</Btn>
            </div>
          </div>
          <Btn variant="outline" onClick={onExit} className="mt-6 h-[60px] w-full md:hidden">Volver al inicio</Btn>
          <AcademicFooter className="mt-8 md:w-[350px]" />
        </div>
      </section>
    );
  }

  if (screen === 'agotada' || screen === 'pago-fallido' || screen === 'expirada') {
    const E = {
      agotada: {
        title: <>General Dema<br />se agotó</>,
        lead: `${tribuna.name} es la opción más cercana en precio.`,
        rows: [[tribuna.name, `$${tribuna.price}`], ['Disponibles', `Quedan ${tribuna.available}`], ['Tu reserva', formatTime(seconds)]],
        primary: [`Elegir ${tribuna.name}`, () => pickZone('tribuna')],
        secondary: ['Ver todas las zonas', () => go(1)],
      },
      'pago-fallido': {
        title: <>El pago<br />no pasó</>,
        lead: 'No se hizo ningún cobro.\nTus entradas siguen reservadas.',
        rows: [[`${zone?.name ?? ''}, ${plural(qty)}`, formatMoney(total).replace('.00', '')], ['Disponibles', `Quedan ${zone?.available ?? 0}`], ['Tu reserva', formatTime(seconds)]],
        primary: ['Intentar de nuevo', () => { setScreen('confirmada'); top(); }],
        secondary: ['Revisar mi pedido', () => go(3)],
      },
      expirada: {
        title: <>Se acabó<br />el tiempo</>,
        lead: 'Tu reserva de 5 minutos terminó,\npero todavía hay entradas.',
        rows: [[zone?.name ?? tribuna.name, `Quedan ${(zone ?? tribuna).available}`], ['Tu selección', plural(qty)]],
        primary: ['Reservar de nuevo', () => { setSeconds(EVENT_INFO.reservationSeconds); go(zone ? 2 : 1); }],
        secondary: ['Ver otras zonas', restart],
      },
    }[screen];
    return (
      <section className="anim-in flex min-h-svh flex-col md:min-h-[900px] md:flex-row">
        <div className="relative h-[420px] overflow-hidden md:h-auto md:w-[54%]">
          <img src="/cinta-precaucion.webp" alt="Público en un concierto, iluminado en tonos rojizos" className="absolute left-0 top-[-40px] h-[330px] w-full object-cover md:top-[-70px] md:h-[500px] md:w-[780px] md:max-w-none" />
          <h1 className="display absolute bottom-6 left-5 text-[64px] leading-[0.93] md:bottom-[72px] md:left-20 md:text-[min(112px,7.8vw)] md:leading-[0.91]">{E.title}</h1>
        </div>
        <div className="flex flex-1 flex-col px-5 pb-6 pt-6 md:px-0 md:pb-10 md:pl-5 md:pr-10 md:pt-[190px]">
          <p className="whitespace-pre-line text-[19px] font-bold leading-6 md:text-[28px] md:leading-[34px]">{E.lead}</p>
          <dl className="mt-6 flex w-full max-w-[460px] flex-col gap-[14px] md:mt-8">
            {E.rows.map(([k, v]) => (
              <div key={k} className="flex h-[34px] items-center justify-between">
                <dt className="text-base font-semibold text-muted md:text-xl">{k}</dt>
                <dd className="text-lg font-extrabold text-yellow md:text-2xl">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-[30px] flex w-full max-w-[460px] flex-col gap-4">
            <Btn onClick={E.primary[1] as () => void} className="h-[60px] md:h-[72px]">{E.primary[0] as string}</Btn>
            <Btn variant="outline" onClick={E.secondary[1] as () => void} className="h-[60px] md:h-[72px]">{E.secondary[0] as string}</Btn>
          </div>
          <AcademicFooter className="mt-auto max-w-[460px] pt-10" />
        </div>
      </section>
    );
  }

  /* ---------- Pasos 1 a 4 ---------- */
  const title = STEP_TITLE[step];
  const remaining = step === 1 || !zone ? `Quedan ${TOTAL_AVAILABLE} en total` : `Quedan ${zone.available} en ${zone.name}`;
  const nextAction: Record<Step, [string, () => void] | null> = {
    1: null,
    2: ['Continuar', () => go(3)],
    3: ['Ir a pagar', () => go(4)],
    4: ['Pagar', () => { setEmailTouched(true); setPayTouched({ nombre: true, cedula: true, tarjeta: true, exp: true, cvv: true }); if (formOk) { setScreen('confirmar'); top(); } }],
  };
  const action = nextAction[step];
  const totalShort = formatMoney(total).replace('.00', '');

  return (
    <div className="flex min-h-svh flex-col md:min-h-[900px]">
      {/* Encabezado */}
      <header className="flex h-16 items-center justify-between gap-3 pl-2 pr-3 md:h-[84px] md:pl-8 md:pr-10">
        <div className="flex min-w-0 items-center gap-[14px] md:w-[560px] md:gap-4">
          <BackButton onClick={back} label="Volver al paso anterior" />
          <span className="hidden md:block"><BandMark /></span>
          <div className="hidden flex-col gap-[3px] md:flex">
            <span className="text-[19px] font-extrabold leading-[23px]">El reencuentro, Quito</span>
            <span className="text-[13px] font-medium leading-4 text-muted">Sábado 19 de junio de 2027, 20:00 · Coliseo General Rumiñahui</span>
          </div>
          <div className="flex min-w-0 flex-col gap-[3px] md:hidden">
            <span className="text-base font-extrabold leading-[19px]">Paso {step} de 4</span>
            <span className="truncate text-[13px] font-semibold leading-4 text-yellow">{remaining}</span>
          </div>
        </div>
        <div className="hidden w-[300px] flex-col gap-[3px] md:flex">
          <span className="text-lg font-extrabold leading-[22px]">Paso {step} de 4</span>
          <span className="text-[15px] font-semibold leading-[18px] text-yellow">{remaining}</span>
        </div>
        <div role="timer" aria-label={`Tiempo de reserva: ${formatTime(seconds)}`} className={`flex h-12 w-[88px] shrink-0 flex-col items-center justify-center rounded-[14px] ${seconds <= 60 ? 'bg-red text-white' : 'bg-yellow text-bg'}`}>
          <span className="text-xs font-semibold leading-[15px]">Reserva</span>
          <span className="text-xl font-black leading-6 tabular-nums">{formatTime(seconds)}</span>
        </div>
      </header>
      <div className="relative h-3 bg-line md:h-4" role="progressbar" aria-label={`Paso ${step} de 4`} aria-valuemin={0} aria-valuemax={4} aria-valuenow={step}>
        <div className="absolute left-0 top-[3px] h-[3px] bg-red transition-all duration-300 md:top-1 md:h-1" style={{ width: `${step * 25}%` }} />
      </div>

      <div className="relative isolate flex flex-1 flex-col md:flex-row">
        <Backdrop src="/cinta-precaucion.webp" fade="up" className="inset-x-0 bottom-0 h-[62%] md:right-[440px]" imgClassName="object-[50%_30%]" opacity={0.5} />
        <main key={step} className="anim-in flex flex-1 flex-col items-center gap-[18px] px-5 pb-32 pt-[22px] md:gap-6 md:px-10 md:pb-6 md:pt-10">
          <FitTitle className="w-full leading-[78px] md:w-[520px] md:leading-[117px]">{title.text}</FitTitle>

          {step === 1 && (
            <>
              <VenueMap selected={zoneId} onSelect={pickZone} />
              <p className="text-[15px] font-bold md:hidden">{changingZone ? `Toca otra zona. Guardamos tus ${plural(qty)}.` : 'Toca una zona. El precio es final.'}</p>
            </>
          )}

          {step === 2 && zone && (
            <>
              <div className="flex w-full max-w-[525px] items-center justify-between">
                <QtyButton label="Quitar una entrada" disabled={qty <= 1} onClick={() => setQty(qty - 1)}>−</QtyButton>
                <span aria-live="polite" className="display text-[214px] leading-[220px] md:text-[291px] md:leading-[300px]">{qty}</span>
                <QtyButton label="Agregar una entrada" disabled={qty >= Math.min(zone.maxPerOrder, zone.available)} onClick={() => setQty(qty + 1)}>+</QtyButton>
              </div>
              <p className="text-center text-base font-bold md:text-lg">Máximo 5 por persona. Toca cuántas quieres.</p>
              <div className="flex w-full max-w-[525px] justify-between md:gap-[11px]">
                {[1, 2, 3, 4, 5].map((n) => {
                  const sel = n === qty;
                  const off = n > zone.available;
                  return (
                    <button key={n} type="button" disabled={off} onClick={() => setQty(n)} aria-pressed={sel}
                      className={`flex h-[88px] w-[63px] flex-col items-center justify-center gap-[2px] rounded-[14px] transition disabled:opacity-30 md:h-[110px] md:w-[96px] ${sel ? 'border-2 border-line bg-ink text-bg' : 'border-[3px] border-[#0a0a0a] bg-card btn-chip'}`}>
                      <span className="text-[30px] font-black leading-9">{n}</span>
                      <span className="text-xs font-bold leading-[15px]">{n === 1 ? 'entrada' : 'entradas'}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 3 && zone && (
            <div className="flex w-full max-w-[525px] flex-col gap-6">
              <div className="relative aspect-[525/354] w-full">
                <img src="/entrada-card.webp" alt="" className="absolute inset-0 h-full w-full" />
                <div className="absolute inset-0 flex flex-col px-[5.7%] pt-[6%]">
                  <div className="flex items-center justify-between gap-3">
                    <p className="display text-[clamp(28px,7.5vw,54px)] leading-[1.33]">{zone.name}</p>
                    <SmallBtn onClick={changeZone}>Cambiar</SmallBtn>
                  </div>
                  <div className="mt-[12%] flex items-center justify-between gap-3 md:mt-[78px]">
                    <p className="text-[22px] font-black md:text-[34px] md:leading-[41px]">{plural(qty)}</p>
                    <SmallBtn onClick={() => go(2)}>Cambiar</SmallBtn>
                  </div>
                  <p className="mt-auto pb-[6%] text-[13px] font-semibold leading-4 md:text-[19px] md:leading-[23px]">Sábado 19 de junio de 2027, 20:00<br />Coliseo General Rumiñahui, Quito</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 md:hidden">
                <Row k="Entradas y servicio" v={formatMoney(subtotal)} small />
                <Row k="IVA (15%)" v={formatMoney(iva)} small />
                <div className="flex items-center justify-between pt-2"><span className="text-[17px] font-semibold">Total final</span><span className="text-[28px] font-black">{formatMoney(total)}</span></div>
              </div>
              <div className="flex min-h-[166px] items-center gap-[18px] rounded-2xl border border-line bg-panel px-[14px] py-4 md:gap-[26px] md:px-[18px]">
                <MiniMap zone={zone.id} />
                <div className="flex min-w-0 flex-col gap-[5px]">
                  <span className="text-[11px] font-bold leading-[15px] tracking-[0.04em] text-yellow md:text-xs">TU ZONA EN EL MAPA</span>
                  <span className="text-xl font-bold leading-6 md:text-2xl md:leading-[29px]">{zone.name}</span>
                  <span className="text-[13px] leading-4 text-muted md:text-[15px] md:leading-[18px]">{zone.spatialHintLong}</span>
                  <span className="mt-2 self-start rounded-md border border-yellow bg-red px-4 py-[6px] text-[11px] font-bold leading-[13px] tracking-[0.04em] text-white md:mt-[13px]">ZONA SELECCIONADA</span>
                </div>
              </div>
            </div>
          )}

          {step === 4 && zone && (
            <>
              <div className="relative h-[150px] w-full max-w-[525px] rounded-[18px] bg-card md:h-[220px]">
                <p className="absolute left-4 top-4 text-[15px] font-extrabold md:left-[30px] md:top-[26px] md:text-[20px] md:leading-[24px]">Tarjeta de prueba</p>
                <img src="/marca.png" alt="" className="absolute right-4 top-4 h-10 w-10 md:right-[30px] md:top-[22px] md:h-[64px] md:w-[64px]" />
                <p aria-hidden="true" className="absolute left-4 top-[62px] whitespace-pre text-lg font-extrabold tabular-nums text-yellow md:left-[30px] md:top-[100px] md:text-[32px] md:leading-[40px]">{(pay4.tarjeta || '•••• •••• •••• ••••')}</p>
                <p className="absolute bottom-4 left-4 right-4 flex justify-between text-[11px] font-medium text-muted md:bottom-[22px] md:left-[30px] md:right-[30px] md:text-[15px]"><span className="truncate">{pay4.nombre.trim() || 'NOMBRE APELLIDO'}</span><span>{pay4.exp || 'MM/AA'}</span></p>
              </div>
              <p className="w-full max-w-[525px] rounded-xl border border-yellow/60 bg-panel px-4 py-3 text-[13px] font-semibold leading-[18px] text-yellow md:text-[14px]">
                Simulación para una tarea: escribe datos FALSOS. No uses tu cédula ni tu tarjeta reales. Nada se guarda ni se envía.
              </p>
              <div className="grid w-full max-w-[525px] grid-cols-2 gap-x-3 gap-y-4">
                <Field id="pago-nombre" label="Nombre completo" className="col-span-2" value={pay4.nombre} placeholder="Estudiante Prueba" maxLength={60} autoComplete="off"
                  error={payTouched.nombre && !payOk.nombre ? '✕ Escribe un nombre (mínimo 3 letras)' : ''} help="Como en una tarjeta de prueba"
                  onChange={(v) => setField('nombre', v.replace(/[^\p{L}\s'.-]/gu, ''))} onBlur={() => touch('nombre')} />
                <Field id="pago-cedula" label="Cédula" className="col-span-2 md:col-span-1" value={pay4.cedula} placeholder="1700000000" maxLength={10} inputMode="numeric" autoComplete="off"
                  error={payTouched.cedula && !payOk.cedula ? '✕ Deben ser 10 números' : ''} help="10 números inventados"
                  onChange={(v) => setField('cedula', v.replace(/\D/g, '').slice(0, 10))} onBlur={() => touch('cedula')} />
                <Field id="pago-correo" label="Correo" type="email" className="col-span-2 md:col-span-1" value={email} placeholder="fan@ejemplo.com" maxLength={254} autoComplete="off"
                  error={emailTouched && !emailOk ? (email.includes('@') ? '✕ Revisa el correo. Ejemplo: fan@ejemplo.com' : '✕ Falta el @. Ejemplo: fan@ejemplo.com') : ''} help="Aquí llegarán tus entradas"
                  onChange={setEmail} onBlur={() => setEmailTouched(true)} />
                <Field id="pago-tarjeta" label="Número de tarjeta" className="col-span-2" value={pay4.tarjeta} placeholder="4242 4242 4242 4242" maxLength={19} inputMode="numeric" autoComplete="off"
                  error={payTouched.tarjeta && !payOk.tarjeta ? '✕ Deben ser 16 números' : ''} help="16 números de prueba"
                  onChange={(v) => setField('tarjeta', v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '))} onBlur={() => touch('tarjeta')} />
                <Field id="pago-exp" label="Vence" value={pay4.exp} placeholder="12/30" maxLength={5} inputMode="numeric" autoComplete="off"
                  error={payTouched.exp && !payOk.exp ? '✕ Usa MM/AA, ej. 12/30' : ''} help="Mes y año"
                  onChange={(v) => { const d = v.replace(/\D/g, '').slice(0, 4); setField('exp', d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d); }} onBlur={() => touch('exp')} />
                <Field id="pago-cvv" label="CVV" value={pay4.cvv} placeholder="123" maxLength={3} inputMode="numeric" autoComplete="off"
                  error={payTouched.cvv && !payOk.cvv ? '✕ Deben ser 3 números' : ''} help="3 números inventados"
                  onChange={(v) => setField('cvv', v.replace(/\D/g, '').slice(0, 3))} onBlur={() => touch('cvv')} />
              </div>
              <Btn variant="dark" onClick={fillDemo} className="h-12 w-full max-w-[525px] text-base">Rellenar con datos de prueba</Btn>
              <div className="flex w-full items-center justify-between rounded-xl bg-panel px-4 py-4 md:hidden">
                <span className="text-[15px] font-extrabold">{zone.name}</span><span className="text-[15px] font-semibold">{plural(qty)}</span>
              </div>
            </>
          )}
        </main>

        {/* Columna "Tu pedido" (computadora) */}
        <aside className="hidden w-[440px] shrink-0 flex-col justify-between px-[45px] pb-8 pt-12 md:flex">
          <div className="flex flex-col gap-4">
            <h2 className="text-[32px] font-black leading-[39px] text-yellow">Tu pedido</h2>
            {step === 3 ? (
              <>
                <Row k="Entradas y servicio" v={formatMoney(subtotal)} />
                <Row k="IVA (15%)" v={formatMoney(iva)} />
              </>
            ) : (
              <>
                <Row k="Zona" v={step === 1 && !changingZone ? 'Sin elegir' : zone?.name ?? 'Sin elegir'} />
                {step !== 1 && <Row k="Cantidad" v={plural(qty)} />}
              </>
            )}
          </div>
          <figure className="relative overflow-hidden rounded-[14px]">
            <img src="/hero-desktop.webp" alt="Los dos integrantes de la banda, uno con gorra roja" className="h-[190px] w-full object-cover object-[50%_22%]" />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-[linear-gradient(180deg,rgba(12,12,14,0),rgba(12,12,14,0.92)_55%)] px-4 pb-4 pt-12">
              <span className="display text-[26px] tracking-[0.06em] text-yellow">El reencuentro</span>
              <span className="text-sm font-bold leading-[18px]">Sábado 19 de junio de 2027, 20:00<br />Coliseo General Rumiñahui, Quito</span>
            </figcaption>
          </figure>
          <div className="flex flex-col gap-4">
            {action ? (
              <>
                <div className="flex h-14 items-center justify-between"><span className="text-[19px] font-semibold">Total final</span><span className="text-5xl font-black leading-[58px] text-yellow">{totalShort}</span></div>
                <Btn onClick={action[1]} className="h-[60px]">{action[0]}</Btn>
              </>
            ) : (
              <p className="text-[17px] font-semibold leading-[21px]">{changingZone ? `Toca otra zona. Guardamos tus ${plural(qty)}.` : 'Elige una zona para continuar.'}</p>
            )}
            <AcademicFooter />
          </div>
        </aside>
      </div>

      {/* Barra de compra (celular) */}
      {action && (
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex h-[84px] max-w-[720px] items-center justify-between gap-3 bg-panel pl-5 pr-3 md:hidden">
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold leading-4 text-muted">{step === 3 ? plural(qty) : step === 4 ? 'Total final' : 'Total'}</span>
            <span className="text-[28px] font-black leading-[34px]">{totalShort}</span>
          </div>
          <Btn onClick={action[1]} className="h-[60px] w-[216px]">{action[0]}</Btn>
        </div>
      )}
    </div>
  );
}

function Row({ k, v, small }: { k: string; v: string; small?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${small ? 'text-[15px]' : 'py-[2px] text-[17px] leading-[21px]'}`}>
      <span className={small ? 'font-semibold text-ink' : 'font-semibold text-muted'}>{k}</span>
      <span className="font-extrabold">{v}</span>
    </div>
  );
}

function QtyButton({ children, label, disabled, onClick }: { children: ReactNode; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className="flex h-[72px] w-[72px] items-center justify-center rounded-[18px] bg-card text-4xl font-bold transition btn-dark disabled:opacity-35">
      {children}
    </button>
  );
}

function SmallBtn({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="h-11 w-[96px] shrink-0 rounded-xl bg-card text-[15px] font-extrabold transition btn-dark md:h-[52px] md:w-[120px] md:text-[17px]">
      {children}
    </button>
  );
}

function Ticket({ zoneName, qty }: { zoneName: string; qty: number }) {
  const MODS: [number, number, number][] = [[8, 8, 36], [56, 8, 36], [8, 20, 12], [32, 20, 12], [56, 20, 12], [80, 20, 12], [8, 32, 36], [56, 32, 36], [32, 44, 24], [68, 44, 12], [8, 56, 36], [56, 56, 12], [80, 56, 12], [8, 68, 12], [32, 68, 12], [68, 68, 24], [8, 80, 36], [56, 80, 24]];
  return (
    <div className="relative h-[236px] w-full max-w-[350px] shrink-0">
      <img src="/entrada-digital.webp" alt="" className="absolute inset-0 h-full w-full" />
      <p className="display absolute left-5 top-6 text-[33px] leading-[44px]">{zoneName}</p>
      <p className="absolute left-5 top-[108px] text-[22px] font-black leading-[27px]">{plural(qty)}</p>
      <p className="absolute left-5 top-[142px] text-sm font-semibold leading-[17px]">19 de junio de 2027<br />20:00 · Coliseo<br />General Rumiñahui</p>
      <p className="absolute left-5 top-[204px] text-xs font-semibold leading-[15px] text-muted">QR sin validez</p>
      <div role="img" aria-label="Código QR ficticio" className="absolute right-5 top-[114px] h-[100px] w-[100px] bg-white">
        {MODS.map(([l, t, w], i) => <i key={i} className="absolute h-3 bg-[#0a0a0a]" style={{ left: l, top: t, width: w }} />)}
      </div>
    </div>
  );
}

function Field({ id, label, value, onChange, onBlur, error, help, placeholder, maxLength, type = 'text', inputMode, autoComplete, className = '' }: {
  id: string; label: string; value: string; onChange: (v: string) => void; onBlur: () => void; error: string; help: string;
  placeholder: string; maxLength: number; type?: 'text' | 'email'; inputMode?: 'numeric'; autoComplete: string; className?: string;
}) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-[13px] font-extrabold md:text-[15px] md:leading-[18px]">{label}</label>
      <input id={id} type={type} value={value} placeholder={placeholder} maxLength={maxLength} inputMode={inputMode} autoComplete={autoComplete}
        autoCorrect="off" autoCapitalize="off" spellCheck={false}
        onChange={(e) => onChange(e.target.value)} onBlur={onBlur}
        aria-invalid={!!error} aria-describedby={`${id}-ayuda`}
        className={`h-[54px] w-full rounded-xl border-[1.5px] bg-field px-4 text-lg font-semibold text-ink placeholder:font-medium placeholder:text-dim ${error ? 'border-bad' : 'border-line'}`} />
      <span id={`${id}-ayuda`} className={`text-xs font-medium md:text-[13px] md:leading-4 ${error ? 'font-bold text-bad' : 'text-muted'}`}>{error || help}</span>
    </div>
  );
}
