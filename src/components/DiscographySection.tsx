import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ALBUMS, type Album } from '../data/tourData';

interface DiscographySectionProps { onDetailChange?: (open: boolean) => void; detailExitKey?: number; }

export function DiscographySection({ onDetailChange, detailExitKey = 0 }: DiscographySectionProps) {
  const [selected, setSelected] = useState<Album | null>(null);
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timer = useRef<number | null>(null);
  const track = selected?.tracks[0];

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);
  useEffect(() => {
    if (detailExitKey > 0) {
      setSelected(null);
      setPlaying(false);
      setSeconds(0);
    }
  }, [detailExitKey]);
  const openAlbum = (album: Album) => {
    setSelected(album);
    onDetailChange?.(true);
  };
  const togglePreview = () => {
    if (!track) return;
    if (playing) {
      if (timer.current) window.clearInterval(timer.current);
      timer.current = null;
      setPlaying(false);
      return;
    }
    setPlaying(true);
    timer.current = window.setInterval(() => setSeconds((value) => {
      if (value >= 29) {
        if (timer.current) window.clearInterval(timer.current);
        timer.current = null;
        setPlaying(false);
        return 30;
      }
      return value + 1;
    }), 1000);
  };

  if (selected) {
    return (
      <section className="mx-auto grid min-h-[calc(100svh-56px)] max-w-[1440px] gap-7 px-5 py-7 md:min-h-[820px] md:grid-cols-[560px_1fr] md:items-center md:gap-[100px] md:px-[80px] md:py-0">
        <div className="relative aspect-square max-h-[600px] overflow-hidden bg-[#16161a]">
          <img src={selected.cover} alt={`Portada de ${selected.title}`} className="h-full w-full object-cover" />
        </div>
        <div className="max-w-[620px]">
          <p className="text-lg font-bold text-[#f4d23c]">{selected.year} · {selected.trackCount ?? selected.tracks.length} canciones</p>
          <h1 className="font-display mt-2 text-5xl leading-none text-white md:text-[72px]">{selected.title.toUpperCase()}</h1>
          <div className="mt-8 divide-y divide-[#2e2e34]">
            {selected.tracks.slice(0, 4).map((item, index) => (
              <div key={item.title} className={`flex min-h-[62px] items-center justify-between gap-4 ${index === 0 ? 'text-white' : 'text-[#a3a3aa]'}`}>
                <div className="flex items-center gap-4"><span className="w-5 text-sm">{index + 1}</span><span className="font-bold">{item.title}</span></div>
                {index === 0 && <span className="text-sm text-[#f4d23c]">{playing ? 'Sonando' : 'Vista previa'}</span>}
              </div>
            ))}
          </div>
          <button onClick={togglePreview} className="mt-7 flex h-[60px] w-full items-center justify-center gap-3 rounded-[14px] bg-[#d62b24] text-base font-extrabold text-white md:w-[350px]">
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            {playing ? `Pausar ${track?.title}` : `Escuchar ${track?.title}`}
            <span className="ml-1 text-sm text-white/75">{seconds ? `0:${String(30 - seconds).padStart(2, '0')}` : '0:30'}</span>
          </button>
          <p className="mt-3 text-xs text-[#8a8a92]">Vista previa simulada, sin audio. Se detiene a los 30 segundos.</p>
        </div>
      </section>
    );
  }

  return (
      <section className="relative mx-auto min-h-[934px] max-w-[1440px] px-5 py-7 sm:px-8 md:min-h-[820px] md:px-20 md:py-0">
      <div className="grid gap-8 md:grid-cols-[460px_1fr] md:items-start md:gap-[60px]">
        <div className="md:self-start md:pt-[84px]">
          <h1 className="font-display text-5xl leading-[0.95] text-white md:text-[76px]">DISCOGRAFÍA</h1>
          <p className="mt-5 max-w-[330px] text-base font-semibold leading-6 text-[#f2f2f2] md:mt-[68px] md:text-[22px] md:leading-[27px]">Toca un disco para ver sus canciones y una vista previa.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:mt-[76px] md:grid-cols-[repeat(3,240px)] md:gap-x-4 md:gap-y-[30px]">
          {ALBUMS.map((album) => (
            <button key={album.id} onClick={() => openAlbum(album)} className="group w-full text-left">
              <img src={album.cover} alt={`Portada de ${album.title}`} className="aspect-square w-full object-cover md:h-[240px] md:w-[240px]" />
              <p className="mt-2 text-base font-extrabold leading-5 text-[#f2f2f2] md:mt-[10px] md:text-[19px] md:leading-[23px]">{album.title}</p>
              <p className="mt-0.5 text-sm font-semibold text-[#f4d23c] md:mt-1 md:text-base">{album.year}</p>
            </button>
          ))}
        </div>
      </div>
      <p className="pointer-events-none mt-8 text-center text-xs leading-[18px] text-[#8a8a92] md:absolute md:bottom-[50px] md:left-[154px] md:mt-0 md:text-left">Proyecto académico de la UDLA.<br />Sitio ficticio. No es un sitio oficial.</p>
    </section>
  );
}
