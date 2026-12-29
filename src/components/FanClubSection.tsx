import { useState } from 'react';
import type { PageId } from './Header';

export function FanClubSection({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const nameValid = name.trim().length >= 3;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const ready = nameValid && emailValid;

  return (
    <section className="relative mx-auto grid min-h-[calc(100svh-56px)] max-w-[1440px] md:min-h-[820px] md:grid-cols-[690px_1fr]">
      <div className="relative hidden overflow-hidden md:block">
        <img src="/club-duo.jpg" alt="Twenty One Pilots" className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <div className={`relative flex flex-col px-5 pb-8 sm:px-10 ${submitted ? 'pt-0 md:pt-[76px]' : 'pt-9 md:pt-[76px]'}`}>
        {submitted ? (
          <div className="max-w-[540px] md:mt-0">
            <h1 className="font-display whitespace-pre-line text-[96px] leading-[0.92] text-white">YA ERES<br />DEL CLUB</h1>
            <p className="mt-[94px] text-base font-bold leading-6 text-white md:mt-6">Hola, {name.trim().split(/\s+/)[0]}. Enviamos tu confirmación a {email.trim()}</p>
            <div className="absolute bottom-[60px] left-5 right-5 md:static md:mt-10">
              <button onClick={() => onNavigate('comprar')} className="h-[64px] w-full rounded-[14px] bg-[#d62b24] text-lg font-extrabold text-white">Comprar entradas</button>
              <button onClick={() => onNavigate('inicio')} className="mt-2 h-[64px] w-full rounded-[14px] border border-white bg-[#1c1c21] text-lg font-extrabold text-white">Volver al inicio</button>
            </div>
          </div>
        ) : (
          <form onSubmit={(event) => { event.preventDefault(); setTouched(true); if (ready) setSubmitted(true); }} noValidate className="w-full max-w-[540px]">
            <h1 className="font-display h-auto text-5xl leading-[0.95] text-white md:h-[134px] md:text-[96px]">CLUB DE FANS</h1>
            <p className="mt-[54px] text-lg font-bold leading-[22px] text-[#f2f2f2] md:mt-[11px] md:whitespace-nowrap md:text-lg md:leading-7">Entérate primero de preventas y fechas. Es gratis.</p>

            <div className="mt-4 md:mt-[22px]">
              <label htmlFor="fan-name" className="block text-base font-bold text-[#f2f2f2]">Nombre</label>
              <input id="fan-name" value={name} onChange={(event) => setName(event.target.value)} onBlur={() => setTouched(true)} placeholder="Escribe tu nombre" className={`mt-2 h-[50px] w-full rounded-xl border bg-[#1c1c21] px-4 text-lg text-white placeholder:text-[#a3a3aa] ${touched && name && !nameValid ? 'border-[#d62b24]' : 'border-[#36363d]'}`} />
              <p className={`mt-2 text-sm ${nameValid ? 'text-[#59d68b]' : 'text-[#a3a3aa]'}`}>{nameValid ? '✓ Nombre correcto' : 'Así te saludaremos'}</p>
              {touched && name.length > 0 && !nameValid && <p className="mt-1 text-sm text-[#f87171]">Escribe tu nombre completo.</p>}
            </div>

            <div className="mt-3 md:mt-5">
              <label htmlFor="fan-email" className="block text-base font-bold text-[#f2f2f2]">Correo</label>
              <input id="fan-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} onBlur={() => setTouched(true)} placeholder="Escribe tu correo" className={`mt-2 h-[50px] w-full rounded-xl border bg-[#1c1c21] px-4 text-lg text-white placeholder:text-[#a3a3aa] ${touched && email && !emailValid ? 'border-[#d62b24]' : emailValid ? 'border-[#59d68b]' : 'border-[#36363d]'}`} />
              <p className={`mt-2 text-sm ${emailValid ? 'text-[#59d68b]' : 'text-[#a3a3aa]'}`}>{emailValid ? '✓ Correo correcto' : 'Te enviaremos la confirmación'}</p>
              {touched && email && !emailValid && <p className="mt-1 text-sm text-[#f87171]">Falta el @. Ejemplo: alex@ejemplo.com</p>}
            </div>

            <p className="mt-3 text-[15px] text-[#a3a3aa] md:mt-5">Toca cada campo para simular la escritura.</p>
            {touched && ready && <p className="mt-3 text-sm font-bold text-[#59d68b]">Ya puedes unirte.</p>}
            <button type="submit" disabled={!ready} className="absolute bottom-[58px] left-5 h-[60px] w-[calc(100%-40px)] rounded-[14px] bg-[#d62b24] text-lg font-extrabold text-white disabled:cursor-not-allowed disabled:bg-[#3a3a40] disabled:text-[#8a8a92] md:relative md:bottom-auto md:left-auto md:mt-6 md:h-[68px] md:w-full">Unirme al club</button>
          </form>
        )}
      </div>
      <p className="pointer-events-none absolute bottom-5 left-5 w-[250px] text-center text-[11px] leading-[15px] text-[#8a8a92] md:bottom-[120px] md:left-[800px] md:w-auto md:text-left md:text-xs">Proyecto académico de la UDLA.<br />Sitio ficticio. No es un sitio oficial.</p>
    </section>
  );
}
