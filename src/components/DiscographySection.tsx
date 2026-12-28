import { useEffect, useRef, useState } from 'react';
import { Disc3, Pause, Play, Volume2 } from 'lucide-react';
import { ALBUMS } from '../data/tourData';

export function DiscographySection() {
  const [selectedAlbumId, setSelectedAlbumId] = useState(ALBUMS[0].id);
  const [playingTrack, setPlayingTrack] = useState<string | null>(null);
  const [previewSeconds, setPreviewSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);

  const album = ALBUMS.find((a) => a.id === selectedAlbumId) ?? ALBUMS[0];

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const stopPreview = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setPlayingTrack(null);
    setPreviewSeconds(0);
  };

  const togglePreview = (trackTitle: string) => {
    if (playingTrack === trackTitle) {
      stopPreview();
      return;
    }
    stopPreview();
    setPlayingTrack(trackTitle);
    setPreviewSeconds(1);
    timerRef.current = window.setInterval(() => {
      setPreviewSeconds((s) => {
        if (s >= 30) {
          stopPreview();
          return 0;
        }
        return s + 1;
      });
    }, 1000);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <h1 className="font-display text-5xl text-white sm:text-6xl">DISCOGRAFÍA</h1>
        <p className="mt-2 max-w-xl text-sm text-[#a3a3aa] sm:text-base">
          Explora los álbumes y reproduce una vista previa simulada de máximo 30 segundos por
          canción (uso académico sin audio protegido).
        </p>
      </div>

      {/* Album selector */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ALBUMS.map((item) => {
          const active = item.id === album.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setSelectedAlbumId(item.id);
                stopPreview();
              }}
              className={`group flex min-h-[120px] flex-col justify-between rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-[#f4d23c] bg-[#1c1c21]'
                  : 'border-[#2e2e34] bg-[#16161a] hover:border-[#d62b24]'
              }`}
            >
              <div className="flex items-center justify-between">
                <Disc3
                  className="h-7 w-7 transition group-hover:rotate-45"
                  style={{ color: item.accent }}
                />
                <span className="rounded-md bg-[#0c0c0e] px-2 py-0.5 text-xs font-bold text-[#a3a3aa]">
                  {item.year}
                </span>
              </div>
              <div className="mt-4">
                <p className="font-display text-2xl text-white">{item.title.toUpperCase()}</p>
                <p className="text-xs text-[#a3a3aa]">{item.tracks.length} canciones</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected album detail */}
      <div className="mt-8 grid gap-6 rounded-3xl border border-[#2e2e34] bg-[#16161a] p-6 lg:grid-cols-[280px_1fr] sm:p-8">
        <div
          className="flex aspect-square flex-col justify-between rounded-2xl border border-white/10 p-6"
          style={{
            background: `linear-gradient(145deg, #0c0c0e 10%, ${album.accent} 140%)`,
          }}
        >
          <span className="text-xs font-bold tracking-widest text-white/80 uppercase">
            Álbum · {album.year}
          </span>
          <div>
            <p className="font-display text-5xl leading-none text-white">
              {album.title.toUpperCase()}
            </p>
            <p className="mt-2 text-xs text-white/80">Twenty One Pilots</p>
          </div>
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <h2 className="font-display text-3xl text-white">{album.title.toUpperCase()}</h2>
            <p className="mt-2 text-sm text-[#d4d4d8]">{album.description}</p>

            <div className="mt-5 divide-y divide-[#222228]">
              {album.tracks.map((track, idx) => {
                const isPlaying = playingTrack === track.title;
                return (
                  <div
                    key={track.title}
                    className="flex min-h-[58px] items-center justify-between gap-4 py-2"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-5 text-xs font-bold text-[#8a8a92]">{idx + 1}</span>
                      <div>
                        <p className="text-sm font-bold text-white">{track.title}</p>
                        <p className="text-xs text-[#a3a3aa]">{track.duration}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => togglePreview(track.title)}
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-bold transition ${
                        isPlaying
                          ? 'bg-[#f4d23c] text-[#0c0c0e]'
                          : 'bg-[#1c1c21] text-[#f2f2f2] hover:bg-[#d62b24] hover:text-white'
                      }`}
                      aria-label={
                        isPlaying
                          ? `Pausar vista previa de ${track.title}`
                          : `Reproducir vista previa de 30 segundos de ${track.title}`
                      }
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-4 w-4" />
                          <span>{previewSeconds}s / 30s</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4" />
                          <span>Preview 30s</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {playingTrack && (
            <div className="mt-5 rounded-2xl border border-[#f4d23c]/40 bg-[#0c0c0e] p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#f4d23c]">
                <span className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4" />
                  Vista previa simulada: {playingTrack}
                </span>
                <span>{previewSeconds}s / 30s</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#222228]">
                <div
                  className="h-full bg-[#f4d23c] transition-all duration-1000"
                  style={{ width: `${(previewSeconds / 30) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
