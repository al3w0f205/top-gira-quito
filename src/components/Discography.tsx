import { useEffect, useRef, useState } from 'react';
import { ALBUMS, type Album } from '../data/tourData';
import { AcademicFooter } from './ui';

const PREVIEW = 30; // segundos máximos de vista previa

export function Discography({ album, onOpen }: { album: Album | null; onOpen: (a: Album | null) => void }) {
  return album ? <AlbumDetail key={album.id} album={album} /> : <AlbumGrid onOpen={onOpen} />;
}

function AlbumGrid({ onOpen }: { onOpen: (a: Album) => void }) {
  return (
    <section className="anim-in zoom-pc mx-auto flex max-w-[1440px] flex-col gap-[18px] px-5 pb-6 pt-5 md:flex-row md:gap-[60px] md:px-20 md:pb-10 md:pt-[72px]">
      <div className="md:w-[460px] md:shrink-0 md:pt-2">
        <h1 className="display text-[min(80px,19vw)] leading-[90px] md:text-[96px] md:leading-[118px]">Discografía</h1>
        <p className="mt-7 hidden text-[22px] font-semibold leading-[27px] md:block">Toca un disco para ver sus<br />canciones y una vista previa.</p>
        <AcademicFooter className="mt-[230px] hidden w-[230px] md:flex" />
      </div>
      <ul className="grid grid-cols-2 gap-x-[14px] gap-y-[18px] md:w-[752px] md:grid-cols-3 md:gap-x-4 md:gap-y-[30px]">
        {ALBUMS.map((a, i) => (
          <li key={a.id} className="anim-in" style={{ animationDelay: `${i * 45}ms` }}>
            <button type="button" onClick={() => onOpen(a)} className="group flex w-full flex-col gap-[3px] text-left md:gap-1">
              <span className="block aspect-square overflow-hidden transition duration-200 group-hover:shadow-[0_0_0_3px_#f4d23c]"><img src={a.cover} alt={`Portada del disco ${a.title}`} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.06]" /></span>
              <span className="mt-[5px] text-base font-extrabold leading-[19px] group-hover:text-yellow md:mt-[6px] md:text-[19px] md:leading-[23px]">{a.title}</span>
              <span className="text-sm font-semibold leading-[17px] text-yellow md:text-base md:leading-[19px]">{a.year}</span>
            </button>
          </li>
        ))}
      </ul>
      <AcademicFooter className="mt-4 md:hidden" />
    </section>
  );
}

function AlbumDetail({ album }: { album: Album }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [secs, setSecs] = useState(0);
  const audio = useRef<{ ctx: AudioContext; osc: OscillatorNode; gain: GainNode } | null>(null);
  const track = album.tracks[current];

  const stopTone = () => {
    const a = audio.current;
    if (!a) return;
    a.gain.gain.setTargetAtTime(0, a.ctx.currentTime, 0.05);
    window.setTimeout(() => { a.osc.stop(); a.ctx.close(); }, 200);
    audio.current = null;
  };
  const startTone = (freq: number) => {
    stopTone();
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = 0.04;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      audio.current = { ctx, osc, gain };
    } catch { /* sin audio: la vista previa sigue siendo visual */ }
  };

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSecs((s) => {
        if (s + 1 >= PREVIEW) { setPlaying(false); stopTone(); return PREVIEW; }
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);
  useEffect(() => () => stopTone(), []);

  const play = (i: number) => {
    setCurrent(i); setSecs(0); setPlaying(true); startTone(album.tracks[i].previewFreq);
  };
  const toggle = () => {
    if (playing) { setPlaying(false); stopTone(); return; }
    play(current);
  };
  const fmt = (s: number) => `0:${String(s).padStart(2, '0')}`;

  return (
    <section className="anim-in zoom-pc mx-auto flex max-w-[1440px] flex-col gap-5 px-5 pb-6 pt-5 md:flex-row md:items-start md:gap-[60px] md:px-20 md:pb-10 md:pt-24">
      <div className="relative h-[146px] w-[216px] shrink-0 md:mt-[54px] md:h-[500px] md:w-[700px]">
        <div aria-hidden="true" className={`absolute left-[70px] top-0 h-[146px] w-[146px] rounded-full md:left-[200px] md:h-[500px] md:w-[500px] ${playing ? 'vinyl-spin' : ''}`}
          style={{ background: 'repeating-radial-gradient(circle, #111114 0 9px, #2a2a2e 9px 10px), #111114' }}>
          <div className="absolute inset-[30%] rounded-full" style={{ background: 'linear-gradient(90deg, #f2f2f2 50%, #d62b24 50%)' }} />
          <div className="absolute inset-[48%] rounded-full bg-bg" />
        </div>
        <img src={album.cover} alt={`Portada del disco ${album.title}`} className="absolute left-0 top-0 h-[146px] w-[146px] object-cover md:h-[500px] md:w-[500px]" />
      </div>
      <div className="flex flex-col gap-[14px] md:w-[520px] md:gap-[22px]">
        <h1 className="display text-[40px] leading-[56px] md:text-[68px] md:leading-[122px]">{album.title}</h1>
        <p className="text-[15px] font-bold md:text-[22px] md:leading-[27px]">{album.year} · {album.trackCount} canciones</p>
        <ol>
          {album.tracks.map((t, i) => (
            <li key={t.title}>
              <button type="button" onClick={() => play(i)} aria-current={i === current ? 'true' : undefined}
                className={`flex h-[44px] w-full items-center justify-between border-t border-line text-left text-sm transition hover:text-yellow md:h-14 md:border-t-2 md:border-bg md:text-[21px] md:leading-[25px] ${i === current ? 'font-black' : 'font-semibold'}`}>
                <span>{t.title}</span>
                {i === current && <span className="text-xs font-extrabold md:text-[17px]">{playing ? 'Sonando' : 'Vista previa'}</span>}
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-col gap-3 rounded-[14px] bg-card px-4 py-5 md:mt-0 md:rounded-none md:bg-bg md:px-6 md:shadow-[inset_0_0_0_1px_#1c1c21]">
          <button type="button" onClick={toggle} className="flex h-[30px] items-center justify-between text-left transition hover:text-yellow">
            <span className="text-sm font-extrabold md:text-xl md:leading-6">{playing ? 'Pausar' : 'Escuchar'} <span className="hidden md:inline">{track.title}</span><span className="md:hidden">vista previa</span></span>
            <span className="text-sm font-bold tabular-nums md:text-lg">{playing || secs > 0 ? `${fmt(secs)} / 0:30` : '0:30'}</span>
          </button>
          <div role="progressbar" aria-label="Avance de la vista previa" aria-valuemin={0} aria-valuemax={PREVIEW} aria-valuenow={secs} className="h-[6px] bg-stone md:h-[10px]">
            <div className="h-full rounded-xl bg-ink transition-all md:bg-[#1c1c21]" style={{ width: `${(secs / PREVIEW) * 100}%` }} />
          </div>
        </div>
        <AcademicFooter className="mt-2 md:mt-8" />
      </div>
    </section>
  );
}
