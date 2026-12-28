export function Footer() {
  return (
    <footer className="border-t border-[#222228] bg-[#0c0c0e] py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <div>
          <p className="font-display text-base tracking-wide text-[#f2f2f2]">
            TWENTY ONE PILOTS · EL REENCUENTRO
          </p>
          <p className="text-xs text-[#a3a3aa]">
            Sábado 19 de junio de 2027 · Coliseo General Rumiñahui, Quito
          </p>
        </div>
        <div className="text-xs text-[#8a8a92] sm:text-right">
          <p className="font-semibold text-[#a3a3aa]">Proyecto académico de la UDLA</p>
          <p>Sitio ficticio para ISWZ1202 (HCI). No es un sitio oficial.</p>
        </div>
      </div>
    </footer>
  );
}
