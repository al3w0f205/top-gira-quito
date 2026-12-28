import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface FanForm {
  name: string;
  email: string;
  city: string;
  phone: string;
  accepted: boolean;
}

export function FanClubSection() {
  const [form, setForm] = useState<FanForm>({
    name: '',
    email: '',
    city: 'Quito',
    phone: '',
    accepted: false,
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const errors = useMemo(() => {
    const e: Partial<Record<keyof FanForm, string>> = {};
    if (form.name.trim().length < 3) e.name = 'Ingresa al menos 3 caracteres.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      e.email = 'Correo electrónico inválido.';
    if (!/^\d{9,10}$/.test(form.phone.trim())) e.phone = 'Ingresa un teléfono de 9 o 10 dígitos.';
    if (!form.accepted) e.accepted = 'Debes aceptar recibir noticias académicas de la demo.';
    return e;
  }, [form]);

  const valid = Object.keys(errors).length === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true, accepted: true });
    if (!valid) return;
    setSubmitted(true);
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 text-center">
        <h1 className="font-display text-5xl text-white sm:text-6xl">CLUB DE FANS</h1>
        <p className="mt-2 text-sm text-[#a3a3aa] sm:text-base">
          Regístrate con validación en tiempo real para recibir alertas de preventa y novedades.
        </p>
      </div>

      {submitted ? (
        <div className="rounded-3xl border border-[#f4d23c] bg-[#16161a] p-8 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#f4d23c]" />
          <h2 className="font-display mt-4 text-4xl text-white">¡BIENVENIDO, {form.name.toUpperCase()}!</h2>
          <p className="mt-2 text-sm text-[#d4d4d8]">
            Tu registro demo quedó confirmado para <strong className="text-white">{form.city}</strong>{' '}
            ({form.email}).
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setForm({ name: '', email: '', city: 'Quito', phone: '', accepted: false });
              setTouched({});
            }}
            className="mt-6 min-h-[48px] rounded-xl bg-[#d62b24] px-6 font-bold text-white"
          >
            Registrar otro correo
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-3xl border border-[#2e2e34] bg-[#16161a] p-6 sm:p-8"
        >
          <div>
            <label htmlFor="fan-name" className="mb-1.5 block text-xs font-bold text-[#d4d4d8]">
              Nombre completo
            </label>
            <input
              id="fan-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              placeholder="Ej. Camila Paredes"
              className={`min-h-[48px] w-full rounded-xl border bg-[#0c0c0e] px-3.5 text-sm text-white ${
                touched.name && errors.name ? 'border-[#d62b24]' : 'border-[#2e2e34]'
              }`}
            />
            {touched.name && errors.name && (
              <p className="mt-1 text-xs font-semibold text-[#f87171]">{errors.name}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fan-email" className="mb-1.5 block text-xs font-bold text-[#d4d4d8]">
                Correo electrónico
              </label>
              <input
                id="fan-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                placeholder="camila@ejemplo.com"
                className={`min-h-[48px] w-full rounded-xl border bg-[#0c0c0e] px-3.5 text-sm text-white ${
                  touched.email && errors.email ? 'border-[#d62b24]' : 'border-[#2e2e34]'
                }`}
              />
              {touched.email && errors.email && (
                <p className="mt-1 text-xs font-semibold text-[#f87171]">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="fan-phone" className="mb-1.5 block text-xs font-bold text-[#d4d4d8]">
                Teléfono
              </label>
              <input
                id="fan-phone"
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                }
                onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                placeholder="0991234567"
                className={`min-h-[48px] w-full rounded-xl border bg-[#0c0c0e] px-3.5 text-sm text-white ${
                  touched.phone && errors.phone ? 'border-[#d62b24]' : 'border-[#2e2e34]'
                }`}
              />
              {touched.phone && errors.phone && (
                <p className="mt-1 text-xs font-semibold text-[#f87171]">{errors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="fan-city" className="mb-1.5 block text-xs font-bold text-[#d4d4d8]">
              Ciudad
            </label>
            <select
              id="fan-city"
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
              className="min-h-[48px] w-full rounded-xl border border-[#2e2e34] bg-[#0c0c0e] px-3.5 text-sm text-white"
            >
              <option value="Quito">Quito</option>
              <option value="Guayaquil">Guayaquil</option>
              <option value="Cuenca">Cuenca</option>
              <option value="Ambato">Ambato</option>
              <option value="Otra">Otra ciudad</option>
            </select>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-xs text-[#d4d4d8]">
            <input
              type="checkbox"
              checked={form.accepted}
              onChange={(e) => {
                setForm((f) => ({ ...f, accepted: e.target.checked }));
                setTouched((t) => ({ ...t, accepted: true }));
              }}
              className="mt-0.5 h-4 w-4 accent-[#d62b24]"
            />
            <span>Entiendo que este formulario es una simulación académica de la UDLA.</span>
          </label>
          {touched.accepted && errors.accepted && (
            <p className="text-xs font-semibold text-[#f87171]">{errors.accepted}</p>
          )}

          <button
            type="submit"
            className="min-h-[52px] w-full rounded-2xl bg-[#d62b24] text-base font-extrabold text-white transition hover:bg-[#b9231d]"
          >
            Unirme al club de fans
          </button>
        </form>
      )}
    </section>
  );
}
