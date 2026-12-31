import { useState, type FormEvent } from 'react';
import { AcademicFooter, Backdrop } from './ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FanClub({ onTickets, onHome }: { onTickets: () => void; onHome: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState({ name: false, email: false });
  const [done, setDone] = useState(false);

  const nameOk = name.trim().length >= 2;
  const emailOk = EMAIL_RE.test(email.trim());
  const showNameErr = touched.name && !nameOk;
  const showEmailErr = touched.email && email.length > 0 && !emailOk;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true });
    if (nameOk && emailOk) { setDone(true); window.scrollTo({ top: 0 }); }
  };

  if (done) {
    return (
      <section className="anim-in zoom-pc relative isolate flex flex-col md:min-h-[816px] md:flex-row">
        <Backdrop src="/club-duo.webp" className="inset-x-0 top-0 h-[460px] md:hidden" imgClassName="object-[50%_20%]" opacity={0.75} />
        <img src="/club-duo.webp" alt="Los dos integrantes de la banda sobre fondo rojo, uno con gorro rojo" className="hidden object-cover md:block md:h-[816px] md:w-[42%]" />
        <div className="flex flex-col px-5 pb-6 pt-[220px] md:flex-1 md:justify-center md:px-[90px] md:pt-0">
          <h1 className="display text-[110px] leading-[0.86] md:text-[min(150px,10vw)]">Ya eres<br />del club</h1>
          <div className="mt-8 flex flex-col md:mt-10 md:w-[440px]">
            <p className="text-[22px] font-extrabold leading-[27px] md:text-[26px] md:leading-[31px]">Hola, {name.trim().split(/\s+/)[0]}. Enviamos tu confirmación a {email.trim()}</p>
            <button type="button" onClick={onTickets} className="mt-8 h-[60px] bg-card text-lg font-extrabold transition btn-dark md:h-[72px]">Comprar entradas</button>
            <button type="button" onClick={onHome} className="mt-4 h-[60px] border-2 border-white bg-card text-lg font-extrabold transition btn-outline md:h-[72px]">Volver al inicio</button>
            <AcademicFooter className="mt-10" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="anim-in zoom-pc relative isolate flex flex-col md:min-h-[816px] md:flex-row">
      <Backdrop src="/club-duo.webp" className="inset-x-0 top-0 h-[360px] md:hidden" imgClassName="object-[50%_18%]" opacity={0.6} />
      <img src="/club-duo.webp" alt="Los dos integrantes de la banda sobre fondo rojo, uno con gorro rojo" className="hidden object-cover md:block md:h-[816px] md:w-[47.9%]" />
      <form noValidate onSubmit={submit} className="flex flex-col gap-[14px] px-5 pb-6 pt-[150px] md:w-[540px] md:gap-6 md:pl-[110px] md:pt-[60px] md:box-content">
        <h1 className="display text-[64px] leading-[90px] md:text-[100px] md:leading-[134px]">Club de fans</h1>
        <p className="text-[17px] font-bold leading-[21px] md:text-[21px] md:leading-[25px]">Entérate primero de preventas y fechas. Es gratis.</p>
        <Field id="club-nombre" label="Nombre" value={name} placeholder="Escribe tu nombre" autoComplete="name"
          onChange={setName} onBlur={() => setTouched((t) => ({ ...t, name: true }))}
          hint={nameOk ? '✓ Nombre correcto' : showNameErr ? '✕ Escribe al menos 2 letras' : 'Así te saludaremos'}
          state={nameOk ? 'ok' : showNameErr ? 'bad' : 'idle'} />
        <Field id="club-correo" label="Correo" type="email" value={email} placeholder="Escribe tu correo" autoComplete="email"
          onChange={setEmail} onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          hint={emailOk ? '✓ Correo correcto' : showEmailErr ? (email.includes('@') ? '✕ Revisa el correo. Ejemplo: alex@ejemplo.com' : '✕ Falta el @. Ejemplo: alex@ejemplo.com') : touched.email && !email ? '✕ Escribe tu correo' : 'Te enviaremos la confirmación'}
          state={emailOk ? 'ok' : showEmailErr || (touched.email && !email) ? 'bad' : 'idle'} />
        <button type="submit" className={`mt-2 h-[60px] text-lg font-extrabold transition md:mt-0 md:h-[68px] md:w-[520px] ${nameOk && emailOk ? 'bg-red text-white btn-red' : 'bg-stone text-ink'}`}>Unirme al club</button>
        <AcademicFooter className="md:w-[350px]" />
      </form>
    </section>
  );
}

function Field({ id, label, value, onChange, onBlur, placeholder, hint, state, type = 'text', autoComplete }: {
  id: string; label: string; value: string; onChange: (v: string) => void; onBlur: () => void; placeholder: string; hint: string; state: 'idle' | 'ok' | 'bad'; type?: string; autoComplete?: string;
}) {
  return (
    <div className="flex flex-col gap-[7px]">
      <label htmlFor={id} className="text-[15px] font-extrabold leading-[19px] md:text-base">{label}</label>
      <input id={id} type={type} value={value} maxLength={type === 'email' ? 254 : 60} placeholder={placeholder} autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)} onBlur={onBlur}
        aria-invalid={state === 'bad'} aria-describedby={`${id}-ayuda`}
        className={`h-[54px] w-full rounded-xl border-[1.5px] bg-field px-4 text-lg font-bold text-ink placeholder:font-medium placeholder:text-ink md:w-[350px] ${state === 'bad' ? 'border-bad' : 'border-line'}`} />
      <span id={`${id}-ayuda`} className={`text-[13px] font-bold leading-[17px] md:text-sm ${state === 'ok' ? 'text-ok' : state === 'bad' ? 'text-bad' : 'text-muted'}`}>{hint}</span>
    </div>
  );
}
